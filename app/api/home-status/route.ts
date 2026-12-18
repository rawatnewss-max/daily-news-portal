import { getHomeStatus } from "@/lib/home-status";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await getHomeStatus();
  if (!status) {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json(status, { headers: {
    "Cache-Control": "public, max-age=0, s-maxage=1",
    "Netlify-CDN-Cache-Control": "public, durable, s-maxage=1",
  } });
}
