import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { NewsGrid } from "@/components/NewsCard";
import { getArticlesByLocation } from "@/lib/data";

export const revalidate = 60;

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { location, articles } = await getArticlesByLocation(slug);
  if (!location) notFound();
  return (
    <PublicShell>
      <div className="wrap listing">
        <h1>{location.name} की खबरें</h1>
        {articles.length ? <NewsGrid articles={articles}/> : <div className="empty">इस स्थान की अभी कोई खबर नहीं है।</div>}
      </div>
    </PublicShell>
  );
}
