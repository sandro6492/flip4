import crypto from "crypto";
import { db } from "./db";
import { EmailVerificationTokenData, PasswordResetTokenData } from "@/types";

export async function generateEmailVerificationToken(email: string): Promise<EmailVerificationTokenData> {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  const id = `evt_${crypto.randomUUID()}`;

  const existingToken = await db.emailVerificationToken.create({
    id,
    email,
    token,
    expires,
  });

  return existingToken;
}

export async function generatePasswordResetToken(email: string): Promise<PasswordResetTokenData> {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  const id = `prt_${crypto.randomUUID()}`;

  const existingToken = await db.passwordResetToken.create({
    id,
    email,
    token,
    expires,
  });

  return existingToken;
}
