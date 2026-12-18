import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock3, ChevronRight } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { getArticle, getRelatedArticles } from "@/lib/data";
import { formatHindiDate } from "@/lib/utils";
import { ShareButtons } from "@/components/ShareButtons";
import { ArticleGallery } from "@/components/ArticleGallery";
import { NewsGrid } from "@/components/NewsCard";
import { QuickShare } from "@/components/QuickShare";
import { SectionTitle } from "@/components/SectionTitle";
import { illustrationFor, illustrations } from "@/lib/editorial";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "खबर नहीं मिली" };

  return {
    title: article.title,
    description: article.excerpt ?? article.title,
    openGraph: {
      title: article.title,
      description: article.excerpt ?? article.title,
      images: article.image_url ? [article.image_url] : [],
      type: "article",
      publishedTime: article.published_at ?? article.created_at,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const related = await getRelatedArticles(article.id, article.categories?.slug);
  const photos = [
    ...(article.image_url ? [article.image_url] : []),
    ...(Array.isArray(article.image_urls) ? article.image_urls : []),
  ];
  // Keep editorial sourcing in the database for fact-checking, but never
  // render source/date/photo-credit notes as part of the published story.
  // Existing stories use individual labelled lines; future imports can use
  // the explicit --- संपादकीय विवरण --- separator.
  const contentLines = article.content.replace(/\r\n?/g, "\n").split("\n");
  const editorialFooterPattern = /^(?:[-—–]{2,}\s*(?:संपादकीय\s*विवरण|EDITORIAL\s+METADATA|SOURCES)|(?:घटना(?:\s*[\/／-]\s*रिपोर्ट)?|रिपोर्ट(?:\s*की)?\s*तारीख|प्रकाशन\s*तारीख|(?:मूल|सहायक|समाचार|द्वितीय|अन्य)\s*स्रोत|स्रोत|पुष्टि|संदर्भ|(?:फोटो|चित्र)(?:\s*(?:साभार|क्रेडिट|विवरण))?|मूल\s*मीडिया|लाइसेंस|Photo\s*Credit|Image\s*Credit|Sources?)(?:\s*\([^)]*\))?\s*[:：])/i;
  const editorialStart = contentLines.findIndex((line) => editorialFooterPattern.test(line.trim()));
  const editorialNotes = editorialStart === -1 ? [] : contentLines.slice(editorialStart);
  const storyText = (editorialStart === -1 ? contentLines : contentLines.slice(0, editorialStart))
    .join("\n").trim();
  const photoCredit = editorialNotes
    .find((line) => /^(?:फोटो|चित्र)\s*(?:साभार|क्रेडिट)\s*[:：]/i.test(line.trim()))
    ?.trim()
    .replace(/^(?:फोटो|चित्र)\s*(?:साभार|क्रेडिट)\s*[:：]\s*/i, "") ?? null;
  const illustration = !photos.length ? illustrationFor(article) : undefined;
  const paragraphs = storyText
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <PublicShell>
      <div className="wrap article-page">
        <nav aria-label="आप यहां हैं" className="mx-auto mb-4 flex max-w-3xl items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Link href="/" className="hover:text-red-700">होम</Link>
          <ChevronRight size={13} aria-hidden="true" />
          {article.categories ? (
            <Link href={ "/category/" + article.categories.slug } className="truncate hover:text-red-700">
              {article.categories.name}
            </Link>
          ) : (
            <span>समाचार</span>
          )}
        </nav>

        <article className="story-detail">
          <header className="story-top">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              {article.categories && (
                <Link href={ "/category/" + article.categories.slug } className="rounded-md bg-red-50 px-2.5 py-1.5 text-red-800 hover:bg-red-100">
                  {article.categories.name}
                </Link>
              )}
              {article.locations && (
                <Link href={ "/location/" + article.locations.slug } className="rounded-md bg-slate-100 px-2.5 py-1.5 text-slate-600 hover:bg-slate-200">
                  {article.locations.name}
                </Link>
              )}
            </div>
            <h1 className="news-headline mt-3 text-[1.5rem] font-black leading-[1.45] tracking-tight text-slate-950 sm:text-[2.1rem] sm:leading-[1.4]">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="news-excerpt mt-3 text-[0.98rem] font-medium leading-[1.8] text-slate-600 sm:text-lg">
                {article.excerpt}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
              <span className="font-bold text-slate-700">डेली न्यूज मुहामी</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 size={14} aria-hidden="true" />
                {formatHindiDate(article.published_at ?? article.created_at)}
              </span>
              <QuickShare title={article.title} slug={article.slug}/>
            </div>
          </header>

          {illustration ? (
            <figure className="context-photo">
              <div><Image src={"/editorial/" + illustration + ".webp"} alt={illustrations[illustration][0]} fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover"/></div>
              <figcaption>सांकेतिक तस्वीर · <Link href={"/photo-credits#" + illustration}>{illustrations[illustration][2]} · {illustrations[illustration][3]}</Link></figcaption>
            </figure>
          ) : <ArticleGallery images={photos} cover={article.image_url} title={article.title} credit={photoCredit} />}

          <div className="story-body">
            <div className="news-content text-slate-800">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>
                  {paragraph.split(/(https?:\/\/[^\s;]+)/g).map((part, partIndex) =>
                    /^https?:\/\//.test(part) ? (
                      <a
                        key={partIndex}
                        href={part}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="font-semibold text-red-700 underline decoration-red-300 underline-offset-2 hover:text-red-900"
                      >
                        स्रोत लिंक खोलें
                      </a>
                    ) : (
                      part
                    )
                  )}
                </p>
              ))}
            </div>
            <ShareButtons title={article.title} />
          </div>
        </article>

        {related.length > 0 && (
          <section className="feed-section" aria-label="संबंधित खबरें">
            <SectionTitle href={article.categories ? "/category/" + article.categories.slug : "/latest"}>संबंधित खबरें</SectionTitle>
            <NewsGrid articles={related} />
          </section>
        )}
      </div>
    </PublicShell>
  );
}
