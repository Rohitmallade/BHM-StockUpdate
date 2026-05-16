import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "bakery-session";
const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET || "bakery-stock-hub-dev-secret-change-in-production"
);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  const isPublic = pathname === "/login";

  if (pathname.startsWith("/api/auth/login")) {
    return NextResponse.next();
  }

  let session: { role?: string } | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      session = payload as { role?: string };
    } catch {
      session = null;
    }
  }

  if (!session && !isPublic && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (session && pathname === "/login") {
    const dest = session.role === "ADMIN" ? "/admin" : "/store";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (session?.role === "STORE" && pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/store", request.url));
  }

  if (session?.role === "ADMIN" && pathname.startsWith("/store")) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.png).*)"],
};
