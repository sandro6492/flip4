export type Role = "USER" | "ADMIN";

export type UserStatus = "OFFLINE" | "ONLINE" | "IN_GAME";

export type NotificationType =
  | "ACHIEVEMENT_UNLOCKED"
  | "DAILY_REWARD_AVAILABLE"
  | "LEVEL_UP"
  | "CHALLENGE_COMPLETED"
  | "SYSTEM_ANNOUNCEMENT";

export type ChallengeType = "PLAY_GAMES" | "WIN_GAMES" | "WAGER_COINS" | "CLAIM_DAILY";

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

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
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
