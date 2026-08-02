import { Pool } from "pg";
import { logger } from "./logger";
import {
  User,
  Role,
  UserStatus,
  EmailVerificationTokenData,
  PasswordResetTokenData,
  PlayerStatistics,
  PlayerSettings,
  Achievement,
  UserAchievement,
  Notification,
  DailyReward,
  Challenge,
  UserChallenge,
  ActivityHistory,
  LeaderboardEntry,
  NotificationType,
  ChallengeType,
  Game,
  GameSession,
  GameSessionStatus,
  GameOutcome,
  GameHistory,
  GameResult,
  PlayerStatisticsPerGame,
  PlayerProgress,
  GameEvent,
} from "@/types";

const globalForPg = global as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ||
  new Pool({
    connectionString:
      process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:54321/flip4",
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

if (process.env.NODE_ENV !== "production") globalForPg.pgPool = pool;

let tablesInitialized = false;

export async function ensureTablesExist() {
  if (tablesInitialized) return;
  try {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT,
          email TEXT UNIQUE NOT NULL,
          email_verified TIMESTAMP,
          password TEXT,
          image TEXT,
          bio TEXT DEFAULT 'Ready to play!',
          role TEXT DEFAULT 'USER',
          status TEXT DEFAULT 'OFFLINE',
          wins INT DEFAULT 0,
          losses INT DEFAULT 0,
          draws INT DEFAULT 0,
          elo_rating INT DEFAULT 1200,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS email_verification_tokens (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          token TEXT UNIQUE NOT NULL,
          expires TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          token TEXT UNIQUE NOT NULL,
          expires TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS accounts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL,
          provider TEXT NOT NULL,
          provider_account_id TEXT NOT NULL,
          refresh_token TEXT,
          access_token TEXT,
          expires_at INT,
          token_type TEXT,
          scope TEXT,
          id_token TEXT,
          session_state TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(provider, provider_account_id)
        );

        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          session_token TEXT UNIQUE NOT NULL,
          user_id TEXT NOT NULL,
          expires TIMESTAMP NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS player_statistics (
          id TEXT PRIMARY KEY,
          user_id TEXT UNIQUE NOT NULL,
          level INT DEFAULT 1,
          xp INT DEFAULT 0,
          virtual_coins INT DEFAULT 1000,
          lifetime_wager INT DEFAULT 0,
          games_played INT DEFAULT 0,
          wins INT DEFAULT 0,
          losses INT DEFAULT 0,
          draws INT DEFAULT 0,
          biggest_win INT DEFAULT 0,
          favorite_game TEXT DEFAULT 'Flip4 Classic',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS player_settings (
          id TEXT PRIMARY KEY,
          user_id TEXT UNIQUE NOT NULL,
          theme TEXT DEFAULT 'dark',
          sound_enabled BOOLEAN DEFAULT true,
          sound_volume INT DEFAULT 80,
          animations BOOLEAN DEFAULT true,
          language TEXT DEFAULT 'en',
          public_profile BOOLEAN DEFAULT true,
          show_on_leaderboard BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS achievements (
          id TEXT PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          icon TEXT NOT NULL,
          category TEXT DEFAULT 'GENERAL',
          target_value INT NOT NULL,
          reward_coins INT DEFAULT 100,
          reward_xp INT DEFAULT 50,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS user_achievements (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          achievement_id TEXT NOT NULL,
          unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
          UNIQUE(user_id, achievement_id)
        );

        CREATE TABLE IF NOT EXISTS notifications (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          read BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS daily_rewards (
          id TEXT PRIMARY KEY,
          user_id TEXT UNIQUE NOT NULL,
          streak_days INT DEFAULT 0,
          last_claimed_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS challenges (
          id TEXT PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          type TEXT NOT NULL,
          target_count INT NOT NULL,
          reward_coins INT DEFAULT 200,
          reward_xp INT DEFAULT 100,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS user_challenges (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          challenge_id TEXT NOT NULL,
          current_progress INT DEFAULT 0,
          completed BOOLEAN DEFAULT false,
          claimed_at TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE CASCADE,
          UNIQUE(user_id, challenge_id)
        );

        CREATE TABLE IF NOT EXISTS activity_history (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          coins_changed INT DEFAULT 0,
          xp_gained INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        -- Phase 3 Engine Tables
        CREATE TABLE IF NOT EXISTS games (
          id TEXT PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT DEFAULT 'STRATEGY',
          min_wager INT DEFAULT 10,
          max_wager INT DEFAULT 10000,
          enabled BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS game_sessions (
          id TEXT PRIMARY KEY,
          game_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          status TEXT DEFAULT 'INITIALIZED',
          bet_amount INT DEFAULT 0,
          win_amount INT DEFAULT 0,
          state_data TEXT,
          started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          ended_at TIMESTAMP,
          duration INT DEFAULT 0,
          FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS game_histories (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          game_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          bet_amount INT DEFAULT 0,
          win_amount INT DEFAULT 0,
          outcome TEXT NOT NULL,
          xp_earned INT DEFAULT 0,
          duration INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS game_results (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          winner_user_id TEXT,
          loser_user_id TEXT,
          score INT DEFAULT 0,
          details TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (winner_user_id) REFERENCES users(id) ON DELETE SET NULL,
          FOREIGN KEY (loser_user_id) REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS player_statistics_per_game (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          game_id TEXT NOT NULL,
          games_played INT DEFAULT 0,
          wins INT DEFAULT 0,
          losses INT DEFAULT 0,
          draws INT DEFAULT 0,
          coins_wagered INT DEFAULT 0,
          coins_won INT DEFAULT 0,
          biggest_win INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
          UNIQUE(user_id, game_id)
        );

        CREATE TABLE IF NOT EXISTS player_progress (
          id TEXT PRIMARY KEY,
          user_id TEXT UNIQUE NOT NULL,
          total_xp INT DEFAULT 0,
          level INT DEFAULT 1,
          current_level_min_xp INT DEFAULT 0,
          next_level_min_xp INT DEFAULT 1000,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS game_configurations (
          id TEXT PRIMARY KEY,
          game_id TEXT NOT NULL,
          key TEXT NOT NULL,
          value TEXT NOT NULL,
          description TEXT,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
          UNIQUE(game_id, key)
        );

        CREATE TABLE IF NOT EXISTS game_events (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          event_type TEXT NOT NULL,
          event_data TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `);

      // Seed Default Achievements
      await client.query(`
        INSERT INTO achievements (id, code, title, description, icon, category, target_value, reward_coins, reward_xp)
        VALUES
          ('ach_1', 'ACH_FIRST_GAME', 'First Steps', 'Play your first game on Flip4', 'Gamepad2', 'GAMES_PLAYED', 1, 100, 50),
          ('ach_2', 'ACH_5_GAMES', 'Veteran Player', 'Play 5 games on Flip4', 'Gamepad2', 'GAMES_PLAYED', 5, 250, 100),
          ('ach_3', 'ACH_FIRST_WIN', 'First Victory', 'Win your first competitive match', 'Trophy', 'WINS', 1, 200, 100),
          ('ach_4', 'ACH_5_WINS', 'Grand Champion', 'Win 5 competitive matches', 'Trophy', 'WINS', 5, 500, 250),
          ('ach_5', 'ACH_LEVEL_5', 'Rising Star', 'Reach Player Level 5', 'Star', 'LEVEL', 5, 1000, 500),
          ('ach_6', 'ACH_WAGER_1000', 'High Roller', 'Wager a total of 1,000 virtual coins', 'Coins', 'WAGER', 1000, 500, 200)
        ON CONFLICT (code) DO NOTHING;
      `);

      // Seed Default Challenges
      await client.query(`
        INSERT INTO challenges (id, code, title, description, type, target_count, reward_coins, reward_xp)
        VALUES
          ('chal_1', 'CHAL_PLAY_3', 'Daily Battle', 'Play 3 competitive games', 'PLAY_GAMES', 3, 300, 150),
          ('chal_2', 'CHAL_WIN_1', 'Winner Circle', 'Win 1 competitive match today', 'WIN_GAMES', 1, 250, 100),
          ('chal_3', 'CHAL_WAGER_500', 'Coin Master', 'Wager 500 coins total in matches', 'WAGER_COINS', 500, 400, 200)
        ON CONFLICT (code) DO NOTHING;
      `);

      // Seed Default Games
      await client.query(`
        INSERT INTO games (id, code, title, description, category, min_wager, max_wager, enabled)
        VALUES
          ('game_flip4_classic', 'flip4_classic', 'Flip4 Classic Strategy', 'Connect 4 in a row strategy duel on a 7x6 board.', 'STRATEGY', 10, 10000, true),
          ('game_flip4_speed', 'flip4_speed', 'Flip4 Speed Blitz', 'Fast 15-second per turn Connect-4 duel.', 'ACTION', 25, 25000, true)
        ON CONFLICT (code) DO NOTHING;
      `);

      tablesInitialized = true;
      logger.info("PostgreSQL database tables verified & Phase 3 Game Engine entities seeded.");
    } finally {
      client.release();
    }
  } catch (error) {
    logger.error("Failed to ensure PostgreSQL tables exist:", error);
  }
}

function mapUserRow(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    name: row.name ? String(row.name) : null,
    email: String(row.email),
    emailVerified: row.email_verified ? new Date(row.email_verified as string | Date) : null,
    password: row.password ? String(row.password) : null,
    image: row.image ? String(row.image) : null,
    bio: row.bio ? String(row.bio) : null,
    role: (row.role as Role) || "USER",
    status: (row.status as UserStatus) || "OFFLINE",
    wins: Number(row.wins || 0),
    losses: Number(row.losses || 0),
    draws: Number(row.draws || 0),
    eloRating: Number(row.elo_rating || 1200),
    createdAt: new Date(row.created_at as string | Date),
    updatedAt: new Date(row.updated_at as string | Date),
  };
}

function mapStatsRow(row: Record<string, unknown>): PlayerStatistics {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    level: Number(row.level || 1),
    xp: Number(row.xp || 0),
    virtualCoins: Number(row.virtual_coins || 1000),
    lifetimeWager: Number(row.lifetime_wager || 0),
    gamesPlayed: Number(row.games_played || 0),
    wins: Number(row.wins || 0),
    losses: Number(row.losses || 0),
    draws: Number(row.draws || 0),
    biggestWin: Number(row.biggest_win || 0),
    favoriteGame: String(row.favorite_game || "Flip4 Classic"),
    createdAt: new Date(row.created_at as string | Date),
    updatedAt: new Date(row.updated_at as string | Date),
  };
}

function mapSettingsRow(row: Record<string, unknown>): PlayerSettings {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    theme: String(row.theme || "dark"),
    soundEnabled: Boolean(row.sound_enabled ?? true),
    soundVolume: Number(row.sound_volume ?? 80),
    animations: Boolean(row.animations ?? true),
    language: String(row.language || "en"),
    publicProfile: Boolean(row.public_profile ?? true),
    showOnLeaderboard: Boolean(row.show_on_leaderboard ?? true),
    createdAt: new Date(row.created_at as string | Date),
    updatedAt: new Date(row.updated_at as string | Date),
  };
}

function mapGameRow(row: Record<string, unknown>): Game {
  return {
    id: String(row.id),
    code: String(row.code),
    title: String(row.title),
    description: String(row.description),
    category: String(row.category || "STRATEGY"),
    minWager: Number(row.min_wager || 10),
    maxWager: Number(row.max_wager || 10000),
    enabled: Boolean(row.enabled ?? true),
    createdAt: new Date(row.created_at as string | Date),
    updatedAt: new Date(row.updated_at as string | Date),
  };
}

export const db = {
  user: {
    async findUnique(params: { where: { id?: string; email?: string } }): Promise<User | null> {
      await ensureTablesExist();
      if (params.where.id) {
        const res = await pool.query("SELECT * FROM users WHERE id = $1 LIMIT 1", [params.where.id]);
        return res.rows[0] ? mapUserRow(res.rows[0]) : null;
      }
      if (params.where.email) {
        const res = await pool.query("SELECT * FROM users WHERE email = $1 LIMIT 1", [
          params.where.email.toLowerCase().trim(),
        ]);
        return res.rows[0] ? mapUserRow(res.rows[0]) : null;
      }
      return null;
    },

    async create(data: {
      id: string;
      email: string;
      name?: string | null;
      password?: string | null;
      image?: string | null;
      emailVerified?: Date | null;
      role?: Role;
    }): Promise<User> {
      await ensureTablesExist();
      const now = new Date();
      const res = await pool.query(
        `INSERT INTO users (id, email, name, password, image, email_verified, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)
         RETURNING *`,
        [
          data.id,
          data.email.toLowerCase().trim(),
          data.name || null,
          data.password || null,
          data.image || null,
          data.emailVerified || null,
          data.role || "USER",
          now,
        ]
      );

      const createdUser = mapUserRow(res.rows[0]);

      // Automatically create default statistics & settings for new user
      await db.playerStatistics.getOrCreate(createdUser.id);
      await db.playerSettings.getOrCreate(createdUser.id);

      return createdUser;
    },

    async update(params: {
      where: { id: string };
      data: Partial<{
        name: string | null;
        emailVerified: Date | null;
        password: string;
        image: string | null;
        bio: string | null;
        status: UserStatus;
        wins: number;
        losses: number;
        draws: number;
        eloRating: number;
      }>;
    }): Promise<User> {
      await ensureTablesExist();
      const setClauses: string[] = [];
      const values: unknown[] = [];
      let index = 1;

      if (params.data.name !== undefined) {
        setClauses.push(`name = $${index++}`);
        values.push(params.data.name);
      }
      if (params.data.emailVerified !== undefined) {
        setClauses.push(`email_verified = $${index++}`);
        values.push(params.data.emailVerified);
      }
      if (params.data.password !== undefined) {
        setClauses.push(`password = $${index++}`);
        values.push(params.data.password);
      }
      if (params.data.image !== undefined) {
        setClauses.push(`image = $${index++}`);
        values.push(params.data.image);
      }
      if (params.data.bio !== undefined) {
        setClauses.push(`bio = $${index++}`);
        values.push(params.data.bio);
      }
      if (params.data.status !== undefined) {
        setClauses.push(`status = $${index++}`);
        values.push(params.data.status);
      }
      if (params.data.wins !== undefined) {
        setClauses.push(`wins = $${index++}`);
        values.push(params.data.wins);
      }
      if (params.data.losses !== undefined) {
        setClauses.push(`losses = $${index++}`);
        values.push(params.data.losses);
      }
      if (params.data.draws !== undefined) {
        setClauses.push(`draws = $${index++}`);
        values.push(params.data.draws);
      }
      if (params.data.eloRating !== undefined) {
        setClauses.push(`elo_rating = $${index++}`);
        values.push(params.data.eloRating);
      }

      setClauses.push(`updated_at = $${index++}`);
      values.push(new Date());

      values.push(params.where.id);
      const query = `UPDATE users SET ${setClauses.join(", ")} WHERE id = $${index} RETURNING *`;
      const res = await pool.query(query, values);
      return mapUserRow(res.rows[0]);
    },
  },

  playerStatistics: {
    async findByUserId(userId: string): Promise<PlayerStatistics | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM player_statistics WHERE user_id = $1 LIMIT 1", [userId]);
      return res.rows[0] ? mapStatsRow(res.rows[0]) : null;
    },

    async getOrCreate(userId: string): Promise<PlayerStatistics> {
      await ensureTablesExist();
      const existing = await this.findByUserId(userId);
      if (existing) return existing;

      const id = `stat_${userId}`;
      const res = await pool.query(
        `INSERT INTO player_statistics (id, user_id, level, xp, virtual_coins)
         VALUES ($1, $2, 1, 0, 1000)
         ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()
         RETURNING *`,
        [id, userId]
      );
      return mapStatsRow(res.rows[0]);
    },

    async update(
      userId: string,
      data: Partial<{
        level: number;
        xp: number;
        virtualCoins: number;
        lifetimeWager: number;
        gamesPlayed: number;
        wins: number;
        losses: number;
        draws: number;
        biggestWin: number;
        favoriteGame: string;
      }>
    ): Promise<PlayerStatistics> {
      await ensureTablesExist();
      await this.getOrCreate(userId);

      const setClauses: string[] = [];
      const values: unknown[] = [];
      let index = 1;

      if (data.level !== undefined) {
        setClauses.push(`level = $${index++}`);
        values.push(data.level);
      }
      if (data.xp !== undefined) {
        setClauses.push(`xp = $${index++}`);
        values.push(data.xp);
      }
      if (data.virtualCoins !== undefined) {
        setClauses.push(`virtual_coins = $${index++}`);
        values.push(data.virtualCoins);
      }
      if (data.lifetimeWager !== undefined) {
        setClauses.push(`lifetime_wager = $${index++}`);
        values.push(data.lifetimeWager);
      }
      if (data.gamesPlayed !== undefined) {
        setClauses.push(`games_played = $${index++}`);
        values.push(data.gamesPlayed);
      }
      if (data.wins !== undefined) {
        setClauses.push(`wins = $${index++}`);
        values.push(data.wins);
      }
      if (data.losses !== undefined) {
        setClauses.push(`losses = $${index++}`);
        values.push(data.losses);
      }
      if (data.draws !== undefined) {
        setClauses.push(`draws = $${index++}`);
        values.push(data.draws);
      }
      if (data.biggestWin !== undefined) {
        setClauses.push(`biggest_win = $${index++}`);
        values.push(data.biggestWin);
      }
      if (data.favoriteGame !== undefined) {
        setClauses.push(`favorite_game = $${index++}`);
        values.push(data.favoriteGame);
      }

      setClauses.push(`updated_at = $${index++}`);
      values.push(new Date());

      values.push(userId);
      const query = `UPDATE player_statistics SET ${setClauses.join(", ")} WHERE user_id = $${index} RETURNING *`;
      const res = await pool.query(query, values);

      const updatedStats = mapStatsRow(res.rows[0]);

      // Evaluate Achievements automatically on stat update
      await db.achievements.checkAndUnlockAll(userId, updatedStats);

      return updatedStats;
    },

    async addXpAndCoins(userId: string, xpGained: number, coinsGained: number): Promise<PlayerStatistics> {
      const stats = await this.getOrCreate(userId);
      const newXp = stats.xp + xpGained;
      const newCoins = stats.virtualCoins + coinsGained;

      // Calculate Level: 1000 XP per level
      const newLevel = Math.max(1, Math.floor(newXp / 1000) + 1);

      if (newLevel > stats.level) {
        await db.notifications.create(
          userId,
          "LEVEL_UP",
          "Level Up!",
          `Congratulations! You reached Player Level ${newLevel}!`
        );
      }

      return this.update(userId, {
        xp: newXp,
        virtualCoins: newCoins,
        level: newLevel,
      });
    },
  },

  playerSettings: {
    async findByUserId(userId: string): Promise<PlayerSettings | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM player_settings WHERE user_id = $1 LIMIT 1", [userId]);
      return res.rows[0] ? mapSettingsRow(res.rows[0]) : null;
    },

    async getOrCreate(userId: string): Promise<PlayerSettings> {
      await ensureTablesExist();
      const existing = await this.findByUserId(userId);
      if (existing) return existing;

      const id = `set_${userId}`;
      const res = await pool.query(
        `INSERT INTO player_settings (id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()
         RETURNING *`,
        [id, userId]
      );
      return mapSettingsRow(res.rows[0]);
    },

    async update(
      userId: string,
      data: Partial<{
        theme: string;
        soundEnabled: boolean;
        soundVolume: number;
        animations: boolean;
        language: string;
        publicProfile: boolean;
        showOnLeaderboard: boolean;
      }>
    ): Promise<PlayerSettings> {
      await ensureTablesExist();
      await this.getOrCreate(userId);

      const setClauses: string[] = [];
      const values: unknown[] = [];
      let index = 1;

      if (data.theme !== undefined) {
        setClauses.push(`theme = $${index++}`);
        values.push(data.theme);
      }
      if (data.soundEnabled !== undefined) {
        setClauses.push(`sound_enabled = $${index++}`);
        values.push(data.soundEnabled);
      }
      if (data.soundVolume !== undefined) {
        setClauses.push(`sound_volume = $${index++}`);
        values.push(data.soundVolume);
      }
      if (data.animations !== undefined) {
        setClauses.push(`animations = $${index++}`);
        values.push(data.animations);
      }
      if (data.language !== undefined) {
        setClauses.push(`language = $${index++}`);
        values.push(data.language);
      }
      if (data.publicProfile !== undefined) {
        setClauses.push(`public_profile = $${index++}`);
        values.push(data.publicProfile);
      }
      if (data.showOnLeaderboard !== undefined) {
        setClauses.push(`show_on_leaderboard = $${index++}`);
        values.push(data.showOnLeaderboard);
      }

      setClauses.push(`updated_at = $${index++}`);
      values.push(new Date());

      values.push(userId);
      const query = `UPDATE player_settings SET ${setClauses.join(", ")} WHERE user_id = $${index} RETURNING *`;
      const res = await pool.query(query, values);
      return mapSettingsRow(res.rows[0]);
    },
  },

  achievements: {
    async findAll(): Promise<Achievement[]> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM achievements ORDER BY created_at ASC");
      return res.rows.map((r) => ({
        id: String(r.id),
        code: String(r.code),
        title: String(r.title),
        description: String(r.description),
        icon: String(r.icon),
        category: String(r.category),
        targetValue: Number(r.target_value),
        rewardCoins: Number(r.reward_coins || 100),
        rewardXp: Number(r.reward_xp || 50),
      }));
    },

    async getUserAchievements(userId: string): Promise<UserAchievement[]> {
      await ensureTablesExist();
      const res = await pool.query(
        `SELECT ua.*, a.code, a.title, a.description, a.icon, a.category, a.target_value, a.reward_coins, a.reward_xp
         FROM user_achievements ua
         JOIN achievements a ON ua.achievement_id = a.id
         WHERE ua.user_id = $1
         ORDER BY ua.unlocked_at DESC`,
        [userId]
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        achievementId: String(r.achievement_id),
        unlockedAt: new Date(r.unlocked_at as string | Date),
        achievement: {
          id: String(r.achievement_id),
          code: String(r.code),
          title: String(r.title),
          description: String(r.description),
          icon: String(r.icon),
          category: String(r.category),
          targetValue: Number(r.target_value),
          rewardCoins: Number(r.reward_coins),
          rewardXp: Number(r.reward_xp),
        },
      }));
    },

    async checkAndUnlockAll(userId: string, stats: PlayerStatistics): Promise<void> {
      const allAchievements = await this.findAll();
      const unlocked = await this.getUserAchievements(userId);
      const unlockedIds = new Set(unlocked.map((u) => u.achievementId));

      for (const ach of allAchievements) {
        if (unlockedIds.has(ach.id)) continue;

        let isQualified = false;
        if (ach.category === "GAMES_PLAYED" && stats.gamesPlayed >= ach.targetValue) isQualified = true;
        if (ach.category === "WINS" && stats.wins >= ach.targetValue) isQualified = true;
        if (ach.category === "LEVEL" && stats.level >= ach.targetValue) isQualified = true;
        if (ach.category === "WAGER" && stats.lifetimeWager >= ach.targetValue) isQualified = true;

        if (isQualified) {
          const uaId = `ua_${userId}_${ach.id}`;
          await pool.query(
            `INSERT INTO user_achievements (id, user_id, achievement_id, unlocked_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT DO NOTHING`,
            [uaId, userId, ach.id]
          );

          await pool.query(
            `UPDATE player_statistics SET virtual_coins = virtual_coins + $1, xp = xp + $2 WHERE user_id = $3`,
            [ach.rewardCoins, ach.rewardXp, userId]
          );

          await db.activityHistory.create({
            userId,
            type: "ACHIEVEMENT",
            title: `Achievement Unlocked: ${ach.title}`,
            description: ach.description,
            coinsChanged: ach.rewardCoins,
            xpGained: ach.rewardXp,
          });

          await db.notifications.create(
            userId,
            "ACHIEVEMENT_UNLOCKED",
            `🏆 Achievement Unlocked: ${ach.title}`,
            `You earned ${ach.rewardCoins} coins and ${ach.rewardXp} XP!`
          );
        }
      }
    },
  },

  notifications: {
    async findByUserId(userId: string, limit = 20): Promise<Notification[]> {
      await ensureTablesExist();
      const res = await pool.query(
        "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2",
        [userId, limit]
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        type: r.type as NotificationType,
        title: String(r.title),
        message: String(r.message),
        read: Boolean(r.read),
        createdAt: new Date(r.created_at as string | Date),
      }));
    },

    async create(
      userId: string,
      type: NotificationType,
      title: string,
      message: string
    ): Promise<Notification> {
      await ensureTablesExist();
      const id = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const res = await pool.query(
        `INSERT INTO notifications (id, user_id, type, title, message)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [id, userId, type, title, message]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        userId: String(r.user_id),
        type: r.type as NotificationType,
        title: String(r.title),
        message: String(r.message),
        read: Boolean(r.read),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async markAsRead(id: string, userId: string): Promise<void> {
      await ensureTablesExist();
      await pool.query("UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2", [id, userId]);
    },

    async markAllAsRead(userId: string): Promise<void> {
      await ensureTablesExist();
      await pool.query("UPDATE notifications SET read = true WHERE user_id = $1", [userId]);
    },
  },

  dailyRewards: {
    async findByUserId(userId: string): Promise<DailyReward> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM daily_rewards WHERE user_id = $1 LIMIT 1", [userId]);

      if (!res.rows[0]) {
        const id = `dr_${userId}`;
        const created = await pool.query(
          `INSERT INTO daily_rewards (id, user_id, streak_days, last_claimed_at)
           VALUES ($1, $2, 0, NULL)
           RETURNING *`,
          [id, userId]
        );
        const r = created.rows[0];
        return {
          id: String(r.id),
          userId: String(r.user_id),
          streakDays: 0,
          lastClaimedAt: null,
          canClaim: true,
        };
      }

      const r = res.rows[0];
      const lastClaimed = r.last_claimed_at ? new Date(r.last_claimed_at as string | Date) : null;
      let canClaim = true;

      if (lastClaimed) {
        const now = new Date();
        const diffHours = (now.getTime() - lastClaimed.getTime()) / (1000 * 60 * 60);
        canClaim = diffHours >= 24;
      }

      return {
        id: String(r.id),
        userId: String(r.user_id),
        streakDays: Number(r.streak_days || 0),
        lastClaimedAt: lastClaimed,
        canClaim,
      };
    },

    async claim(userId: string): Promise<{ streakDays: number; rewardCoins: number; rewardXp: number }> {
      const rewardState = await this.findByUserId(userId);
      if (!rewardState.canClaim) {
        throw new Error("Daily reward already claimed today. Please check back tomorrow!");
      }

      const now = new Date();
      let newStreak = rewardState.streakDays + 1;

      if (rewardState.lastClaimedAt) {
        const diffHours = (now.getTime() - new Date(rewardState.lastClaimedAt).getTime()) / (1000 * 60 * 60);
        if (diffHours > 48) newStreak = 1;
      }

      const rewardCoins = 100 + newStreak * 50;
      const rewardXp = 50 + newStreak * 25;

      await pool.query(
        `UPDATE daily_rewards SET streak_days = $1, last_claimed_at = $2, updated_at = NOW() WHERE user_id = $3`,
        [newStreak, now, userId]
      );

      await db.playerStatistics.addXpAndCoins(userId, rewardXp, rewardCoins);

      await db.activityHistory.create({
        userId,
        type: "DAILY_REWARD",
        title: "Daily Reward Claimed",
        description: `Day ${newStreak} Streak! Received ${rewardCoins} Virtual Coins and ${rewardXp} XP.`,
        coinsChanged: rewardCoins,
        xpGained: rewardXp,
      });

      await db.notifications.create(
        userId,
        "DAILY_REWARD_AVAILABLE",
        "🎁 Daily Reward Claimed!",
        `You claimed ${rewardCoins} coins and ${rewardXp} XP (Day ${newStreak} Streak)`
      );

      return { streakDays: newStreak, rewardCoins, rewardXp };
    },
  },

  challenges: {
    async getUserChallenges(userId: string): Promise<UserChallenge[]> {
      await ensureTablesExist();
      const allChallengesRes = await pool.query("SELECT * FROM challenges");
      for (const chal of allChallengesRes.rows) {
        const ucId = `uc_${userId}_${chal.id}`;
        await pool.query(
          `INSERT INTO user_challenges (id, user_id, challenge_id, current_progress, completed)
           VALUES ($1, $2, $3, 0, false)
           ON CONFLICT (user_id, challenge_id) DO NOTHING`,
          [ucId, userId, chal.id]
        );
      }

      const res = await pool.query(
        `SELECT uc.*, c.code, c.title, c.description, c.type, c.target_count, c.reward_coins, c.reward_xp
         FROM user_challenges uc
         JOIN challenges c ON uc.challenge_id = c.id
         WHERE uc.user_id = $1
         ORDER BY c.created_at ASC`,
        [userId]
      );

      return res.rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        challengeId: String(r.challenge_id),
        currentProgress: Number(r.current_progress || 0),
        completed: Boolean(r.completed),
        claimedAt: r.claimed_at ? new Date(r.claimed_at as string | Date) : null,
        updatedAt: new Date(r.updated_at as string | Date),
        challenge: {
          id: String(r.challenge_id),
          code: String(r.code),
          title: String(r.title),
          description: String(r.description),
          type: r.type as ChallengeType,
          targetCount: Number(r.target_count),
          rewardCoins: Number(r.reward_coins),
          rewardXp: Number(r.reward_xp),
        },
      }));
    },

    async incrementProgress(userId: string, type: ChallengeType, amount = 1): Promise<void> {
      await ensureTablesExist();
      const challenges = await this.getUserChallenges(userId);
      for (const uc of challenges) {
        if (!uc.challenge || uc.challenge.type !== type || uc.completed) continue;

        const newProgress = uc.currentProgress + amount;
        const isCompleted = newProgress >= uc.challenge.targetCount;

        await pool.query(
          `UPDATE user_challenges SET current_progress = $1, completed = $2, updated_at = NOW() WHERE id = $3`,
          [newProgress, isCompleted, uc.id]
        );

        if (isCompleted && !uc.completed) {
          await db.notifications.create(
            userId,
            "CHALLENGE_COMPLETED",
            `🎯 Challenge Completed: ${uc.challenge.title}`,
            `Claim your reward of ${uc.challenge.rewardCoins} coins and ${uc.challenge.rewardXp} XP!`
          );
        }
      }
    },

    async claimReward(userId: string, userChallengeId: string): Promise<{ coins: number; xp: number }> {
      await ensureTablesExist();
      const res = await pool.query(
        `SELECT uc.*, c.reward_coins, c.reward_xp, c.title
         FROM user_challenges uc
         JOIN challenges c ON uc.challenge_id = c.id
         WHERE uc.id = $1 AND uc.user_id = $2 LIMIT 1`,
        [userChallengeId, userId]
      );

      if (!res.rows[0]) throw new Error("Challenge not found");
      const uc = res.rows[0];

      if (!uc.completed) throw new Error("Challenge is not yet completed");
      if (uc.claimed_at) throw new Error("Challenge reward already claimed");

      const rewardCoins = Number(uc.reward_coins);
      const rewardXp = Number(uc.reward_xp);

      await pool.query("UPDATE user_challenges SET claimed_at = NOW() WHERE id = $1", [userChallengeId]);

      await db.playerStatistics.addXpAndCoins(userId, rewardXp, rewardCoins);

      await db.activityHistory.create({
        userId,
        type: "CHALLENGE",
        title: `Challenge Reward Claimed: ${uc.title}`,
        description: `Earned ${rewardCoins} coins and ${rewardXp} XP.`,
        coinsChanged: rewardCoins,
        xpGained: rewardXp,
      });

      await db.notifications.create(
        userId,
        "CHALLENGE_COMPLETED",
        `🎯 Challenge Reward Claimed!`,
        `You claimed ${rewardCoins} coins and ${rewardXp} XP for completing ${uc.title}.`
      );

      return { coins: rewardCoins, xp: rewardXp };
    },
  },

  activityHistory: {
    async findByUserId(userId: string, limit = 15): Promise<ActivityHistory[]> {
      await ensureTablesExist();
      const res = await pool.query(
        "SELECT * FROM activity_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2",
        [userId, limit]
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        type: String(r.type),
        title: String(r.title),
        description: String(r.description),
        coinsChanged: Number(r.coins_changed || 0),
        xpGained: Number(r.xp_gained || 0),
        createdAt: new Date(r.created_at as string | Date),
      }));
    },

    async create(data: {
      userId: string;
      type: string;
      title: string;
      description: string;
      coinsChanged?: number;
      xpGained?: number;
    }): Promise<ActivityHistory> {
      await ensureTablesExist();
      const id = `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const res = await pool.query(
        `INSERT INTO activity_history (id, user_id, type, title, description, coins_changed, xp_gained)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          id,
          data.userId,
          data.type,
          data.title,
          data.description,
          data.coinsChanged || 0,
          data.xpGained || 0,
        ]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        userId: String(r.user_id),
        type: String(r.type),
        title: String(r.title),
        description: String(r.description),
        coinsChanged: Number(r.coins_changed || 0),
        xpGained: Number(r.xp_gained || 0),
        createdAt: new Date(r.created_at as string | Date),
      };
    },
  },

  emailVerificationToken: {
    async create(data: { id: string; email: string; token: string; expires: Date }): Promise<EmailVerificationTokenData> {
      await ensureTablesExist();
      await pool.query("DELETE FROM email_verification_tokens WHERE email = $1", [data.email.toLowerCase()]);
      const res = await pool.query(
        `INSERT INTO email_verification_tokens (id, email, token, expires)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [data.id, data.email.toLowerCase(), data.token, data.expires]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async findByToken(token: string): Promise<EmailVerificationTokenData | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM email_verification_tokens WHERE token = $1 LIMIT 1", [token]);
      if (!res.rows[0]) return null;
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async delete(id: string): Promise<void> {
      await ensureTablesExist();
      await pool.query("DELETE FROM email_verification_tokens WHERE id = $1", [id]);
    },
  },

  passwordResetToken: {
    async create(data: { id: string; email: string; token: string; expires: Date }): Promise<PasswordResetTokenData> {
      await ensureTablesExist();
      await pool.query("DELETE FROM password_reset_tokens WHERE email = $1", [data.email.toLowerCase()]);
      const res = await pool.query(
        `INSERT INTO password_reset_tokens (id, email, token, expires)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [data.id, data.email.toLowerCase(), data.token, data.expires]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async findByToken(token: string): Promise<PasswordResetTokenData | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM password_reset_tokens WHERE token = $1 LIMIT 1", [token]);
      if (!res.rows[0]) return null;
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async delete(id: string): Promise<void> {
      await ensureTablesExist();
      await pool.query("DELETE FROM password_reset_tokens WHERE id = $1", [id]);
    },
  },

  leaderboards: {
    async getLeaderboard(
      metric: "xp" | "virtualCoins" | "lifetimeWager" | "gamesPlayed" | "winRate" | "biggestWin" = "xp",
      timeframe: "all" | "weekly" | "monthly" = "all",
      limit = 50
    ): Promise<LeaderboardEntry[]> {
      await ensureTablesExist();

      const metricColumns: Record<string, string> = {
        xp: "ps.xp",
        virtualCoins: "ps.virtual_coins",
        lifetimeWager: "ps.lifetime_wager",
        gamesPlayed: "ps.games_played",
        winRate: "CASE WHEN ps.games_played > 0 THEN (ps.wins::float / ps.games_played::float) * 100 ELSE 0 END",
        biggestWin: "ps.biggest_win",
      };

      const orderByCol = metricColumns[metric] || "ps.xp";

      let timeframeClause = "";
      if (timeframe === "weekly") {
        timeframeClause = "WHERE ps.updated_at >= NOW() - INTERVAL '7 days'";
      } else if (timeframe === "monthly") {
        timeframeClause = "WHERE ps.updated_at >= NOW() - INTERVAL '30 days'";
      }

      const query = `
        SELECT
          u.id as user_id,
          u.name,
          u.email,
          u.image,
          u.elo_rating,
          ps.level,
          ps.xp,
          ps.virtual_coins,
          ps.lifetime_wager,
          ps.games_played,
          ps.wins,
          ps.losses,
          ps.biggest_win,
          CASE WHEN ps.games_played > 0 THEN ROUND((ps.wins::numeric / ps.games_played::numeric) * 100, 1) ELSE 0 END as win_rate
        FROM users u
        JOIN player_statistics ps ON u.id = ps.user_id
        LEFT JOIN player_settings set ON u.id = set.user_id
        ${timeframeClause}
        ORDER BY ${orderByCol} DESC
        LIMIT $1
      `;

      const res = await pool.query(query, [limit]);

      return res.rows.map((r, index) => ({
        rank: index + 1,
        userId: String(r.user_id),
        name: r.name ? String(r.name) : "Player",
        email: String(r.email),
        image: r.image ? String(r.image) : null,
        level: Number(r.level || 1),
        xp: Number(r.xp || 0),
        virtualCoins: Number(r.virtual_coins || 0),
        lifetimeWager: Number(r.lifetime_wager || 0),
        gamesPlayed: Number(r.games_played || 0),
        wins: Number(r.wins || 0),
        losses: Number(r.losses || 0),
        winRate: Number(r.win_rate || 0),
        biggestWin: Number(r.biggest_win || 0),
        eloRating: Number(r.elo_rating || 1200),
      }));
    },
  },

  // Phase 3 Game Engine Helpers
  game: {
    async findAll(): Promise<Game[]> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM games WHERE enabled = true ORDER BY title ASC");
      return res.rows.map(mapGameRow);
    },

    async findByCode(code: string): Promise<Game | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM games WHERE code = $1 LIMIT 1", [code]);
      return res.rows[0] ? mapGameRow(res.rows[0]) : null;
    },
  },

  gameSession: {
    async create(data: {
      gameId: string;
      userId: string;
      betAmount: number;
      stateData?: string;
    }): Promise<GameSession> {
      await ensureTablesExist();
      const id = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const res = await pool.query(
        `INSERT INTO game_sessions (id, game_id, user_id, status, bet_amount, state_data, started_at)
         VALUES ($1, $2, $3, 'IN_PROGRESS', $4, $5, NOW())
         RETURNING *`,
        [id, data.gameId, data.userId, data.betAmount, data.stateData || null]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        gameId: String(r.game_id),
        userId: String(r.user_id),
        status: r.status as GameSessionStatus,
        betAmount: Number(r.bet_amount || 0),
        winAmount: Number(r.win_amount || 0),
        stateData: r.state_data ? String(r.state_data) : null,
        startedAt: new Date(r.started_at as string | Date),
        endedAt: r.ended_at ? new Date(r.ended_at as string | Date) : null,
        duration: Number(r.duration || 0),
      };
    },

    async findById(sessionId: string): Promise<GameSession | null> {
      await ensureTablesExist();
      const res = await pool.query(
        `SELECT gs.*, g.title as game_title, g.code as game_code, u.name as user_name, u.email as user_email
         FROM game_sessions gs
         JOIN games g ON gs.game_id = g.id
         JOIN users u ON gs.user_id = u.id
         WHERE gs.id = $1 LIMIT 1`,
        [sessionId]
      );
      if (!res.rows[0]) return null;
      const r = res.rows[0];
      return {
        id: String(r.id),
        gameId: String(r.game_id),
        userId: String(r.user_id),
        status: r.status as GameSessionStatus,
        betAmount: Number(r.bet_amount || 0),
        winAmount: Number(r.win_amount || 0),
        stateData: r.state_data ? String(r.state_data) : null,
        startedAt: new Date(r.started_at as string | Date),
        endedAt: r.ended_at ? new Date(r.ended_at as string | Date) : null,
        duration: Number(r.duration || 0),
        game: {
          id: String(r.game_id),
          code: String(r.game_code),
          title: String(r.game_title),
          description: "",
          category: "STRATEGY",
          minWager: 10,
          maxWager: 10000,
          enabled: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };
    },

    async completeSession(params: {
      sessionId: string;
      winAmount: number;
      duration: number;
    }): Promise<GameSession> {
      await ensureTablesExist();
      const res = await pool.query(
        `UPDATE game_sessions
         SET status = 'COMPLETED', win_amount = $1, ended_at = NOW(), duration = $2
         WHERE id = $3
         RETURNING *`,
        [params.winAmount, params.duration, params.sessionId]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        gameId: String(r.game_id),
        userId: String(r.user_id),
        status: r.status as GameSessionStatus,
        betAmount: Number(r.bet_amount || 0),
        winAmount: Number(r.win_amount || 0),
        stateData: r.state_data ? String(r.state_data) : null,
        startedAt: new Date(r.started_at as string | Date),
        endedAt: r.ended_at ? new Date(r.ended_at as string | Date) : null,
        duration: Number(r.duration || 0),
      };
    },

    async getActiveSessions(): Promise<GameSession[]> {
      await ensureTablesExist();
      const res = await pool.query(
        `SELECT gs.*, g.title as game_title, u.name as user_name, u.email as user_email
         FROM game_sessions gs
         JOIN games g ON gs.game_id = g.id
         JOIN users u ON gs.user_id = u.id
         WHERE gs.status = 'IN_PROGRESS'
         ORDER BY gs.started_at DESC`
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        gameId: String(r.game_id),
        userId: String(r.user_id),
        status: r.status as GameSessionStatus,
        betAmount: Number(r.bet_amount || 0),
        winAmount: Number(r.win_amount || 0),
        startedAt: new Date(r.started_at as string | Date),
        duration: Number(r.duration || 0),
      }));
    },
  },

  gameHistory: {
    async create(data: {
      sessionId: string;
      gameId: string;
      userId: string;
      betAmount: number;
      winAmount: number;
      outcome: GameOutcome;
      xpEarned: number;
      duration: number;
    }): Promise<GameHistory> {
      await ensureTablesExist();
      const id = `gh_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const res = await pool.query(
        `INSERT INTO game_histories (id, session_id, game_id, user_id, bet_amount, win_amount, outcome, xp_earned, duration)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          id,
          data.sessionId,
          data.gameId,
          data.userId,
          data.betAmount,
          data.winAmount,
          data.outcome,
          data.xpEarned,
          data.duration,
        ]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        sessionId: String(r.session_id),
        gameId: String(r.game_id),
        userId: String(r.user_id),
        betAmount: Number(r.bet_amount || 0),
        winAmount: Number(r.win_amount || 0),
        outcome: r.outcome as GameOutcome,
        xpEarned: Number(r.xp_earned || 0),
        duration: Number(r.duration || 0),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async findByUserId(userId: string, limit = 20): Promise<GameHistory[]> {
      await ensureTablesExist();
      const res = await pool.query(
        `SELECT gh.*, g.title as game_title, g.code as game_code
         FROM game_histories gh
         JOIN games g ON gh.game_id = g.id
         WHERE gh.user_id = $1
         ORDER BY gh.created_at DESC
         LIMIT $2`,
        [userId, limit]
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        sessionId: String(r.session_id),
        gameId: String(r.game_id),
        userId: String(r.user_id),
        betAmount: Number(r.bet_amount || 0),
        winAmount: Number(r.win_amount || 0),
        outcome: r.outcome as GameOutcome,
        xpEarned: Number(r.xp_earned || 0),
        duration: Number(r.duration || 0),
        createdAt: new Date(r.created_at as string | Date),
        game: {
          id: String(r.game_id),
          code: String(r.game_code),
          title: String(r.game_title),
          description: "",
          category: "STRATEGY",
          minWager: 10,
          maxWager: 10000,
          enabled: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      }));
    },

    async getAdminHistory(page = 1, pageSize = 20) {
      await ensureTablesExist();
      const offset = (page - 1) * pageSize;
      const countRes = await pool.query("SELECT COUNT(*) FROM game_histories");
      const total = Number(countRes.rows[0].count || 0);

      const res = await pool.query(
        `SELECT gh.*, g.title as game_title, u.name as user_name, u.email as user_email
         FROM game_histories gh
         JOIN games g ON gh.game_id = g.id
         JOIN users u ON gh.user_id = u.id
         ORDER BY gh.created_at DESC
         LIMIT $1 OFFSET $2`,
        [pageSize, offset]
      );

      return {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
        data: res.rows.map((r) => ({
          id: String(r.id),
          sessionId: String(r.session_id),
          gameTitle: String(r.game_title),
          userName: r.user_name ? String(r.user_name) : "Player",
          userEmail: String(r.user_email),
          betAmount: Number(r.bet_amount || 0),
          winAmount: Number(r.win_amount || 0),
          outcome: String(r.outcome),
          xpEarned: Number(r.xp_earned || 0),
          duration: Number(r.duration || 0),
          createdAt: new Date(r.created_at as string | Date),
        })),
      };
    },
  },
};