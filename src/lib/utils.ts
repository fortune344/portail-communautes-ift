export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export function safeImageSrc(src: string | null | undefined) {
  if (!src) return null;
  if (src.startsWith("/visuels/") && !src.includes("..")) return src;
  try {
    const url = new URL(src);
    if (url.protocol === "https:" || url.protocol === "http:") return src;
  } catch {
    return null;
  }
  return null;
}

export function isUniqueViolation(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "23505";
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function plural(count: number, singular: string, pluralForm?: string) {
  return count > 1 ? pluralForm ?? `${singular}s` : singular;
}

export function stripObviousPii(notes: string) {
  return notes
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[courriel retiré]")
    .replace(/\+?\d[\d\s().-]{8,}\d/g, "[numéro retiré]");
}

export function appOrigin() {
  const explicit = process.env.APP_URL || process.env.AUTH_URL;
  if (explicit && !/localhost|127\.0\.0\.1/.test(explicit)) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  if (explicit) return explicit.replace(/\/$/, "");
  return "http://localhost:3000";
}

export function withParams(
  base: string,
  current: Record<string, string | undefined>,
  patch: Record<string, string | null>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value) params.set(key, value);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === "") params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
