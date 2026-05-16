import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { Role } from "@/generated/prisma/client";

export async function requireAdminApi() {
  const session = await getSession();
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.role !== Role.ADMIN) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}
