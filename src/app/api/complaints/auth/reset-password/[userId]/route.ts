import { sendPasswordResetEmail } from "@/helpers/EmailSend";
import { forbidden, getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import { AuthError, resetUserPassword } from "@/services/auth.service";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return unauthorized();
    if (authUser.role !== "admin") return forbidden();

    const { userId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid user id." },
        { status: 400 }
      );
    }

    if (authUser.id === userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Use the change password page to update your own password."
        },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const { user, temporaryPassword } = await resetUserPassword(userId);

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        temporaryPassword
      });

      return NextResponse.json(
        {
          success: true,
          message: `A temporary password has been emailed to ${user.email}.`
        },
        { status: 200 }
      );
    } catch {
      return NextResponse.json(
        {
          success: true,
          message:
            "Password reset, but the email could not be sent. Share the temporary password securely.",
          temporaryPassword
        },
        { status: 200 }
      );
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to reset the password right now." },
      { status: 500 }
    );
  }
}
