"use client";

import { useEffect, useState } from "react";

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
    <output
      className="w-fit text-sm font-extrabold text-red-300 tabular-nums"
      aria-label="विज़िटर काउंटर"
      title={`वेबसाइट पर दर्ज विज़िटर ${total.toLocaleString("en-IN")}`}
    >
      {displayTotal.toLocaleString("en-IN")}+
    </output>
  );
}
