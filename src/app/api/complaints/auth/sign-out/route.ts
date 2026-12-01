import { getAuthUser } from "@/lib/auth";
import { clearAuthCookies } from "@/lib/authCookies";
import ConnectDbAsync from "@/lib/DbConnection";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request, { allowPendingPassword: true });

    if (user) {
      await ConnectDbAsync();
      await User.findByIdAndUpdate(user.id, { $unset: { refreshToken: "" } });
    }

    const response = NextResponse.json({
      success: true,
      message: "Signed out successfully."
    });

    clearAuthCookies(response);

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to sign out right now." },
      { status: 500 }
    );
  }
}
