import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ACTION_STYLE: Record<string, string> = {
  viewed: "bg-gray-100 text-gray-700 ring-gray-500/20",
  approved: "bg-green-100 text-green-800 ring-green-600/20",
  rejected: "bg-red-100 text-red-800 ring-red-600/20",
  escalated: "bg-purple-100 text-purple-800 ring-purple-600/20",
  overridden: "bg-amber-100 text-amber-800 ring-amber-600/20",
};

export default async function AuditPage() {
  const events = await prisma.auditEvent.findMany({
    orderBy: { timestamp: "desc" },
    include: { case: { select: { id: true, customerName: true } } },
    take: 500,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Global Audit Log</h1>
        <p className="text-sm text-gray-500">
          Append-only record of every action, newest first. Read-only.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Case</th>
              <th className="px-4 py-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {events.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                  No audit events yet.
                </td>
              </tr>
            ) : (
              events.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">
                    {new Date(e.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{e.actorName}</span>{" "}
                    <span className="text-gray-500">({e.actorRole})</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset ${
                        ACTION_STYLE[e.action] ?? "bg-gray-100 text-gray-700 ring-gray-500/20"
                      }`}
                    >
                      {e.action}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/case/${e.caseId}`}
                      className="text-blue-600 hover:underline"
                    >
                      {e.case.customerName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{e.reason ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
