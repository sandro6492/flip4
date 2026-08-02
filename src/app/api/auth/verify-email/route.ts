import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const { token } = await req.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { success: false, error: "Verification token is required" },
        { status: 400 }
      );
    }

    const verificationToken = await db.emailVerificationToken.findByToken(token);

    if (!verificationToken) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired verification token" },
        { status: 400 }
      );
    }

    const hasExpired = new Date(verificationToken.expires) < new Date();

    if (hasExpired) {
      await db.emailVerificationToken.delete(verificationToken.id);
      return NextResponse.json(
        { success: false, error: "Verification token has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email: verificationToken.email },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User associated with this token was not found" },
        { status: 404 }
      );
    }

    // Mark email as verified
    await db.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });

    // Delete token
    await db.emailVerificationToken.delete(verificationToken.id);

    logger.info(`Email verified for user: ${user.email}`);

    return NextResponse.json({
      success: true,
      message: "Email successfully verified! You can now log in.",
    });
  } catch (error) {
    logger.error("Verify Email API error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while verifying email" },
      { status: 500 }
    );
  }
}
