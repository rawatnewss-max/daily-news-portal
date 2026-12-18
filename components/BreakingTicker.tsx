import { createClient } from "@/lib/supabase/server";

export async function BreakingTicker() {
  const supabase = await createClient();

  const { data: breaking } = await supabase
    .from("breaking_ticker")
    .select("id,text,is_active,sort_order,created_at")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(20);

  if (!breaking || breaking.length === 0) {
    return null;
  }

  return (
    <div className="reader-alert">
      <div className="wrap flex items-center gap-3 overflow-hidden py-2">

        <span className="shrink-0 rounded bg-red-600 px-2 py-1 text-xs font-black text-white">
          ब्रेकिंग
        </span>

        <div className="alert-window min-w-0 flex-1 overflow-x-auto" tabIndex={0}>
          <div className="breaking-ticker flex w-max gap-8 whitespace-nowrap text-sm font-semibold" style={{ animationDuration: Math.max(18, breaking.reduce((n,b) => n + b.text.length, 0) * 0.16) + "s" }}>
            {breaking.map((item) => (
              <span key={item.id}>
                {item.text}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
