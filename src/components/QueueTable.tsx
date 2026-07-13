"use client";

import { useRouter } from "next/navigation";
import { riskColor, statusBadgeClass, formatAge, type CaseStatus } from "@/lib/kyc";

export type CaseRow = {
  id: string;
  customerName: string;
  country: string;
  documentType: string;
  riskScore: number;
  status: CaseStatus;
  createdAt: string;
};

export default function QueueTable({ rows }: { rows: CaseRow[] }) {
  const router = useRouter();

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
        No cases match this filter.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Country</th>
            <th className="px-4 py-3">Document</th>
            <th className="px-4 py-3">Risk</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Age</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((c) => {
            const risk = riskColor(c.riskScore);
            return (
              <tr
                key={c.id}
                onClick={() => router.push(`/case/${c.id}`)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-4 py-3 font-medium text-gray-900">{c.customerName}</td>
                <td className="px-4 py-3 text-gray-700">{c.country}</td>
                <td className="px-4 py-3 text-gray-700">{c.documentType}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${risk.className}`}
                  >
                    {c.riskScore} · {risk.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset ${statusBadgeClass(
                      c.status,
                    )}`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{formatAge(c.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
