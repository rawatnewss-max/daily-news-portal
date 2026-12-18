"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

// Only the public counter starts at this value. /api/visit keeps the recorded total.
const COUNTER_START = 60_000;

export function VisitorCounter() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/visit", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Number.isSafeInteger(data.total) && data.total >= 0) {
          setTotal(data.total);
        }
      })
      .catch(() => {});
  }, []);

  if (total === null) return null;

  const displayTotal = COUNTER_START + total;

  return (
    <div
      className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums"
      title={`वेबसाइट पर दर्ज विज़िटर ${total.toLocaleString("en-IN")}`}
    >
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-200">
        <Eye size={16} className="text-red-300" aria-hidden="true" />
        विज़िटर काउंटर
        <strong className="font-extrabold text-red-300">
          {displayTotal.toLocaleString("en-IN")}+
        </strong>
      </span>
      <span className="whitespace-nowrap text-xs text-slate-300">
        ({COUNTER_START.toLocaleString("en-IN")} से शुरू)
      </span>
    </div>
  );
}
