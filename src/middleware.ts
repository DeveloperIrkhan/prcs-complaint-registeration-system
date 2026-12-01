import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const adminProtectedRoutes = ["/dashboard"];
const techProtectedRoutes = ["/user-dashboard"];

const publicRoutes = [
  "/",
  "/about",
  "/contact",
  "/register-complaint",
  "/complaint-tracking"
];
const publicRoutePrefixes = ["/complaint-tracking"];
const secret = process.env.ACCESS_TOKEN_SECRET;

if (!secret) {
  throw new Error("ACCESS_TOKEN_SECRET is not defined in environment variables.");
}

const JWT_ACCESSTOKEN_SECRET = new TextEncoder().encode(secret);

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const accessToken = request.cookies.get("accessToken")?.value;

  if (
    publicRoutes.includes(path) ||
    publicRoutePrefixes.some((prefix) => path.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  if (path.startsWith("/auth") && !accessToken) {
    return NextResponse.next();
  }

  try {
    if (!accessToken) {
      throw new Error("Missing access token");
    }

    const { payload } = await jwtVerify(accessToken, JWT_ACCESSTOKEN_SECRET);

    if (!payload || typeof payload.role !== "string") {
      throw new Error("Invalid token payload");
    }

    const userRole = payload.role;
    const mustChangePassword = payload.mustChangePassword === true;

    if (mustChangePassword && path !== "/change-password") {
      return NextResponse.redirect(new URL("/change-password", request.url));
    }

    if (path === "/change-password") {
      return NextResponse.next();
    }

    if (
      adminProtectedRoutes.some((route) => path.startsWith(route)) &&
      userRole !== "admin"
    ) {
      return NextResponse.redirect(new URL("/user-dashboard", request.url));
    }

    if (
      techProtectedRoutes.some((route) => path.startsWith(route)) &&
      userRole !== "technician"
    ) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (path === "/auth") {
      if (userRole === "admin") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      if (userRole === "technician") {
        return NextResponse.redirect(new URL("/user-dashboard", request.url));
      }
    }

    return NextResponse.next();
  } catch {
    if (path.startsWith("/auth")) {
      return NextResponse.next();
    }

    const redirectUrl = new URL("/auth", request.url);
    redirectUrl.searchParams.set("redirect_url", path);
    return NextResponse.redirect(redirectUrl);
  }
}

export const config = {
  matcher: ["/((?!_next|.*\\..*|api).*)"]
};
