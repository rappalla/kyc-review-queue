export type CaseStatus = "pending" | "approved" | "rejected" | "escalated";
export type Role = "reviewer" | "admin";
export type Decision = "approve" | "reject" | "escalate";
export type AuditAction =
  | "viewed"
  | "approved"
  | "rejected"
  | "escalated"
  | "overridden";

export const DECISIONS: Decision[] = ["approve", "reject", "escalate"];

export type AuthzResult =
  | {
      ok: true;
      newStatus: CaseStatus;
      auditAction: AuditAction;
      reasonRequired: boolean;
    }
  | { ok: false; httpStatus: 400 | 403; message: string };

/**
 * Single source of truth for who may do what, and what it means.
 *
 *  - reviewer: may act on PENDING cases only.
 *  - admin:    may act on PENDING cases, and may also decide ESCALATED cases
 *              (recorded as "overridden").
 *  - Already-decided cases (approved/rejected) are terminal — no actions.
 */
export function authorizeDecision(
  role: Role,
  currentStatus: CaseStatus,
  decision: Decision,
): AuthzResult {
  if (currentStatus === "approved" || currentStatus === "rejected") {
    return {
      ok: false,
      httpStatus: 403,
      message: `Case is already ${currentStatus}; no further actions are allowed.`,
    };
  }

  if (currentStatus === "pending") {
    switch (decision) {
      case "approve":
        return { ok: true, newStatus: "approved", auditAction: "approved", reasonRequired: false };
      case "reject":
        return { ok: true, newStatus: "rejected", auditAction: "rejected", reasonRequired: true };
      case "escalate":
        return { ok: true, newStatus: "escalated", auditAction: "escalated", reasonRequired: true };
    }
  }

  // currentStatus === "escalated" — admin only, and only a final decision.
  if (role !== "admin") {
    return {
      ok: false,
      httpStatus: 403,
      message: "Only an admin can decide an escalated case.",
    };
  }

  switch (decision) {
    case "approve":
      return { ok: true, newStatus: "approved", auditAction: "overridden", reasonRequired: true };
    case "reject":
      return { ok: true, newStatus: "rejected", auditAction: "overridden", reasonRequired: true };
    case "escalate":
      return {
        ok: false,
        httpStatus: 400,
        message: "Case is already escalated.",
      };
  }
}

export function riskColor(score: number): {
  label: "Low" | "Medium" | "High";
  className: string;
} {
  if (score >= 70) return { label: "High", className: "bg-red-100 text-red-800 ring-red-600/20" };
  if (score >= 40) return { label: "Medium", className: "bg-amber-100 text-amber-800 ring-amber-600/20" };
  return { label: "Low", className: "bg-green-100 text-green-800 ring-green-600/20" };
}

export function statusBadgeClass(status: CaseStatus): string {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-800 ring-green-600/20";
    case "rejected":
      return "bg-red-100 text-red-800 ring-red-600/20";
    case "escalated":
      return "bg-purple-100 text-purple-800 ring-purple-600/20";
    default:
      return "bg-gray-100 text-gray-700 ring-gray-500/20";
  }
}

export function formatAge(createdAt: Date | string): string {
  const created = new Date(createdAt).getTime();
  const diffMs = Date.now() - created;
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}
