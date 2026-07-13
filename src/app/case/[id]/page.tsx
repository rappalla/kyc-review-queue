import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/session";
import CaseActions from "@/components/CaseActions";
import ViewLogger from "@/components/ViewLogger";
import {
  riskColor,
  statusBadgeClass,
  formatAge,
  type CaseStatus,
  type Role,
} from "@/lib/kyc";

export const dynamic = "force-dynamic";

const ACTION_STYLE: Record<string, string> = {
  viewed: "text-gray-500",
  approved: "text-green-700",
  rejected: "text-red-700",
  escalated: "text-purple-700",
  overridden: "text-amber-700",
};

export default async function CaseDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [kycCase, user] = await Promise.all([
    prisma.case.findUnique({
      where: { id: params.id },
      include: { auditEvents: { orderBy: { timestamp: "desc" } } },
    }),
    getActiveUser(),
  ]);

  if (!kycCase) notFound();

  const risk = riskColor(kycCase.riskScore);
  const status = kycCase.status as CaseStatus;

  return (
    <div className="space-y-8">
      <ViewLogger caseId={kycCase.id} />

      <div>
        <Link href="/queue" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to queue
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{kycCase.customerName}</h1>
            <p className="text-sm text-gray-500">
              Opened {formatAge(kycCase.createdAt)} ago
            </p>
          </div>
          <span
            className={`inline-flex rounded-md px-2.5 py-1 text-sm font-medium capitalize ring-1 ring-inset ${statusBadgeClass(
              status,
            )}`}
          >
            {status}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-gray-500">Country</dt>
            <dd className="font-medium">{kycCase.country}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Document</dt>
            <dd className="font-medium">{kycCase.documentType}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Risk Score</dt>
            <dd>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${risk.className}`}
              >
                {kycCase.riskScore} · {risk.label}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Case ID</dt>
            <dd className="font-mono text-xs text-gray-600">{kycCase.id}</dd>
          </div>
        </dl>

        {kycCase.decisionReason && (
          <div className="mt-4 rounded-md bg-gray-50 p-3 text-sm ring-1 ring-inset ring-gray-200">
            <span className="font-medium text-gray-700">Latest reason: </span>
            {kycCase.decisionReason}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Take action</h2>
        <p className="mb-4 text-sm text-gray-500">
          Acting as{" "}
          <span className="font-medium">{user?.name}</span> ({user?.role}).
        </p>
        {user ? (
          <CaseActions
            caseId={kycCase.id}
            status={status}
            role={user.role as Role}
          />
        ) : (
          <p className="text-sm text-red-600">No active user.</p>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Audit history</h2>
        {kycCase.auditEvents.length === 0 ? (
          <p className="text-sm text-gray-500">No events yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {kycCase.auditEvents.map((e) => (
              <li key={e.id} className="flex items-start justify-between py-3 text-sm">
                <div>
                  <span className="font-medium">{e.actorName}</span>{" "}
                  <span className="text-gray-500">({e.actorRole})</span>{" "}
                  <span className={`font-medium ${ACTION_STYLE[e.action] ?? ""}`}>
                    {e.action}
                  </span>
                  {e.reason && (
                    <span className="text-gray-600"> — {e.reason}</span>
                  )}
                </div>
                <time className="whitespace-nowrap text-xs text-gray-400">
                  {new Date(e.timestamp).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
