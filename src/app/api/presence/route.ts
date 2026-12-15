import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { parsePresenceForm } from "@/lib/parsers";
import { registerPresence } from "@/lib/presence";
import { sameOrigin } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Cette requête ne vient pas du portail." }, { status: 403 });
  }
  const form = await request.formData();
  const parsed = parsePresenceForm(form);
  const code = String(form.get("code") ?? "");
  const back = (error: string) =>
    NextResponse.redirect(new URL(`/presence/${encodeURIComponent(code || "inconnu")}?erreur=${error}`, request.url), 303);
  if (!parsed.ok) return back(parsed.error);
  const jar = await cookies();
  const cookieName = `ift_p_${parsed.data.code}`;
  const result = await registerPresence(parsed.data, jar.get(cookieName)?.value ?? null);
  if (!result.ok) return back(result.error);
  const response = NextResponse.redirect(
    new URL(`/presence/${parsed.data.code}/merci?jeton=${encodeURIComponent(result.deletionCode)}`, request.url),
    303,
  );
  response.cookies.set(result.cookieName, result.cookieToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 48,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
