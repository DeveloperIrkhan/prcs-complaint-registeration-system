import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const accessTokenMaxAge = 60 * 60 * 7;
const refreshTokenMaxAge = 60 * 60 * 24 * 3;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  sameSite: "strict" as const
};

export function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
) {
  response.cookies.set("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "strict",
    maxAge: accessTokenMaxAge
  });

  response.cookies.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "strict",
    maxAge: refreshTokenMaxAge
  });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set("accessToken", "", { path: "/", maxAge: 0 });
  response.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
  response.cookies.set("loggedInUser", "", { path: "/", maxAge: 0 });
}

/**
 * Set the auth cookies from a Server Action. `cookies()` is writable only in
 * Server Actions and Route Handlers.
 */
export async function setSessionCookies(
  accessToken: string,
  refreshToken: string
) {
  const cookieStore = await cookies();

  cookieStore.set("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: accessTokenMaxAge
  });

  cookieStore.set("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: refreshTokenMaxAge
  });
}

export async function clearSessionCookies() {
  const cookieStore = await cookies();

  cookieStore.set("accessToken", "", { path: "/", maxAge: 0 });
  cookieStore.set("refreshToken", "", { path: "/", maxAge: 0 });
  cookieStore.set("loggedInUser", "", { path: "/", maxAge: 0 });
}
