/** Gold API quotes rupees per troy ounce. Retain the provider's time, not the fetch time. */
const gramsPerTroyOunce = 31.1034768;
const minute = 60_000;
export type Rates = { gold: number; silver: number; asOf: number };

function price(data: unknown, symbol: "XAU" | "XAG", grams: number, now: number) {
  const quote = data as { symbol?: string; currency?: string; price?: number; updatedAt?: string };
  const time = Date.parse(quote?.updatedAt ?? "");
  if (quote?.currency !== "INR" || quote.symbol !== symbol ||
      typeof quote.price !== "number" || !Number.isFinite(quote.price) || quote.price <= 0 ||
      !Number.isFinite(time) || time > now + minute || now - time > 4 * 86400000) {
    throw new Error("Invalid or expired precious metal quote");
  }
  const value = Math.round(quote.price * grams / gramsPerTroyOunce);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error("Invalid price");
  return { value, time };
}

export function convertRates(xau: unknown, xag: unknown, now = Date.now()): Rates {
  const gold = price(xau, "XAU", 10, now);
  const silver = price(xag, "XAG", 1000, now);
  if (Math.abs(gold.time - silver.time) > 3 * minute) throw new Error("Quotes are out of sync");
  return { gold: gold.value, silver: silver.value, asOf: Math.min(gold.time, silver.time) };
}

export function rateState(rates: Rates | null, now: number, failed: boolean) {
  if (!rates || now - rates.asOf > 4 * 86400000) return failed || rates ? "offline" : "loading";
  return !failed && now >= rates.asOf - minute && now - rates.asOf <= 3 * minute ? "live" : "previous";
}
