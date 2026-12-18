import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Both the home page and the public polling route use the same anonymous reads.
// Never pass session cookies to this shared response or increment the counter here.
export async function getHomeStatus() {
  try {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    );
    const signal = AbortSignal.timeout(5000);
    const [news, ticker, visits] = await Promise.all([
      db.from("articles").select("id,updated_at,published_at", { count: "exact" })
        .eq("status", "published")
        .order("updated_at", { ascending: false, nullsFirst: false })
        .order("id").limit(1).abortSignal(signal),
      db.from("breaking_ticker").select("id,text,sort_order")
        .eq("is_active", true).order("sort_order")
        .order("created_at", { ascending: false }).order("id").limit(20).abortSignal(signal),
      db.from("site_stats").select("total_visitors").eq("id", 1).abortSignal(signal).single(),
    ]);
    if (news.error || ticker.error) return null;

    // Refresh relative timestamps each minute, independently of visitor traffic.
    const version = createHash("sha256")
      .update(JSON.stringify([news.count, news.data, ticker.data, Math.floor(Date.now() / 60_000)]))
      .digest("base64url");
    const total = visits.data?.total_visitors;
    return { version, total: Number.isSafeInteger(total) && total >= 0 ? total as number : null };
  } catch {
    return null;
  }
}
