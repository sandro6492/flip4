import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateEmailVerificationToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { success: false, error: "Valid email address is required" },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Return success anyway to avoid email enumeration
      return NextResponse.json({
        success: true,
        message: "If an account exists with this email, a verification link has been sent.",
      });
    }

    if (user.emailVerified) {
      return NextResponse.json({
        success: true,
        message: "Your email address is already verified. You can log in directly.",
      });
    }

    const verificationToken = await generateEmailVerificationToken(user.email);
    await sendVerificationEmail(user.email, verificationToken.token);

    logger.info(`Resent email verification token to: ${user.email}`);

    return NextResponse.json({
      success: true,
      message: "A new verification link has been sent to your email address.",
    });
  } catch (error) {
    logger.error("Resend Verification API error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while resending verification email" },
      { status: 500 }
    );
  }
}
