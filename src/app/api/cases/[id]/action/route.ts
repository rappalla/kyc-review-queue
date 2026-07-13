import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/session";
import {
  authorizeDecision,
  DECISIONS,
  type CaseStatus,
  type Decision,
  type Role,
} from "@/lib/kyc";

// Approve / Reject / Escalate (and admin override of escalated cases).
export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const user = await getActiveUser();
  if (!user) {
    return NextResponse.json({ error: "No active user." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const decision = body?.decision as Decision | undefined;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (!decision || !DECISIONS.includes(decision)) {
    return NextResponse.json(
      { error: `decision must be one of: ${DECISIONS.join(", ")}.` },
      { status: 400 },
    );
  }

  const kycCase = await prisma.case.findUnique({ where: { id: params.id } });
  if (!kycCase) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  const authz = authorizeDecision(
    user.role as Role,
    kycCase.status as CaseStatus,
    decision,
  );
  if (!authz.ok) {
    return NextResponse.json({ error: authz.message }, { status: authz.httpStatus });
  }

  if (authz.reasonRequired && !reason) {
    return NextResponse.json(
      { error: `A reason is required to ${decision} this case.` },
      { status: 400 },
    );
  }

  // Append-only audit + case status update in one transaction.
  const [, updated] = await prisma.$transaction([
    prisma.auditEvent.create({
      data: {
        caseId: kycCase.id,
        actorName: user.name,
        actorRole: user.role,
        action: authz.auditAction,
        reason: reason || null,
      },
    }),
    prisma.case.update({
      where: { id: kycCase.id },
      data: {
        status: authz.newStatus,
        decisionReason: reason || kycCase.decisionReason,
      },
    }),
  ]);

  return NextResponse.json({ case: updated });
}
