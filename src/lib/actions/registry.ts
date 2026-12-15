"use server";

import { redirect } from "next/navigation";
import {
  createConvention,
  createUser,
  deleteConvention,
  saveInstitutionSettings,
  updateConvention,
  updateOwnPassword,
  updateUser,
} from "@/lib/mutations";
import { parseConventionForm, parseSettingsForm, parseUserForm, validPassword } from "@/lib/parsers";
import { requireAdmin, requireUser } from "@/lib/session";

function fail(path: string, error: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}erreur=${error}`);
}

export async function createConventionAction(formData: FormData) {
  const user = await requireAdmin();
  const parsed = parseConventionForm(formData);
  if (!parsed.ok) fail("/espace/conventions/nouvelle", parsed.error);
  const result = await createConvention(user, parsed.data);
  if (!result.ok) fail("/espace/conventions/nouvelle", result.error);
  redirect(`/espace/conventions/${result.id}?ok=cree`);
}

export async function updateConventionAction(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = parseConventionForm(formData);
  if (!parsed.ok) fail(`/espace/conventions/${id}/modifier`, parsed.error);
  const result = await updateConvention(user, id, parsed.data);
  if (!result.ok) fail(`/espace/conventions/${id}/modifier`, result.error);
  redirect(`/espace/conventions/${result.id}?ok=maj`);
}

export async function deleteConventionAction(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const result = await deleteConvention(user, id, formData.get("confirmer") === "oui");
  if (!result.ok) fail(`/espace/conventions/${id}`, result.error);
  redirect("/espace/conventions?ok=supprime");
}

export async function createUserAction(formData: FormData) {
  const user = await requireAdmin();
  const parsed = parseUserForm(formData, "create");
  if (!parsed.ok) fail("/espace/utilisateurs/nouveau", parsed.error);
  const result = await createUser(user, parsed.data);
  if (!result.ok) fail("/espace/utilisateurs/nouveau", result.error);
  redirect(`/espace/utilisateurs/${result.id}?ok=cree`);
}

export async function updateUserAction(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = parseUserForm(formData, "edit");
  if (!parsed.ok) fail(`/espace/utilisateurs/${id}`, parsed.error);
  const result = await updateUser(user, id, parsed.data);
  if (!result.ok) fail(`/espace/utilisateurs/${id}`, result.error);
  redirect(`/espace/utilisateurs/${result.id}?ok=role`);
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requireAdmin();
  const parsed = parseSettingsForm(formData);
  if (!parsed.ok) fail("/espace/parametres", parsed.error);
  const result = await saveInstitutionSettings(user, parsed.data);
  if (!result.ok) fail("/espace/parametres", result.error);
  redirect("/espace/parametres?ok=parametres");
}

export async function updatePasswordAction(formData: FormData) {
  const user = await requireUser();
  const nextPassword = String(formData.get("nextPassword") ?? "");
  if (!validPassword(nextPassword)) fail("/espace/parametres", "motdepasse");
  const result = await updateOwnPassword(user, String(formData.get("currentPassword") ?? ""), nextPassword);
  if (!result.ok) fail("/espace/parametres", result.error);
  redirect("/espace/parametres?ok=maj");
}
