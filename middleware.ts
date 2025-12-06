import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isSponsorRoute = pathname.startsWith("/sponsor");
  const isExhibitorRoute = pathname.startsWith("/exhibitor");

  // Cookie-based auth
  const token = req.cookies.get("accessToken")?.value;

  // If no token → redirect to correct login page
  if (!token) {
    const redirectUrl = isSponsorRoute
      ? "/sponsor/login"
      : "/exhibitor/login";

    return NextResponse.redirect(new URL(redirectUrl, req.url));
  }

  try {
    // Decode JWT
    const decoded: any = jwt.verify(token, process.env.JWT_ACCESS_SECRET!);
    const role = decoded.role;

    // Sponsor pages but role is exhibitor → block
    if (isSponsorRoute && role !== "sponsor") {
      return NextResponse.redirect(new URL("/exhibitor/dashboard", req.url));
    }

    // Exhibitor pages but role is sponsor → block
    if (isExhibitorRoute && role !== "exhibitor") {
      return NextResponse.redirect(new URL("/sponsor/dashboard", req.url));
    }

    // Authorized → allow request
    return NextResponse.next();

  } catch (error) {
    // Token invalid or expired → force login
    const redirectUrl = isSponsorRoute
      ? "/sponsor/login"
      : "/exhibitor/login";

    return NextResponse.redirect(new URL(redirectUrl, req.url));
  }
}

// ⛔ DO NOT RUN MIDDLEWARE ON LOGIN/FORGOT/RESET ROUTES
// ✔ Only run on protected pages
export const config = {
  matcher: [
    "/sponsor/:path((?!login|forgot-password|reset-password).*)",
    "/exhibitor/:path((?!login|forgot-password|reset-password).*)",
  ],
};
