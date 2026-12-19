import { parseIbjaRates, rateState, verifiedClose, SOURCE_URL, type Rates } from "@/lib/metals";

export const dynamic = "force-dynamic";

const interval = 15 * 60_000;
let last: { rates: Rates; until: number } | undefined;
let pending: Promise<Rates> | undefined;
let retryAfter = 0;

async function getClosingRates() {
  const response = await fetch(SOURCE_URL, {
    signal: AbortSignal.timeout(8500),
    cache: "no-store",
    headers: { Accept: "text/html" },
  });
  if (!response.ok) throw new Error("IBJA unavailable");
  const html = await response.text();
  if (html.length > 1_500_000) throw new Error("Unexpected source response");
  const rates = parseIbjaRates(html);
  if (rates.asOf < Math.max(last?.rates.asOf ?? 0, verifiedClose.asOf)) {
    throw new Error("IBJA returned an older rate");
  }
  last = { rates, until: Date.now() + interval };
  return rates;
}

function unavailable() {
  const previous = last?.rates ?? verifiedClose;
  if (rateState(previous, Date.now(), true) === "previous") {
    return Response.json({ ...previous, previous: true }, { headers: {
      "Cache-Control": "public, max-age=60, s-maxage=120",
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=120",
    } });
  }
  return Response.json({ unavailable: true }, { status: 503, headers: {
    "Cache-Control": "no-store", "Retry-After": "120",
  } });
}

// The market opens/closes daily, so use a shared cache for all readers.
// News rendering is independent of the external source.
export async function GET() {
  if (Date.now() < retryAfter) return unavailable();
  try {
    const rates = last && Date.now() < last.until
      ? last.rates
      : await (pending ??= getClosingRates().finally(() => { pending = undefined; }));
    return Response.json(rates, { headers: {
      "Cache-Control": "public, max-age=60, s-maxage=900",
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=900",
    } });
  } catch {
    retryAfter = Date.now() + 120_000;
    return unavailable();
  }
}
