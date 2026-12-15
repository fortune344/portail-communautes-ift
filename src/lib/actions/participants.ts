"use server";

import { redirect } from "next/navigation";
import { deleteParticipant } from "@/lib/mutations";
import { requireUser } from "@/lib/session";

export async function deleteParticipantAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const eventId = String(formData.get("eventId") ?? "");
  const result = await deleteParticipant(user, id, formData.get("confirmer") === "oui");
  if (!result.ok) redirect(`/espace/evenements/${eventId}/participants?erreur=${result.error}`);
  redirect(`/espace/evenements/${result.eventId}/participants?ok=supprime`);
}
