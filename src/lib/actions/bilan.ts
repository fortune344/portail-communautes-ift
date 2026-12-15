"use server";

import { redirect } from "next/navigation";
import { draftBilan } from "@/lib/ai-server";
import { isoToNoon, parsePeriod } from "@/lib/dates";
import { createBilan } from "@/lib/mutations";
import { computeImpact } from "@/lib/stats";
import { requireAdmin } from "@/lib/session";

export async function generateBilanAction(formData: FormData) {
  const user = await requireAdmin();
  const period = parsePeriod(String(formData.get("du") ?? ""), String(formData.get("au") ?? ""));
  const stats = await computeImpact(period.from, period.to);
  const draft = await draftBilan(stats);
  const created = await createBilan(user, isoToNoon(period.from), isoToNoon(period.to), draft.content, draft.source);
  if (!created.ok) redirect("/espace/bilan?erreur=formulaire");
  redirect(`/espace/bilan/${created.id}`);
}
