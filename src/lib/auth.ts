import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

export type AuthUser = {
  id: string;
  role: string;
  mustChangePassword: boolean;
};

type AuthUserOptions = {
  allowPendingPassword?: boolean;
};

export async function getAuthUser(
  request: NextRequest,
  options: AuthUserOptions = {}
): Promise<AuthUser | null> {
  const token = request.cookies.get("accessToken")?.value;
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!token || !secret) return null;

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));

    if (!payload.id || typeof payload.role !== "string") {
      return null;
    }

    const mustChangePassword = payload.mustChangePassword === true;

    if (mustChangePassword && !options.allowPendingPassword) {
      return null;
    }

    return {
      id: String(payload.id),
      role: payload.role,
      mustChangePassword
    };
  } catch {
    return null;
  }
}

export function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Please sign in to continue." },
    { status: 401 }
  );
}

export function forbidden() {
  return NextResponse.json(
    { success: false, message: "You are not allowed to perform this action." },
    { status: 403 }
  );
}
