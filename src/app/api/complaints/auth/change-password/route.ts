import { generateTokens } from "@/helpers/generateTokens";
import { getAuthUser, unauthorized } from "@/lib/auth";
import { setAuthCookies } from "@/lib/authCookies";
import ConnectDbAsync from "@/lib/DbConnection";
import { changePasswordSchema, firstValidationError } from "@/lib/validation";
import User from "@/models/user.model";
import { AuthError, changeUserPassword } from "@/services/auth.service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request, { allowPendingPassword: true });
    if (!authUser) return unauthorized();

    const parsed = changePasswordSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: firstValidationError(parsed.error) },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    await changeUserPassword(
      authUser.id,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );

    const { accessToken, refreshToken } = await generateTokens(authUser.id);

    const loggedInUser = await User.findById(authUser.id)
      .select("name email phone role isActive mustChangePassword")
      .lean();

    const response = NextResponse.json(
      {
        success: true,
        message: "Password updated successfully.",
        loggedInUser
      },
      { status: 200 }
    );

    setAuthCookies(response, accessToken, refreshToken);

    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update the password right now." },
      { status: 500 }
    );
  }
}
