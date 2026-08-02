import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = resetPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { token, password } = result.data;

    const resetToken = await db.passwordResetToken.findByToken(token);

    if (!resetToken) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired password reset token" },
        { status: 400 }
      );
    }

    const hasExpired = new Date(resetToken.expires) < new Date();

    if (hasExpired) {
      await db.passwordResetToken.delete(resetToken.id);
      return NextResponse.json(
        { success: false, error: "Password reset token has expired. Please request a new link." },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email: resetToken.email },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User associated with this token was not found" },
        { status: 404 }
      );
    }

    // Hash new password & update user
    const hashedPassword = await bcrypt.hash(password, 12);
    await db.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    // Delete token
    await db.passwordResetToken.delete(resetToken.id);

    logger.info(`Password successfully reset for user: ${user.email}`);

    return NextResponse.json({
      success: true,
      message: "Password reset successful! You can now log in with your new password.",
    });
  } catch (error) {
    logger.error("Reset Password API error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while resetting password" },
      { status: 500 }
    );
  }
}
