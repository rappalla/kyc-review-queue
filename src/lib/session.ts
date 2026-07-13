import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const ACTIVE_USER_COOKIE = "kyc_active_user";

export type SessionUser = {
  id: string;
  name: string;
  role: string;
};

/**
 * Resolve the "logged in" user. There is no real auth in this prototype —
 * the header user-switcher writes a cookie with the selected user id, and we
 * fall back to the first user if none is set.
 */
export async function getActiveUser(): Promise<SessionUser | null> {
  const cookieUserId = cookies().get(ACTIVE_USER_COOKIE)?.value;

  if (cookieUserId) {
    const user = await prisma.user.findUnique({ where: { id: cookieUserId } });
    if (user) return { id: user.id, name: user.name, role: user.role };
  }

  const fallback = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  return fallback
    ? { id: fallback.id, name: fallback.name, role: fallback.role }
    : null;
}

export async function getAllUsers(): Promise<SessionUser[]> {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  return users.map((u) => ({ id: u.id, name: u.name, role: u.role }));
}
