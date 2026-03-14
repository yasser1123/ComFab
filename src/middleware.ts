import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

export default function middleware(request: NextRequest) {
  // Protect admin routes
  // TODO: Add proper auth check in Phase 1
  if (request.nextUrl.pathname.startsWith("/admin")) {
    // For now, allow access — will be protected via NextAuth in Phase 1
  }

  return NextResponse.next();
}

export const config = {
  // Match all paths except static files and API routes
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
