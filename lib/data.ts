import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { fallbackSite } from "@/lib/site";

export type NewsArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  image_urls: string[];
  status: "draft" | "published";
  is_breaking: boolean;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  categories: { name: string; slug: string } | null;
  locations: { name: string; slug: string } | null;
};

export type Story = Pick<NewsArticle, "id" | "title" | "slug" | "image_url" | "published_at" | "created_at" | "categories" | "locations">;
const cardSelect = "id,title,slug,image_url,published_at,created_at,categories(name,slug),locations(name,slug)";

const articleSelect = `
  id,title,slug,excerpt,content,image_url,image_urls,status,is_breaking,is_featured,
  published_at,created_at,
  categories(name,slug),
  locations(name,slug)
`;

export const getSiteSettings = cache(async function getSiteSettings() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("*").eq("id", 1).single();
    return data ? { ...fallbackSite, ...data } : fallbackSite;
  } catch {
    return fallbackSite;
  }
});

export const getCategories = cache(async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("id,name,slug").order("sort_order").order("name");
  return data ?? [];
});

export async function getLocations() {
  const supabase = await createClient();
  const { data } = await supabase.from("locations").select("id,name,slug").order("name");
  return data ?? [];
}

export async function getHomeData() {
  const [db, sections] = await Promise.all([createClient(), getCategories()]);
  const worldId = sections.find(s => s.slug === "world")?.id;
  const ajmerId = sections.find(s => s.slug === "ajmer")?.id;
  const published = () => db.from("articles").select(cardSelect).eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });
  const local = published();
  if (worldId) local.neq("category_id", worldId);
  const [top, recent, ajmer, world] = await Promise.all([
    published().eq("is_featured", true).limit(1),
    local.limit(12),
    ajmerId ? published().eq("category_id", ajmerId).limit(10) : null,
    worldId ? published().eq("category_id", worldId).limit(12) : null,
  ]);
  return {
    featured: (top.data?.[0] ?? null) as unknown as Story | null,
    latest: (recent.data ?? []) as unknown as Story[],
    ajmer: (ajmer?.data ?? []) as unknown as Story[],
    world: (world?.data ?? []) as unknown as Story[],
  };
}

export async function getLatest() {
  const db = await createClient();
  const { data } = await db.from("articles").select(cardSelect).eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false }).limit(30);
  return (data ?? []) as unknown as Story[];
}

export const getArticle = cache(async function getArticle(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select(articleSelect)
    .eq("slug", slug)
    .eq("status", "published")
    .single();
  return (data ?? null) as unknown as NewsArticle | null;
});

export async function getArticlesByCategory(slug: string) {
  const supabase = await createClient();
  const { data: category } = await supabase.from("categories").select("id,name,slug").eq("slug", slug).single();
  if (!category) return { category: null, articles: [] as Story[] };
  const { data } = await supabase
    .from("articles")
    .select(cardSelect)
    .eq("status", "published")
    .eq("category_id", category.id)
    .order("published_at", { ascending: false })
    .limit(30);
  return { category, articles: (data ?? []) as unknown as Story[] };
}

export async function getArticlesByLocation(slug: string) {
  const supabase = await createClient();
  const { data: location } = await supabase.from("locations").select("id,name,slug").eq("slug", slug).single();
  if (!location) return { location: null, articles: [] as Story[] };
  const { data } = await supabase
    .from("articles")
    .select(cardSelect)
    .eq("status", "published")
    .eq("location_id", location.id)
    .order("published_at", { ascending: false })
    .limit(30);
  return { location, articles: (data ?? []) as unknown as Story[] };
}

export async function searchArticles(q: string) {
  if (!q.trim()) return [] as Story[];
  const supabase = await createClient();
  const safe = q.replace(/[^\p{L}\p{M}\p{N} .-]/gu, " ").trim();
  if (!safe) return [] as Story[];
  const { data } = await supabase
    .from("articles")
    .select(cardSelect)
    .eq("status", "published")
    .or(`title.ilike.%${safe}%,excerpt.ilike.%${safe}%`)
    .order("published_at", { ascending: false })
    .limit(30);
  return (data ?? []) as unknown as Story[];
}


/**
 * Public article suggestions. Keep the query bounded and prefer the current
 * category without requiring any schema changes or exposing draft articles.
 */
export async function getRelatedArticles(articleId: string, categorySlug?: string | null) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select(cardSelect)
    .eq("status", "published")
    .neq("id", articleId)
    .order("published_at", { ascending: false })
    .limit(12);

  const articles = (data ?? []) as unknown as Story[];
  if (!categorySlug) return articles.slice(0, 4);

  return [
    ...articles.filter((item) => item.categories?.slug === categorySlug),
    ...articles.filter((item) => item.categories?.slug !== categorySlug),
  ].slice(0, 4);
}
