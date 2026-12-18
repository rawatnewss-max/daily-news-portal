import { PublicShell } from "@/components/PublicShell";
import { NewsGrid } from "@/components/NewsCard";
import { getLatest } from "@/lib/data";

export const metadata = { title: "ताज़ा खबरें" };
export const dynamic = "force-dynamic";

export default async function LatestPage() {
  const articles = await getLatest();
  return (
    <PublicShell>
      <div className="wrap listing">
        <h1>ताज़ा खबरें</h1>
        {articles.length ? <NewsGrid articles={articles}/> : <p className="empty">फिलहाल कोई खबर उपलब्ध नहीं है।</p>}
      </div>
    </PublicShell>
  );
}
