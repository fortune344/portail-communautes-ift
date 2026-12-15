"use server";

import { redirect } from "next/navigation";
import { syncNotion } from "@/lib/notion";
import { requireAdmin } from "@/lib/session";

export async function syncNotionAction() {
  const user = await requireAdmin();
  const result = await syncNotion(user);
  if (!result.ok) redirect("/espace/notion?erreur=notion");
  redirect("/espace/notion?ok=sync");
}
