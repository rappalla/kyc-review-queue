import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/session";

// Records a "viewed" AuditEvent. Called when a case detail page is opened.
export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const user = await getActiveUser();
  if (!user) {
    return NextResponse.json({ error: "No active user." }, { status: 401 });
  }

  const kycCase = await prisma.case.findUnique({ where: { id: params.id } });
  if (!kycCase) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  await prisma.auditEvent.create({
    data: {
      caseId: kycCase.id,
      actorName: user.name,
      actorRole: user.role,
      action: "viewed",
    },
  });

  return NextResponse.json({ ok: true });
}
