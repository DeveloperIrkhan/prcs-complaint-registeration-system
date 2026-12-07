import { generateTokens } from "@/helpers/generateTokens";
import { setAuthCookies } from "@/lib/authCookies";
import ConnectDbAsync from "@/lib/DbConnection";
import { firstValidationError, signInSchema } from "@/lib/validation";
import User from "@/models/user.model";
import { authenticateUser, AuthError } from "@/services/auth.service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const parsed = signInSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: firstValidationError(parsed.error) },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    const { accessToken, refreshToken } = await generateTokens(user._id.toString());

    const loggedInUser = await User.findById(user._id)
      .select(
        "name email phone designation department role isActive mustChangePassword"
      )
      .lean();

    const response = NextResponse.json(
      {
        success: true,
        message: user.mustChangePassword
          ? "Signed in. Please set a new password to continue."
          : "Signed in successfully.",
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
      { success: false, message: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
