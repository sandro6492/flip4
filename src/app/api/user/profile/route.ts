import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateProfileSchema } from "@/lib/validations/auth";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const { password, ...profile } = user;

    return NextResponse.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    logger.error("Get Profile API error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while fetching user profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = updateProfileSchema.safeParse(body);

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

    const { name, bio } = result.data;

    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        name,
        bio: bio ?? null,
      },
    });

    const { password, ...profile } = updatedUser;

    logger.info(`Profile updated for user: ${session.user.email}`);

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully!",
      data: profile,
    });
  } catch (error) {
    logger.error("Update Profile API error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while updating profile" },
      { status: 500 }
    );
  }
}
