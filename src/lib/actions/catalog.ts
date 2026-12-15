"use server";

import { redirect } from "next/navigation";
import { createCommunity, createEvent, deleteEvent, updateCommunity, updateEvent } from "@/lib/mutations";
import { parseCommunityForm, parseEventForm } from "@/lib/parsers";
import { requireAdmin, requireUser } from "@/lib/session";

function fail(path: string, error: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}erreur=${error}`);
}

export async function createCommunityAction(formData: FormData) {
  const user = await requireAdmin();
  const parsed = parseCommunityForm(formData);
  if (!parsed.ok) fail("/espace/communautes/nouvelle", parsed.error);
  const result = await createCommunity(user, parsed.data);
  if (!result.ok) fail("/espace/communautes/nouvelle", result.error);
  redirect(`/espace/communautes/${result.id}?ok=cree`);
}

export async function updateCommunityAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = parseCommunityForm(formData);
  if (!parsed.ok) fail(`/espace/communautes/${id}`, parsed.error);
  const result = await updateCommunity(user, id, parsed.data);
  if (!result.ok) fail(`/espace/communautes/${id}`, result.error);
  redirect(`/espace/communautes/${result.id}?ok=maj`);
}

export async function createEventAction(formData: FormData) {
  const user = await requireUser();
  const parsed = parseEventForm(formData);
  if (!parsed.ok) fail("/espace/evenements/nouveau", parsed.error);
  const result = await createEvent(user, parsed.data);
  if (!result.ok) fail("/espace/evenements/nouveau", result.error);
  redirect(`/espace/evenements/${result.id}?ok=cree`);
}

export async function updateEventAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = parseEventForm(formData);
  if (!parsed.ok) fail(`/espace/evenements/${id}/modifier`, parsed.error);
  const result = await updateEvent(user, id, parsed.data);
  if (!result.ok) fail(`/espace/evenements/${id}/modifier`, result.error);
  redirect(`/espace/evenements/${result.id}?ok=maj`);
}

export async function deleteEventAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const result = await deleteEvent(user, id, formData.get("confirmer") === "oui");
  if (!result.ok) fail(`/espace/evenements/${id}`, result.error);
  redirect("/espace/evenements?ok=supprime");
}
