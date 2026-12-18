import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { NewsGrid } from "@/components/NewsCard";
import { getArticlesByCategory } from "@/lib/data";

export const revalidate = 60;

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { category, articles } = await getArticlesByCategory(slug);
  if (!category) notFound();
  return (
    <PublicShell>
      <div className="wrap listing">
        <h1>{category.name}</h1>
        {articles.length ? <NewsGrid articles={articles}/> : <div className="empty">इस श्रेणी में अभी कोई खबर नहीं है।</div>}
      </div>
    </PublicShell>
  );
}
