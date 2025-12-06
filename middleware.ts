import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public routes (no protection)
  const publicSponsorRoutes = [
    "/sponsor/login",
    "/sponsor/forgot-password",
    "/sponsor/reset-password",
  ];

  const publicExhibitorRoutes = [
    "/exhibitor/login",
    "/exhibitor/forgot-password",
    "/exhibitor/reset-password",
  ];

  // If it's a public route → ALLOW
  if (
    publicSponsorRoutes.includes(pathname) ||
    publicExhibitorRoutes.includes(pathname)
  ) {
    return NextResponse.next();
  }

  const isSponsorRoute = pathname.startsWith("/sponsor");
  const isExhibitorRoute = pathname.startsWith("/exhibitor");

  if (!isSponsorRoute && !isExhibitorRoute) {
    return NextResponse.next();
  }

  const token = req.cookies.get("accessToken")?.value;

  if (!token) {
    const redirectUrl = isSponsorRoute
      ? "/sponsor/login"
      : "/exhibitor/login";

    return NextResponse.redirect(new URL(redirectUrl, req.url));
  }

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_ACCESS_SECRET!);
    const role = decoded.role;

    if (isSponsorRoute && role !== "sponsor") {
      return NextResponse.redirect(new URL("/exhibitor/dashboard", req.url));
    }

    if (isExhibitorRoute && role !== "exhibitor") {
      return NextResponse.redirect(new URL("/sponsor/dashboard", req.url));
    }

    return NextResponse.next();
  } catch (error) {
    const redirectUrl = isSponsorRoute
      ? "/sponsor/login"
      : "/exhibitor/login";

    return NextResponse.redirect(new URL(redirectUrl, req.url));
  }
}

export const config = {
  matcher: ["/sponsor/:path*", "/exhibitor/:path*"],
};
