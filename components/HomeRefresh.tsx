"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LiveVisitorTotal } from "./VisitorCounter";

const POLL_MS = 2_000;

export function HomeRefresh({ version, children }: { version: string | null; children: ReactNode }) {
  const router = useRouter();
  const [total, setTotal] = useState<number | null>(null);
  const [refreshing, startTransition] = useTransition();

  useEffect(() => {
    if (refreshing) return;
    let pending: AbortController | undefined;

    async function check() {
      if (document.hidden || !navigator.onLine) {
        pending?.abort();
        return;
      }
      if (pending) return;

      const controller = new AbortController();
      pending = controller;
      const timeout = window.setTimeout(() => controller.abort(), 8_000);
      try {
        const response = await fetch("/api/home-status", {
          credentials: "omit", signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (controller.signal.aborted || document.hidden || typeof data?.version !== "string") return;
        if (Number.isSafeInteger(data.total) && data.total >= 0) setTotal(data.total);
        if (data.version !== version) startTransition(() => router.refresh());
      } catch {
        // Keep the current stories visible until a later check succeeds.
      } finally {
        window.clearTimeout(timeout);
        pending = undefined;
      }
    }

    const timer = window.setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
      pending?.abort();
    };
  }, [version, refreshing, router]);

  return <LiveVisitorTotal.Provider value={total}>{children}</LiveVisitorTotal.Provider>;
}
