import { updatePasswordAction, updateSettingsAction } from "@/lib/actions/registry";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { TextField, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { one } from "@/lib/utils";

export const metadata = { title: "Paramètres" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const settings = await getSettings();
  const admin = user.role === "ADMIN_INSTITUT";
  return (
    <div className="max-w-xl space-y-10">
      <PageTitle title="Paramètres" />
      <Flash erreur={one((await searchParams).erreur)} ok={one((await searchParams).ok)} />
      {admin ? (
        <form action={updateSettingsAction} className="space-y-4">
          <h2 className="font-display text-2xl">Institution</h2>
          <TextField label="Nom affiché" name="institutionName" required defaultValue={settings.institutionName} />
          <TextField
            label="Alerte d'échéance (jours)"
            name="alertDays"
            type="number"
            required
            defaultValue={String(settings.alertDays)}
            hint="Une convention est « à renouveler » si l'échéance tombe dans strictement moins de ce nombre de jours."
          />
          <SubmitButton>Enregistrer</SubmitButton>
        </form>
      ) : null}
      <form action={updatePasswordAction} className="space-y-4">
        <h2 className="font-display text-2xl">Mon mot de passe</h2>
        <TextField label="Mot de passe actuel" name="currentPassword" type="password" required autoComplete="current-password" />
        <TextField label="Nouveau mot de passe" name="nextPassword" type="password" required autoComplete="new-password" hint="Au moins 10 caractères, une lettre et un chiffre." />
        <SubmitButton>Changer le mot de passe</SubmitButton>
      </form>
    </div>
  );
}
