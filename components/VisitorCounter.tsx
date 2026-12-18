"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Only the public counter starts at this value. /api/visit keeps the recorded total.
const COUNTER_START = 60_000;

export const LiveVisitorTotal = createContext<number | null>(null);

export function VisitorCounter() {
  const liveTotal = useContext(LiveVisitorTotal);
  const [initialTotal, setTotal] = useState<number | null>(null);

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

  // A cached poll can briefly predate this browser's first registered visit.
  if (initialTotal === null && liveTotal === null) return null;
  const total = Math.max(initialTotal ?? 0, liveTotal ?? 0);

  const displayTotal = COUNTER_START + total;

  return (
    <output
      className="w-fit text-sm font-extrabold text-red-300 tabular-nums"
      aria-label="विज़िटर काउंटर"
      title={`वेबसाइट पर दर्ज विज़िटर ${total.toLocaleString("en-IN")}`}
    >
      {displayTotal.toLocaleString("en-IN")}+
    </output>
  );
}
