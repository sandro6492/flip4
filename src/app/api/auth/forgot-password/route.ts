import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { generatePasswordResetToken } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const { email } = result.data;

    const user = await db.user.findUnique({
      where: { email },
    });

    if (user) {
      const resetToken = await generatePasswordResetToken(email);
      await sendPasswordResetEmail(email, resetToken.token);
      logger.info(`Password reset token generated and sent to: ${email}`);
    } else {
      logger.info(`Password reset requested for non-existent email: ${email}`);
    }

    return NextResponse.json({
      success: true,
      message: "If an account exists with that email address, we have sent instructions to reset your password.",
    });
  } catch (error) {
    logger.error("Forgot Password API error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while processing your request" },
      { status: 500 }
    );
  }
}
