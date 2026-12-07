import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { homeRouteForRole } from "@/lib/roleRoutes";

const adminProtectedRoutes = ["/dashboard"];
const technicianProtectedRoutes = ["/user-dashboard"];

const publicRoutes = ["/", "/about", "/contact", "/complaint-tracking"];
const publicRoutePrefixes = ["/complaint-tracking"];
const secret = process.env.ACCESS_TOKEN_SECRET;

if (!secret) {
  throw new Error("ACCESS_TOKEN_SECRET is not defined in environment variables.");
}

const JWT_ACCESSTOKEN_SECRET = new TextEncoder().encode(secret);

type TokenPayload = {
  role: string;
  mustChangePassword: boolean;
};

async function readToken(accessToken?: string): Promise<TokenPayload | null> {
  if (!accessToken) return null;

  try {
    const { payload } = await jwtVerify(accessToken, JWT_ACCESSTOKEN_SECRET);

    if (!payload || typeof payload.role !== "string") return null;

    return {
      role: payload.role,
      mustChangePassword: payload.mustChangePassword === true
    };
  } catch {
    return null;
  }
}

function signInUrl(request: NextRequest, path: string, search: string) {
  const redirectUrl = new URL("/auth", request.url);
  redirectUrl.searchParams.set("redirect_url", `${path}${search}`);
  return redirectUrl;
}

function withRedirect(url: URL, path: string, search: string) {
  url.searchParams.set("redirect_url", `${path}${search}`);
  return url;
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const search = request.nextUrl.search;

  if (
    publicRoutes.includes(path) ||
    publicRoutePrefixes.some((prefix) => path.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;
  const token = await readToken(accessToken);

  if (!token) {
    if (path.startsWith("/auth")) {
      return NextResponse.next();
    }

    return NextResponse.redirect(signInUrl(request, path, search));
  }

  // A temporary password must be replaced before any other page opens.
  if (token.mustChangePassword && path !== "/change-password") {
    return NextResponse.redirect(
      withRedirect(new URL("/change-password", request.url), path, search)
    );
  }

  if (path === "/change-password") {
    return NextResponse.next();
  }

  // Signed-in users should not sit on the sign-in page.
  if (path === "/auth") {
    return NextResponse.redirect(
      new URL(homeRouteForRole(token.role), request.url)
    );
  }

  if (
    adminProtectedRoutes.some((route) => path.startsWith(route)) &&
    token.role !== "admin"
  ) {
    return NextResponse.redirect(
      new URL(homeRouteForRole(token.role), request.url)
    );
  }

  if (
    technicianProtectedRoutes.some((route) => path.startsWith(route)) &&
    token.role !== "technician"
  ) {
    return NextResponse.redirect(
      new URL(homeRouteForRole(token.role), request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|.*\\..*|api).*)"]
};
