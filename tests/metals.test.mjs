// Run with Node 22.18+ using node --test tests/metals.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { convertRates, rateState } from "../lib/metals.ts";

const now = Date.parse("2026-12-16T12:00:00Z");
const at = (delta) => new Date(now + delta).toISOString();
const gold = { currency: "INR", symbol: "XAU", updatedAt: at(0), price: 311034.768 };
const silver = { currency: "INR", symbol: "XAG", updatedAt: at(-30000), price: 3110.34768 };

test("uses the right unit for each metal and the older of the two source times", () => {
  const rates = convertRates(gold, silver, now);
  assert.deepEqual(rates, { gold: 100000, silver: 100000, asOf: now - 30000 });
  assert.equal(rateState(rates, now, false), "live");
  assert.equal(rateState(rates, now + 180000, false), "previous");
  assert.equal(rateState(rates, now, true), "previous");
  assert.equal(rateState(rates, now + 4 * 86400000, true), "offline");
  assert.equal(rateState(null, now, true), "offline");
  assert.equal(rateState(null, now, false), "loading");
});

test("rejects mixed currencies, bad values and missing or mismatched quotes", () => {
  for (const change of [
    {currency: "USD"}, {symbol: "XAG"}, {price: -1}, {price: 0}, {price: NaN}, {price: Infinity}, {price: "500"},
    {updatedAt: "yesterday"}, {updatedAt: at(120000)}, {updatedAt: at(-300000)},
  ]) assert.throws(() => convertRates({ ...gold, ...change }, silver, now));
  assert.throws(() => convertRates(gold, undefined, now));
  assert.throws(() => convertRates(gold, silver, now + 5 * 86400000));
});
