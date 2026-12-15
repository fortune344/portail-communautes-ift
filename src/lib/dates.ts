export const TIME_ZONE = "Africa/Lome";

export function calendarDay(date: Date, timeZone = TIME_ZONE) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addIsoDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string) {
  const [ay, am, ad] = fromIso.split("-").map(Number);
  const [by, bm, bd] = toIso.split("-").map(Number);
  const ms = Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad);
  return Math.round(ms / 86_400_000);
}

export function isIsoDate(value: string | undefined | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export function isoToNoon(iso: string) {
  return new Date(`${iso}T12:00:00.000Z`);
}

export function defaultPeriod(now = new Date()) {
  const today = calendarDay(now);
  return { from: `${today.slice(0, 4)}-01-01`, to: today };
}

export function parsePeriod(
  fromValue: string | undefined,
  toValue: string | undefined,
  now = new Date(),
) {
  const fallback = defaultPeriod(now);
  const from = isIsoDate(fromValue) ? fromValue : fallback.from;
  const to = isIsoDate(toValue) ? toValue : fallback.to;
  if (from > to) return fallback;
  if (daysBetween(from, to) > 800) return fallback;
  return { from, to };
}

export function parseYear(value: string | undefined, now = new Date()) {
  const current = Number(calendarDay(now).slice(0, 4));
  if (!value) return current;
  const year = Number(value);
  if (!Number.isInteger(year) || year < current - 2 || year > current + 1) return current;
  return year;
}

export function yearPeriod(year: number) {
  const today = calendarDay(new Date());
  const currentYear = Number(today.slice(0, 4));
  const to = year === currentYear ? today : `${year}-12-31`;
  const from = `${year}-01-01`;
  return from > to ? { from: to, to } : { from, to };
}

export function isCheckInOpen(startsAt: Date, now: Date) {
  return calendarDay(startsAt) === calendarDay(now);
}

export function formatLongDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: TIME_ZONE }).format(date);
}

export function formatMediumDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: TIME_ZONE }).format(date);
}

export function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TIME_ZONE,
  }).format(date);
}

export function toDateInputValue(date: Date) {
  return calendarDay(date);
}

export function toDateTimeLocalValue(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")}T${pick("hour")}:${pick("minute")}`;
}

export function parseDateTimeLocal(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatMonthLabel(isoMonth: string) {
  const [year, month] = isoMonth.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" }).format(date);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatPercent(value: number) {
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(".", ",");
  return `${text} %`;
}

export function eachMonth(fromIso: string, toIso: string) {
  const months: string[] = [];
  let cursor = fromIso.slice(0, 7);
  const end = toIso.slice(0, 7);
  while (cursor <= end && months.length < 36) {
    months.push(cursor);
    const [year, month] = cursor.split("-").map(Number);
    const next = new Date(Date.UTC(year, month, 1));
    cursor = next.toISOString().slice(0, 7);
  }
  return months;
}

export function periodBounds(fromIso: string, toIso: string) {
  return {
    from: new Date(`${fromIso}T00:00:00.000Z`),
    toExclusive: new Date(`${addIsoDays(toIso, 1)}T00:00:00.000Z`),
  };
}
