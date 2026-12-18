import Link from "next/link";
import { Zap } from "lucide-react";
import { HomeRefresh } from "@/components/HomeRefresh";
import { getHomeStatus } from "@/lib/home-status";
import { PublicShell } from "@/components/PublicShell";
import { LeadCarousel } from "@/components/LeadCarousel";
import { StoryImage } from "@/components/StoryImage";
import { NewsGrid, StoryMeta } from "@/components/NewsCard";
import { SectionTitle } from "@/components/SectionTitle";
import { getHomeData, type Story } from "@/lib/data";
import { illustrationFor } from "@/lib/editorial";

export const dynamic = "force-dynamic";

function stamp(article: Story) {
  return Date.parse(article.published_at ?? article.created_at);
}

function Lead({ story, main }: { story: Story; main: boolean }) {
  const Heading = main ? "h1" : "h2";
  return (
    <Link className="lead" href={"/news/" + story.slug}>
      <StoryImage src={story.image_url} substitute={illustrationFor(story, true)}
        world={story.categories?.slug === "world"} priority={main}
        sizes="(max-width: 899px) 100vw, (max-width: 1250px) 62vw, 740px" />
      <span className="lead-tag"><Zap size={15} fill="currentColor" aria-hidden="true"/>बड़ी खबर</span>
      <div className="lead-copy">
        <StoryMeta article={story}/>
        <Heading>{story.title}</Heading>
      </div>
    </Link>
  );
}

export default async function HomePage() {
  const [{ featured, latest, ajmer, world }, status] = await Promise.all([getHomeData(), getHomeStatus()]);
  const feed = Array.from(new Map([...latest, ...ajmer, ...world].map(a => [a.id, a])).values())
    .sort((a,b) => stamp(b) - stamp(a));
  const newest = feed[0] ?? featured;
  const fresh = (a: Story) => newest && stamp(newest) - stamp(a) < 2 * 86400000;
  const local = latest[0] ?? ajmer[0];
  const lead = featured && fresh(featured) ? featured : local && fresh(local) ? local : newest;
  const more = feed.filter(a => a.id !== lead?.id);
  const slides = lead ? [lead, ...more.filter(a => fresh(a) && (a.image_url || illustrationFor(a))).slice(0,3)] : [];
  const archive = newest && Date.now() - stamp(newest) > 7 * 86400000;
  const blocks = [
    { icon: "ajmer", title: "अजमेर की खबरें", href: "/category/ajmer", items: ajmer },
    { icon: "world", title: "दुनिया की खबरें", href: "/category/world", items: world },
    { icon: "news", title: "और खबरें", href: "/latest", items: latest.filter(a => !["ajmer","world"].includes(a.categories?.slug ?? "")) },
  ] as const;

  const content = (
    <PublicShell>
      <div className="wrap home-page">
        {archive && <p className="archive-note">यहाँ पहले प्रकाशित खबरें दिखाई जा रही हैं।</p>}
        {lead ? (
          <div className={more.length ? "front-page" : "front-page single-lead"}>
            <LeadCarousel key={slides.length}>
              {slides.map((story, index) => <Lead key={story.id} story={story} main={index === 0}/>)}
            </LeadCarousel>
            {more.length > 0 && (
              <aside className="headlines">
                <SectionTitle icon="latest" href="/latest">{archive ? "हाल की खबरें" : "ताज़ा खबरें"}</SectionTitle>
                <ol>
                  {more.slice(0, 4).map((a, i) => (
                    <li key={a.id}><Link href={"/news/" + a.slug}>
                      <span className="rank" aria-hidden="true">0{i+1}</span>
                      <div><StoryMeta article={a}/><h3>{a.title}</h3></div>
                    </Link></li>
                  ))}
                </ol>
              </aside>
            )}
          </div>
        ) : (
          <div className="empty">फिलहाल खबरें उपलब्ध नहीं हैं। कुछ देर बाद फिर देखें।</div>
        )}
        {blocks.map(({ icon, title, href, items }) => {
          const articles = items.filter(a => a.id !== lead?.id).slice(0,icon === "world" ? 12 : 8);
          return articles.length > 0 && (
            <section key={icon} className="feed-section" aria-label={title}>
              <SectionTitle href={href} icon={icon}>{title}</SectionTitle>
              <NewsGrid articles={articles} />
            </section>
          );
        })}
      </div>
    </PublicShell>
  );
  return <HomeRefresh version={status?.version ?? null}>{content}</HomeRefresh>;
}
