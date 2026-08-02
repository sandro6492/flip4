import nodemailer from "nodemailer";
import { logger } from "./logger";

const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      }
    : undefined,
});

export async function sendVerificationEmail(email: string, token: string) {
  const confirmLink = `${appUrl}/verify-email?token=${token}`;

  logger.info(`[EMAIL SERVICE] Sending Email Verification link to ${email}: ${confirmLink}`);

  if (process.env.SMTP_USER) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"Flip4 Platform" <noreply@flip4.app>',
        to: email,
        subject: "Verify your Flip4 Account",
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #0d0e12; color: #f3f4f6; padding: 40px; border-radius: 8px;">
            <h2 style="color: #6366f1;">Welcome to Flip4!</h2>
            <p style="font-size: 16px; color: #d1d5db;">Please confirm your email address by clicking the button below:</p>
            <div style="margin: 30px 0;">
              <a href="${confirmLink}" style="background-color: #6366f1; color: white; padding: 12px 24px; font-weight: bold; text-decoration: none; border-radius: 6px; display: inline-block;">Verify Email Address</a>
            </div>
            <p style="font-size: 14px; color: #9ca3af;">Or copy and paste this link in your browser:</p>
            <p style="font-size: 14px; color: #818cf8; word-break: break-all;">${confirmLink}</p>
            <p style="font-size: 12px; color: #6b7280; margin-top: 30px;">If you didn't create an account, you can safely ignore this email.</p>
          </div>
        `,
      });
      logger.info(`[EMAIL SERVICE] Email verification successfully delivered to ${email}`);
    } catch (err) {
      logger.error(`[EMAIL SERVICE] Failed to send email via SMTP to ${email}`, err);
    }
  }
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetLink = `${appUrl}/reset-password?token=${token}`;

  logger.info(`[EMAIL SERVICE] Sending Password Reset link to ${email}: ${resetLink}`);

  if (process.env.SMTP_USER) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"Flip4 Platform" <noreply@flip4.app>',
        to: email,
        subject: "Reset your Flip4 Password",
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #0d0e12; color: #f3f4f6; padding: 40px; border-radius: 8px;">
            <h2 style="color: #6366f1;">Reset Your Password</h2>
            <p style="font-size: 16px; color: #d1d5db;">We received a request to reset your Flip4 account password.</p>
            <div style="margin: 30px 0;">
              <a href="${resetLink}" style="background-color: #6366f1; color: white; padding: 12px 24px; font-weight: bold; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
            </div>
            <p style="font-size: 14px; color: #9ca3af;">Or copy and paste this link in your browser:</p>
            <p style="font-size: 14px; color: #818cf8; word-break: break-all;">${resetLink}</p>
            <p style="font-size: 12px; color: #6b7280; margin-top: 30px;">If you didn't request a password reset, please ignore this email.</p>
          </div>
        `,
      });
      logger.info(`[EMAIL SERVICE] Password reset email successfully delivered to ${email}`);
    } catch (err) {
      logger.error(`[EMAIL SERVICE] Failed to send password reset email to ${email}`, err);
    }
  }
}
