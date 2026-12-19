// Official IBJA benchmark: 999 gold in INR / 10 g and 999 silver in INR / kg.
// Use published PM (closing) prices, with the actual trade date even on holidays.
export const SOURCE_URL = "https://www.ibjarates.com/";
export const day = 86_400_000;
export const maxRateAge = 7 * day;
export type Rates = { gold: number; silver: number; asOf: number; rateDate: string; source: "IBJA"; session: "PM" };

function parseDate(raw: string): number {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return NaN;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const t = Date.parse(iso + "T00:00:00+05:30");
  if (!Number.isFinite(t) || new Date(t + 19_800_000).toISOString().slice(0, 10) !== iso) return NaN;
  return t;
}

function validPrice(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v > 0;
}

export function isRates(value: unknown): value is Rates {
  const r = value as Rates | null;
  return !!r && r.source === "IBJA" && r.session === "PM" &&
    validPrice(r.gold) && validPrice(r.silver) && Number.isSafeInteger(r.asOf) &&
    typeof r.rateDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.rateDate) &&
    parseDate(r.rateDate.split("-").reverse().join("/")) === r.asOf;
}

function asRate(date: string, gold: unknown, silver: unknown, now: number): Rates | null {
  const asOf = parseDate(date);
  if (!Number.isFinite(asOf) || asOf > now || now - asOf > maxRateAge ||
      !validPrice(gold) || !validPrice(silver)) return null;
  // This is midnight IST for the source date, not an invented publication time.
  const rateDate = new Date(asOf + 19_800_000).toISOString().slice(0, 10);
  return { gold, silver, asOf, rateDate, source: "IBJA", session: "PM" };
}

function plain(s: string) {
  return s.replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/g, " ").trim();
}
function number(s: string) {
  const clean = plain(s).replace(/,/g, "");
  return /^\d+$/.test(clean) ? Number(clean) : NaN;
}

function attr(tag: string, key: string): string | undefined {
  const m = new RegExp("\\b" + key + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "i").exec(tag);
  return m?.[1] ?? m?.[2];
}

function chart(html: string, id: string, priceKey: string): Map<string, number> {
  const tag = [...html.matchAll(/<input\b[^>]*>/gi)].find(m => attr(m[0], "id") === id)?.[0];
  const value = tag && attr(tag, "value");
  if (!value) return new Map();
  try {
    const obj = JSON.parse(value.replace(/&quot;|&#34;|&#x22;/gi, '"').replace(/&amp;/g, "&"));
    const labels = obj.labels, prices = obj[priceKey];
    if (!Array.isArray(labels) || !Array.isArray(prices) || labels.length !== prices.length) return new Map();
    return new Map(labels.flatMap((label, i) => typeof label === "string" && validPrice(prices[i])
      ? [[label, prices[i]] as [string, number]] : []));
  } catch { return new Map(); }
}

export function parseIbjaRates(html: string, now = Date.now()): Rates {
  if (!/Gold rates per 10\s*gm\s*&(?:amp;)?\s*Silver rate per 1\s*kg/i.test(plain(html))) {
    // plain() preserves the encoded ampersand. Require both units from the source.
    throw new Error("IBJA units missing");
  }
  const candidates = new Map<string, Rates>();
  function add(r: Rates | null) {
    if (!r) return;
    const existing = candidates.get(r.rateDate);
    if (existing && (r.gold !== existing.gold || r.silver !== existing.silver))
      throw new Error("IBJA closing prices disagree");
    candidates.set(r.rateDate, r);
  }
  // The previous dates table has explicit PM, Gold 999 and Silver 999 cells.
  for (const [, row] of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = new Map<string, string>();
    for (const [, attributes, content] of row.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)) {
      const label = attr(attributes, "data-label");
      if (label) cells.set(label, content);
    }
    if (cells.has("PM") && cells.has("Gold 999") && cells.has("Silver 999")) {
      add(asRate(plain(cells.get("PM")!), number(cells.get("Gold 999")!), number(cells.get("Silver 999")!), now));
    }
  }
  // The page's historical charts explicitly identify both series as PM rates.
  // These can include a newer closing date before it appears in the previous-dates table.
  if (/999 Purity Gold Rates \(PM\)/i.test(html) && /999 Purity Silver Rates \(PM\)/i.test(html)) {
    const gold = chart(html, "HdnGold", "purity999");
    const silver = chart(html, "HdnSilver", "silverRate");
    for (const [date, price] of gold) add(asRate(date, price, silver.get(date), now));
  }
  const newest = [...candidates.values()].sort((a, b) => b.asOf - a.asOf)[0];
  if (!newest) throw new Error("No verified recent IBJA closing rates");
  return newest;
}

// A dated, independently verified starting value for a cold start during an outage.
// https://www.ibjarates.com/UploadedFiles/30DaysPdf/Pdf_6535_20261218124257731_Daily%20Opening%20and%20Closing%20Market%20Rate.pdf
// It expires automatically; it must NEVER be presented as a current/live quote.
export const verifiedClose: Rates = {
  gold: 124974, silver: 147330, rateDate: "2026-12-18",
  asOf: Date.parse("2026-12-18T00:00:00+05:30"), source: "IBJA", session: "PM",
};

export function rateState(rates: Rates | null, now: number, failed: boolean) {
  if (!rates) return failed ? "offline" : "loading";
  if (!isRates(rates) || now < rates.asOf || now - rates.asOf > maxRateAge) return "offline";
  // Date is always displayed. No live/intraday claim.
  return failed || now - rates.asOf > 4 * day ? "previous" : "latest";
}
