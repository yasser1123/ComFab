import { NextRequest, NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { returnPath } from "@/lib/return-path";

// Deliberately NOT `import { auth } from "@/lib/auth"`. That pulls the Drizzle
// adapter, the Neon client and bcryptjs into the middleware bundle, and runs a
// jwt callback that queries the database on every page navigation. Routing only
// needs the decoded token.
const { auth } = NextAuth(authConfig);

export default async function proxy(request: NextRequest) {
  const session = await auth();
  const { pathname } = request.nextUrl;

  // A blocked account is not a signed-in user for any routing decision.
  const user = session?.error === "BlockedAccount" ? undefined : session?.user;

  // Protected routes: /account/*, /checkout
  const protectedPaths = ["/account", "/checkout"];
  const isProtected = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );

  if (isProtected && !user) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Protect admin routes
  if (pathname.startsWith("/admin") && user?.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Redirect logged-in users away from auth pages, to wherever they were going.
  // The page itself does the same after signing in, and the two race: sending
  // people home from here took shoppers away from the checkout they came from.
  const authPaths = ["/auth/login", "/auth/register"];
  const isAuthPage = authPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );
  if (isAuthPage && user) {
    const destination = returnPath(request.nextUrl.searchParams.get("callbackUrl"));
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Match all paths except static files and API routes
  matcher: ["/((?!api|_next|.*\\..*).*)" ],
};
