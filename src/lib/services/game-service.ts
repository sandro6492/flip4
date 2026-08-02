import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { GameOutcome, GameSessionStatus } from "@/types";

export interface StartGameParams {
  userId: string;
  gameCode: string;
  wagerAmount: number;
}

export interface EndGameParams {
  sessionId: string;
  outcome: GameOutcome;
  winAmount: number;
  score?: number;
  details?: string;
}

export class GameService {
  /**
   * Validate Player status and existence
   */
  static async validatePlayer(userId: string) {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("Player account not found");
    return user;
  }

  /**
   * Validate that player has sufficient virtual coins balance
   */
  static async validateBalance(userId: string, requiredAmount: number) {
    const stats = await db.playerStatistics.getOrCreate(userId);
    if (stats.virtualCoins < requiredAmount) {
      throw new Error(
        `Insufficient balance. Required: ${requiredAmount} coins, Current Balance: ${stats.virtualCoins} coins.`
      );
    }
    return stats;
  }

  /**
   * Start a new Game Session
   * Deducts wager, logs activity, creates GameSession record in PostgreSQL
   */
  static async startGame(params: StartGameParams) {
    const { userId, gameCode, wagerAmount } = params;

    await this.validatePlayer(userId);
    const game = await db.game.findByCode(gameCode);
    if (!game) throw new Error(`Game '${gameCode}' not found or disabled`);

    if (wagerAmount < game.minWager || wagerAmount > game.maxWager) {
      throw new Error(`Wager must be between ${game.minWager} and ${game.maxWager} coins.`);
    }

    const currentStats = await this.validateBalance(userId, wagerAmount);

    // Deduct wager & update lifetime wager
    const newCoins = currentStats.virtualCoins - wagerAmount;
    const newLifetimeWager = currentStats.lifetimeWager + wagerAmount;

    await db.playerStatistics.update(userId, {
      virtualCoins: newCoins,
      lifetimeWager: newLifetimeWager,
    });

    // Create Game Session
    const session = await db.gameSession.create({
      gameId: game.id,
      userId,
      betAmount: wagerAmount,
    });

    // Log Activity
    await db.activityHistory.create({
      userId,
      type: "GAME_START",
      title: `Started Game: ${game.title}`,
      description: `Wagered ${wagerAmount} virtual coins.`,
      coinsChanged: -wagerAmount,
    });

    // Increment Wager Challenge progress
    await db.challenges.incrementProgress(userId, "WAGER_COINS", wagerAmount);

    logger.info(`Game Session Started: ${session.id} | User: ${userId} | Game: ${gameCode}`);

    return {
      session,
      game,
      remainingCoins: newCoins,
    };
  }

  /**
   * End Game Session
   * Calculates payouts, awards XP, updates stats, creates history & result records
   */
  static async endGame(params: EndGameParams) {
    const { sessionId, outcome, winAmount, score = 0, details } = params;

    const session = await db.gameSession.findById(sessionId);
    if (!session) throw new Error("Game session not found");
    if (session.status !== "IN_PROGRESS") {
      throw new Error(`Game session is already ${session.status}`);
    }

    const userId = session.userId;
    const gameId = session.gameId;

    // Calculate duration in seconds
    const duration = Math.max(1, Math.round((Date.now() - new Date(session.startedAt).getTime()) / 1000));

    // Calculate XP Earned: Base 50 XP + Bonus based on outcome and wager
    let xpEarned = 50 + Math.round(session.betAmount * 0.1);
    if (outcome === "WIN") xpEarned += 100;

    // Complete session
    const completedSession = await db.gameSession.completeSession({
      sessionId,
      winAmount,
      duration,
    });

    // Get current stats
    const currentStats = await db.playerStatistics.getOrCreate(userId);

    // Update coins if won
    const newCoins = currentStats.virtualCoins + winAmount;
    const newGamesPlayed = currentStats.gamesPlayed + 1;
    const newWins = outcome === "WIN" ? currentStats.wins + 1 : currentStats.wins;
    const newLosses = outcome === "LOSS" ? currentStats.losses + 1 : currentStats.losses;
    const newDraws = outcome === "DRAW" ? currentStats.draws + 1 : currentStats.draws;
    const newBiggestWin = Math.max(currentStats.biggestWin, winAmount);

    // Update global statistics and add XP
    const updatedStats = await db.playerStatistics.update(userId, {
      virtualCoins: newCoins,
      gamesPlayed: newGamesPlayed,
      wins: newWins,
      losses: newLosses,
      draws: newDraws,
      biggestWin: newBiggestWin,
    });

    await db.playerStatistics.addXpAndCoins(userId, xpEarned, 0);

    // Create Game History
    const history = await db.gameHistory.create({
      sessionId,
      gameId,
      userId,
      betAmount: session.betAmount,
      winAmount,
      outcome,
      xpEarned,
      duration,
    });

    // Create Notification
    const notifTitle = outcome === "WIN" ? " Victory!" : outcome === "LOSS" ? " Defeat" : " Match Draw";
    const notifMsg =
      outcome === "WIN"
        ? `You won ${winAmount} coins and earned ${xpEarned} XP!`
        : `Match ended in ${outcome.toLowerCase()}. Earned ${xpEarned} XP.`;

    await db.notifications.create(
      userId,
      outcome === "WIN" ? "GAME_WON" : "GAME_LOST",
      notifTitle,
      notifMsg
    );

    // Update Challenges
    await db.challenges.incrementProgress(userId, "PLAY_GAMES", 1);
    if (outcome === "WIN") {
      await db.challenges.incrementProgress(userId, "WIN_GAMES", 1);
    }

    // Log Activity
    await db.activityHistory.create({
      userId,
      type: "GAME_END",
      title: `Game Completed: ${outcome}`,
      description: `${notifMsg} (Duration: ${duration}s)`,
      coinsChanged: winAmount,
      xpGained: xpEarned,
    });

    logger.info(`Game Session Ended: ${sessionId} | Outcome: ${outcome} | Win: ${winAmount} | XP: ${xpEarned}`);

    return {
      session: completedSession,
      history,
      updatedStats,
      xpEarned,
      winAmount,
    };
  }

  /**
   * Get Complete Player Analytics
   */
  static async getPlayerAnalytics(userId: string) {
    const stats = await db.playerStatistics.getOrCreate(userId);
    const history = await db.gameHistory.findByUserId(userId, 100);

    const totalGames = stats.gamesPlayed;
    const winRate = totalGames > 0 ? Math.round((stats.wins / totalGames) * 100) : 0;
    const lossRate = totalGames > 0 ? Math.round((stats.losses / totalGames) * 100) : 0;

    // Calculate Average Session Time & Longest Session
    let totalDuration = 0;
    let longestSession = 0;

    for (const h of history) {
      totalDuration += h.duration;
      if (h.duration > longestSession) longestSession = h.duration;
    }

    const avgSessionTime = history.length > 0 ? Math.round(totalDuration / history.length) : 0;

    return {
      userId,
      level: stats.level,
      xp: stats.xp,
      virtualCoins: stats.virtualCoins,
      lifetimeWager: stats.lifetimeWager,
      gamesPlayed: totalGames,
      wins: stats.wins,
      losses: stats.losses,
      draws: stats.draws,
      winRate,
      lossRate,
      biggestWin: stats.biggestWin,
      favoriteGame: stats.favoriteGame,
      avgSessionTimeSeconds: avgSessionTime,
      longestSessionSeconds: longestSession,
    };
  }
}