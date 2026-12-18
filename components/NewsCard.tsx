import Link from "next/link";
import { Clock3 } from "lucide-react";
import type { Story } from "@/lib/data";
import { cardTime, formatHindiDate } from "@/lib/utils";
import { illustrationFor } from "@/lib/editorial";
import { StoryImage } from "./StoryImage";
import { QuickShare } from "./QuickShare";

export function StoryMeta({ article }: { article: Story }) {
  const date = article.published_at ?? article.created_at;
  const place = article.locations?.name || (article.categories?.slug === "world" ? "दुनिया" : article.categories?.name);
  return (
    <span className="story-meta">
      {place && <b>{place}</b>}
      <time dateTime={date} title={formatHindiDate(date)}><Clock3 size={13} aria-hidden="true"/>{cardTime(date)}</time>
    </span>
  );
}

export function NewsCard({ article }: { article: Story }) {
  const substitute = illustrationFor(article);
  return (
    <article className="news-row">
      <Link className="news-row-link" href={"/news/" + article.slug}>
        {(article.image_url || substitute) && (
          <span className="thumb">
            <StoryImage src={article.image_url} substitute={substitute} world={article.categories?.slug === "world"}
              sizes="(max-width: 640px) 110px, (max-width: 1024px) 135px, 170px" />
          </span>
        )}
        <div className="news-row-text">
          <h3>{article.title}</h3>
          <StoryMeta article={article} />
        </div>
      </Link>
      <QuickShare slug={article.slug} title={article.title}/>
    </article>
  );
}

export function NewsGrid({ articles }: { articles: Story[] }) {
  return <div className="news-grid">{articles.map(article => <NewsCard key={article.id} article={article}/>)}</div>;
}
