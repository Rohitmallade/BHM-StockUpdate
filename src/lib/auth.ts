import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Role } from "@/generated/prisma/client";

const COOKIE_NAME = "bakery-session";
const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET || "bakery-stock-hub-dev-secret-change-in-production"
);

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  storeId: string | null;
  storeName: string | null;
};

type SessionPayload = SessionUser;

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.role !== Role.ADMIN) throw new Error("FORBIDDEN");
  return session;
}

export async function requireStore() {
  const session = await requireSession();
  if (session.role !== Role.STORE || !session.storeId) throw new Error("FORBIDDEN");
  return session;
}
