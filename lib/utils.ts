export function formatHindiDate(value: string | Date | null | undefined) {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("hi-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date) + " · " + clock.format(date) + " बजे";
}

export function makeSlug(input: string) {
  const base = input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

  return base || "news";
}

export function safeText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

const day = new Intl.DateTimeFormat("hi-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
const clock = new Intl.DateTimeFormat("hi-IN", { timeZone: "Asia/Kolkata", hourCycle: "h23", hour: "2-digit", minute: "2-digit" });
export function cardTime(value: string, now = Date.now()) {
  const stamp = Date.parse(value);
  if (!Number.isFinite(stamp)) return "";
  const delta = Math.floor((now - stamp) / 60000);
  if (delta >= 0 && delta < 60) return delta < 1 ? "अभी" : delta + " मिनट पहले";
  if (delta >= 60 && delta < 1440) return delta < 120 ? "1 घंटा पहले" : Math.floor(delta / 60) + " घंटे पहले";
  const year = new Date(stamp + 19800000).getUTCFullYear();
  const currentYear = new Date(now + 19800000).getUTCFullYear();
  return day.format(stamp) + (year === currentYear ? "" : " " + year) + ", " + clock.format(stamp);
}
