export type Role = "USER" | "ADMIN";

export type UserStatus = "OFFLINE" | "ONLINE" | "IN_GAME";

export type NotificationType =
  | "ACHIEVEMENT_UNLOCKED"
  | "DAILY_REWARD_AVAILABLE"
  | "LEVEL_UP"
  | "CHALLENGE_COMPLETED"
  | "SYSTEM_ANNOUNCEMENT"
  | "GAME_WON"
  | "GAME_LOST";

export type ChallengeType = "PLAY_GAMES" | "WIN_GAMES" | "WAGER_COINS" | "CLAIM_DAILY";

export type GameSessionStatus = "INITIALIZED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "ABANDONED";

export type GameOutcome = "WIN" | "LOSS" | "DRAW" | "CANCELLED";

export interface User {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | string | null;
  password?: string | null;
  image: string | null;
  bio: string | null;
  role: Role;
  status: UserStatus;
  wins: number;
  losses: number;
  draws: number;
  eloRating: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface UserProfile extends Omit<User, "password"> {
  statistics?: PlayerStatistics | null;
  settings?: PlayerSettings | null;
}

export interface PlayerStatistics {
  id: string;
  userId: string;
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
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface PlayerSettings {
  id: string;
  userId: string;
  theme: string;
  soundEnabled: boolean;
  soundVolume: number;
  animations: boolean;
  language: string;
  publicProfile: boolean;
  showOnLeaderboard: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  targetValue: number;
  rewardCoins: number;
  rewardXp: number;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  unlockedAt: Date | string;
  achievement?: Achievement;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date | string;
}

export interface DailyReward {
  id: string;
  userId: string;
  streakDays: number;
  lastClaimedAt: Date | string | null;
  canClaim: boolean;
}

export interface Challenge {
  id: string;
  code: string;
  title: string;
  description: string;
  type: ChallengeType;
  targetCount: number;
  rewardCoins: number;
  rewardXp: number;
}

export interface UserChallenge {
  id: string;
  userId: string;
  challengeId: string;
  currentProgress: number;
  completed: boolean;
  claimedAt: Date | string | null;
  updatedAt: Date | string;
  challenge?: Challenge;
}

export interface ActivityHistory {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  coinsChanged: number;
  xpGained: number;
  createdAt: Date | string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  email: string;
  image: string | null;
  level: number;
  xp: number;
  virtualCoins: number;
  lifetimeWager: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  biggestWin: number;
  eloRating: number;
}

// Phase 3 Game Engine Types

export interface Game {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  minWager: number;
  maxWager: number;
  enabled: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface GameSession {
  id: string;
  gameId: string;
  userId: string;
  status: GameSessionStatus;
  betAmount: number;
  winAmount: number;
  stateData?: string | null;
  startedAt: Date | string;
  endedAt?: Date | string | null;
  duration: number;
  game?: Game;
  user?: User;
}

export interface GameHistory {
  id: string;
  sessionId: string;
  gameId: string;
  userId: string;
  betAmount: number;
  winAmount: number;
  outcome: GameOutcome;
  xpEarned: number;
  duration: number;
  createdAt: Date | string;
  game?: Game;
  user?: User;
}

export interface GameResult {
  id: string;
  sessionId: string;
  winnerUserId?: string | null;
  loserUserId?: string | null;
  score: number;
  details?: string | null;
  createdAt: Date | string;
}

export interface PlayerStatisticsPerGame {
  id: string;
  userId: string;
  gameId: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  coinsWagered: number;
  coinsWon: number;
  biggestWin: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface PlayerProgress {
  id: string;
  userId: string;
  totalXp: number;
  level: number;
  currentLevelMinXp: number;
  nextLevelMinXp: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface GameConfiguration {
  id: string;
  gameId: string;
  key: string;
  value: string;
  description?: string | null;
  updatedAt: Date | string;
}

export interface GameEvent {
  id: string;
  sessionId: string;
  userId: string;
  eventType: string;
  eventData?: string | null;
  createdAt: Date | string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface VerificationTokenData {
  id: string;
  email: string;
  token: string;
  expires: Date;
  createdAt: Date;
}

export interface EmailVerificationTokenData extends VerificationTokenData {}

export interface PasswordResetTokenData {
  id: string;
  email: string;
  token: string;
  expires: Date;
  createdAt: Date;
}
