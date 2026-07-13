import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import { env } from "@/lib/env";

/**
 * Edge middleware gating the privileged areas of the app. It reads the NextAuth
 * JWT (no database round-trip) and checks the `role` claim:
 *   - /admin/*  → ADMIN only
 *   - /vendor/* → VENDOR or ADMIN
 * Anyone lacking the role is bounced to /login with a callback URL so they land
 * back where they were headed after signing in.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({ req, secret: env.NEXTAUTH_SECRET });
  const role = token?.role;

  const isAdminRoute = pathname.startsWith("/admin");
  const isVendorRoute = pathname.startsWith("/vendor");

  const authorized = isAdminRoute
    ? role === "ADMIN"
    : isVendorRoute
      ? role === "VENDOR" || role === "ADMIN"
      : true;

  if (!authorized) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Only run middleware for the protected trees; everything else skips it.
export const config = {
  matcher: ["/admin/:path*", "/vendor/:path*"],
};
