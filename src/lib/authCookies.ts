import { NextResponse } from "next/server";

const accessTokenMaxAge = 60 * 60 * 7;
const refreshTokenMaxAge = 60 * 60 * 24 * 3;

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
