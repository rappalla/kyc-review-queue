"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CaseStatus, Decision, Role } from "@/lib/kyc";

function allowedDecisions(role: Role, status: CaseStatus): Decision[] {
  if (status === "pending") return ["approve", "reject", "escalate"];
  if (status === "escalated" && role === "admin") return ["approve", "reject"];
  return [];
}

const LABELS: Record<Decision, string> = {
  approve: "Approve",
  reject: "Reject",
  escalate: "Escalate",
};

const STYLES: Record<Decision, string> = {
  approve: "bg-green-600 hover:bg-green-700",
  reject: "bg-red-600 hover:bg-red-700",
  escalate: "bg-purple-600 hover:bg-purple-700",
};

export default function CaseActions({
  caseId,
  status,
  role,
}: {
  caseId: string;
  status: CaseStatus;
  role: Role;
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState<Decision | null>(null);
  const [error, setError] = useState<string | null>(null);

  const decisions = allowedDecisions(role, status);
  const isOverride = status === "escalated";

  if (decisions.length === 0) {
    return (
      <div className="rounded-md bg-gray-50 p-4 text-sm text-gray-600 ring-1 ring-inset ring-gray-200">
        {status === "escalated"
          ? "This case is escalated. Only an admin can decide it."
          : `This case is ${status}. No further actions are available.`}
      </div>
    );
  }

  async function submit(decision: Decision) {
    setError(null);
    // reject/escalate always need a reason; overriding an escalated case does too.
    const reasonRequired = decision !== "approve" || isOverride;
    if (reasonRequired && !reason.trim()) {
      setError(`A reason is required to ${decision} this case.`);
      return;
    }

    setPending(decision);
    const res = await fetch(`/api/cases/${caseId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, reason: reason.trim() }),
    });
    setPending(null);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }

    setReason("");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {isOverride && (
        <p className="text-sm text-purple-700">
          Admin override: your decision resolves the escalation and is logged as
          &quot;overridden&quot;.
        </p>
      )}
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason (required to reject, escalate, or override)"
        rows={2}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
      />
      <div className="flex flex-wrap gap-2">
        {decisions.map((d) => (
          <button
            key={d}
            onClick={() => submit(d)}
            disabled={pending !== null}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${STYLES[d]}`}
          >
            {pending === d ? "Working…" : LABELS[d]}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
