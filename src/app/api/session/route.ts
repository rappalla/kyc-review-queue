import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ACTIVE_USER_COOKIE } from "@/lib/session";

// Switch the active (mock) user. No real auth — just sets a cookie.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const userId = body?.userId;

  if (typeof userId !== "string" || !userId) {
    return NextResponse.json({ error: "userId is required." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ error: "Unknown user." }, { status: 404 });
  }

  const res = NextResponse.json({ id: user.id, name: user.name, role: user.role });
  res.cookies.set(ACTIVE_USER_COOKIE, user.id, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
