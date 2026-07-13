"use client";

import { useEffect, useRef } from "react";

// Records a "viewed" AuditEvent once when the case detail page mounts.
export default function ViewLogger({ caseId }: { caseId: string }) {
  const logged = useRef(false);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    fetch(`/api/cases/${caseId}/view`, { method: "POST" });
  }, [caseId]);

  return null;
}
