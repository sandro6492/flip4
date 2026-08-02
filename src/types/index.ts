export type Role = "USER" | "ADMIN";

export type UserStatus = "OFFLINE" | "ONLINE" | "IN_GAME";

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

export interface UserProfile extends Omit<User, "password"> {}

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
