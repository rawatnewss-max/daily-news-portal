// Node 22.18+ : node --test tests/metals.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { parseIbjaRates, isRates, rateState, verifiedClose, day } from "../lib/metals.ts";

const now = Date.parse("2026-12-19T16:00:00+05:30");
const units = "<h6>Gold rates per 10gm &amp; Silver rate per 1kg</h6>";
const row = (date, gold, silver, session = "PM") =>
  `<tr><td data-label="${session}"><strong>${date}</strong></td><td data-label="Gold 999">${gold}</td><td data-label="Gold 916">114476</td><td data-label="Silver 999">${silver}</td></tr>`;
const html = (...rows) => units + "<table>" + rows.join("") + "</table>";
const encode = (value) => JSON.stringify(value).replaceAll('"', "&quot;");
const charts = (gold, silver) => '<script>label: "999 Purity Gold Rates (PM)"; label: "999 Purity Silver Rates (PM)"</script>' +
  `<input id="HdnGold" value="${encode(gold)}"><input id="HdnSilver" value="${encode(silver)}">`;

test("weekend displays Friday's actual closing quote, not Saturday or a synthetic spot price", () => {
  const s = html(row("18/12/2026", "125615", "148065", "AM"), row("17/12/2026", 125548, 149272),
    row("18/12/2026", "1,24,974", "1,47,330"));
  assert.deepEqual(parseIbjaRates(s, now), verifiedClose);
  assert.equal(rateState(verifiedClose, now, false), "latest");
  assert.equal(rateState(verifiedClose, now, true), "previous");
  assert.equal(rateState(verifiedClose, now + 7 * day, true), "offline");
  assert.equal(rateState(null, now, false), "loading");
  assert.equal(rateState(null, now, true), "offline");
});

test("reads a new closing date from the official PM charts, pairing metals by date", () => {
  const date = "21/12/2026";
  const s = html(row("18/12/2026", 124974, 147330)) +
    charts({ labels: ["18/12/2026", date], purity999: [124974, 126000] },
           { labels: [date, "18/12/2026"], silverRate: [148000, 147330] });
  const r = parseIbjaRates(s, Date.parse("2026-12-21T18:00:00+05:30"));
  assert.deepEqual([r.rateDate, r.gold, r.silver, r.session], ["2026-12-21", 126000, 148000, "PM"]);
  assert.equal(isRates(r), true);
});

test("rejects a same-date conflict rather than mixing sources", () => {
  assert.throws(() => parseIbjaRates(html(row("18/12/2026", 124974, 147330)) +
    charts({ labels: ["18/12/2026"], purity999: [124975] },
           { labels: ["18/12/2026"], silverRate: [147330] }), now), /disagree/);
});

test("rejects missing metals, wrong units, opening-only data, impossible/future/expired dates", () => {
  for (const s of [
    html(row("18/12/2026", 124974, "")),
    html(row("18/12/2026", 124974, -1)),
    html(row("18/12/2026", 0, 147330)),
    html(row("31/11/2026", 124974, 147330)),
    html(row("21/12/2026", 124974, 147330)),
    html(row("09/12/2026", 124974, 147330)),
    html(row("18/12/2026", 125615, 148065, "AM")),
    html(row("18/12/2026", 124974, 147330)).replace("10gm", "1gm"),
    units + charts({ labels: ["18/12/2026"], purity999: [124974] },
      { labels: ["17/12/2026"], silverRate: [147330] }),
  ]) assert.throws(() => parseIbjaRates(s, now));
  assert.equal(isRates({ gold: 108745, silver: 127561, asOf: now }), false);
  assert.equal(isRates({ ...verifiedClose, rateDate: "2026-12-19" }), false);
});
