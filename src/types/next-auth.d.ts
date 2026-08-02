import { DefaultSession } from "next-auth";
import { Role, UserStatus } from "./index";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      status: UserStatus;
      emailVerified: Date | string | null;
      wins: number;
      losses: number;
      draws: number;
      eloRating: number;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    name?: string | null;
    email: string;
    emailVerified?: Date | string | null;
    role: Role;
    status: UserStatus;
    image?: string | null;
    wins?: number;
    losses?: number;
    draws?: number;
    eloRating?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    status: UserStatus;
    emailVerified: Date | string | null;
    wins: number;
    losses: number;
    draws: number;
    eloRating: number;
  }
}
