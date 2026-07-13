"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SessionUser } from "@/lib/session";

export default function UserSwitcher({
  users,
  activeUserId,
}: {
  users: SessionUser[];
  activeUserId: string | null;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onChange(userId: string) {
    setPending(true);
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setPending(false);
    router.refresh();
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-gray-300">Acting as</span>
      <select
        className="rounded-md border border-gray-600 bg-gray-800 px-2 py-1 text-white disabled:opacity-50"
        value={activeUserId ?? ""}
        disabled={pending}
        onChange={(e) => onChange(e.target.value)}
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.role})
          </option>
        ))}
      </select>
    </label>
  );
}
