import { NextResponse } from "next/server";
import { deletePresenceByCode } from "@/lib/presence";
import { sameOrigin } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Cette requête ne vient pas du portail." }, { status: 403 });
  }
  const form = await request.formData();
  const code = String(form.get("code") ?? "");
  const target = new URL(`/suppression/${encodeURIComponent(code || "inconnu")}`, request.url);
  if (form.get("confirmer") !== "oui") {
    target.searchParams.set("erreur", "formulaire");
    return NextResponse.redirect(target, 303);
  }
  const result = await deletePresenceByCode(code);
  target.searchParams.set(result.ok ? "ok" : "erreur", result.ok ? "supprime" : result.error);
  const response = NextResponse.redirect(target, 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
