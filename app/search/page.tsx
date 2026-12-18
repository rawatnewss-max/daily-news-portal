import Link from "next/link";
import { Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { NewsGrid } from "@/components/NewsCard";
import { getCategories, searchArticles } from "@/lib/data";

export const metadata = { title: "खबर खोजें" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const [articles, categories] = await Promise.all([searchArticles(q), getCategories()]);
  return (
    <PublicShell>
      <div className="wrap listing">
        <h1>{q ? "“" + q + "” के लिए परिणाम" : "खबर खोजें"}</h1>
        <form className="news-search" role="search" action="/search">
          <input name="q" type="search" required maxLength={120} defaultValue={q} autoFocus={!q} aria-label="खबर, गाँव या विषय" placeholder="खबर, गाँव या विषय खोजें" />
          <button><Search size={18} aria-hidden="true"/> खोजें</button>
        </form>
        {q && !articles.length && <p className="empty">इस खोज से कोई खबर नहीं मिली। दूसरे शब्दों से खोजें।</p>}
        {articles.length > 0 ? <NewsGrid articles={articles}/> : (
          <nav className="topic-list" aria-label="विषय से पढ़ें">
            {categories.map(({slug, name}) => <Link key={slug} href={"/category/" + slug}>{name}</Link>)}
          </nav>
        )}
      </div>
    </PublicShell>
  );
}
