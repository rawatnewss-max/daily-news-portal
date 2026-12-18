import { convertRates, rateState, type Rates } from "@/lib/metals";

export const dynamic = "force-dynamic";

let last: { rates: Rates; until: number } | undefined;
let pending: Promise<Rates> | undefined;
let retryAfter = 0;

async function fetchMetal(symbol: "XAU" | "XAG") {
  const response = await fetch("https://api.gold-api.com/price/" + symbol + "/INR", {
    signal: AbortSignal.timeout(8500),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Quote unavailable");
  return response.json();
}

async function fetchPair() {
  const [gold, silver] = await Promise.all([fetchMetal("XAU"), fetchMetal("XAG")]);
  const rates = convertRates(gold, silver);
  last = { rates, until: Date.now() + 35_000 };
  return rates;
}

function unavailable() {
  if (last && rateState(last.rates, Date.now(), true) === "previous") {
    return Response.json({ ...last.rates, previous: true }, { headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({ unavailable: true }, { status: 503, headers: {
    "Cache-Control": "no-store", "Retry-After": "35",
  } });
}

// A shared response for all readers. News rendering never waits for this request.
export async function GET() {
  if (Date.now() < retryAfter) return unavailable();
  try {
    const rates = last && Date.now() < last.until
      ? last.rates
      : await (pending ??= fetchPair().finally(() => { pending = undefined; }));
    return Response.json(rates, { headers: {
      "Cache-Control": "public, max-age=15, s-maxage=40",
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=40",
    } });
  } catch {
    retryAfter = Date.now() + 35_000;
    return unavailable();
  }
}
