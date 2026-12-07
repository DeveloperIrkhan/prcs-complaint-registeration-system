import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { SessionUser } from "@/lib/types";

export type AuthUser = {
  id: string;
  role: string;
  mustChangePassword: boolean;
  /** Cached display fields from the access token, when available. */
  name?: string;
  email?: string;
  designation?: string;
  department?: string;
};

type AuthUserOptions = {
  allowPendingPassword?: boolean;
};

async function verifyAccessToken(
  token: string | undefined,
  options: AuthUserOptions = {}
): Promise<AuthUser | null> {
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
      mustChangePassword,
      name: typeof payload.name === "string" ? payload.name : undefined,
      email: typeof payload.email === "string" ? payload.email : undefined,
      designation:
        typeof payload.designation === "string" ? payload.designation : undefined,
      department:
        typeof payload.department === "string" ? payload.department : undefined
    };
  } catch {
    return null;
  }
}

/**
 * Build a serializable session user from the token claims. Falls back to blank
 * display fields for tokens issued before those claims were added.
 */
export function toSessionUser(session: AuthUser): SessionUser {
  return {
    _id: session.id,
    name: session.name ?? "",
    email: session.email ?? "",
    designation: session.designation,
    department: session.department,
    role: session.role,
    isActive: true,
    mustChangePassword: session.mustChangePassword
  };
}

/**
 * Read the signed-in user from the incoming request. Use this in route handlers.
 */
export async function getAuthUser(
  request: NextRequest,
  options: AuthUserOptions = {}
): Promise<AuthUser | null> {
  return verifyAccessToken(request.cookies.get("accessToken")?.value, options);
}

/**
 * Read the signed-in user from the request cookies. Use this in Server
 * Components and Server Actions.
 */
export async function getSessionUser(
  options: AuthUserOptions = {}
): Promise<AuthUser | null> {
  const cookieStore = await cookies();

  return verifyAccessToken(cookieStore.get("accessToken")?.value, options);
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
