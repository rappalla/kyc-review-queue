import Link from "next/link";
import { prisma } from "@/lib/prisma";
import QueueTable, { type CaseRow } from "@/components/QueueTable";
import type { CaseStatus } from "@/lib/kyc";

export const dynamic = "force-dynamic";

const FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Escalated", value: "escalated" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export default async function QueuePage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = searchParams.status ?? "all";
  const where =
    status !== "all" ? { status } : {};

  const cases = await prisma.case.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const rows: CaseRow[] = cases.map((c) => ({
    id: c.id,
    customerName: c.customerName,
    country: c.country,
    documentType: c.documentType,
    riskScore: c.riskScore,
    status: c.status as CaseStatus,
    createdAt: c.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Case Queue</h1>
        <p className="text-sm text-gray-500">
          Click a row to review a case. Actions are taken on the detail page.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = status === f.value;
          return (
            <Link
              key={f.value}
              href={f.value === "all" ? "/queue" : `/queue?status=${f.value}`}
              className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${
                active
                  ? "bg-gray-900 text-white ring-gray-900"
                  : "bg-white text-gray-700 ring-gray-300 hover:bg-gray-50"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      <QueueTable rows={rows} />
    </div>
  );
}
