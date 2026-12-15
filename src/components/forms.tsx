import { SubmitButton } from "@/components/submit-button";
import { SelectField, TextAreaField, TextField, fieldClass } from "@/components/ui";
import {
  createCommunityAction,
  createEventAction,
  updateCommunityAction,
  updateEventAction,
} from "@/lib/actions/catalog";
import { createConventionAction, createUserAction, updateConventionAction, updateUserAction } from "@/lib/actions/registry";
import {
  COMMUNES,
  EVENT_STATUSES,
  EVENT_STATUS_LABELS,
  EVENT_TYPES,
  EVENT_TYPE_LABELS,
  GENDERS,
  GENDER_LABELS,
  SUGGESTED_PLACES,
  THEMES,
  AGE_RANGES,
  AGE_LABELS,
  CONSENT_TEXT,
} from "@/lib/constants";
import { toDateInputValue, toDateTimeLocalValue } from "@/lib/dates";

export function CommunityForm({
  mode,
  community,
  referents = [],
  canEditIdentity,
}: {
  mode: "create" | "edit";
  canEditIdentity: boolean;
  community?: {
    id: string;
    name: string;
    description: string;
    themes: string[];
    status: "active" | "veille";
    website: string | null;
    linkedin: string | null;
    facebook: string | null;
  };
  referents?: { name: string; roleTitle: string | null; email: string | null; phone: string | null }[];
}) {
  const action = mode === "create" ? createCommunityAction : updateCommunityAction;
  const first = referents[0];
  const second = referents[1];
  return (
    <form action={action} className="space-y-5">
      {community ? <input type="hidden" name="id" value={community.id} /> : null}
      {!canEditIdentity && community ? <input type="hidden" name="name" value={community.name} /> : null}
      {!canEditIdentity && community ? <input type="hidden" name="status" value={community.status} /> : null}
      {canEditIdentity ? (
        <TextField label="Nom" name="name" required defaultValue={community?.name} />
      ) : (
        <p className="text-sm text-muted">Le nom et le statut sont modifiés par l'administration.</p>
      )}
      <TextAreaField label="Description" name="description" required defaultValue={community?.description} rows={5} />
      <fieldset>
        <legend className="text-sm font-medium">Thématiques</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {THEMES.map((theme) => (
            <label key={theme} className="flex min-h-11 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm">
              <input type="checkbox" name="themes" value={theme} defaultChecked={community?.themes.includes(theme)} />
              {theme}
            </label>
          ))}
        </div>
      </fieldset>
      {canEditIdentity ? (
        <SelectField label="Statut" name="status" defaultValue={community?.status ?? "active"}>
          <option value="active">Active</option>
          <option value="veille">En veille</option>
        </SelectField>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Site" name="website" type="url" defaultValue={community?.website ?? ""} />
        <TextField label="LinkedIn" name="linkedin" type="url" defaultValue={community?.linkedin ?? ""} />
        <TextField label="Facebook" name="facebook" type="url" defaultValue={community?.facebook ?? ""} />
      </div>
      <fieldset className="space-y-3 rounded-xl border border-line bg-white p-4">
        <legend className="px-1 text-sm font-medium">Référent principal</legend>
        <TextField label="Nom" name="ref1_name" required defaultValue={first?.name} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Fonction" name="ref1_role" defaultValue={first?.roleTitle ?? ""} />
          <TextField label="Courriel" name="ref1_email" type="email" defaultValue={first?.email ?? ""} />
          <TextField label="Téléphone" name="ref1_phone" defaultValue={first?.phone ?? ""} />
        </div>
      </fieldset>
      <fieldset className="space-y-3 rounded-xl border border-line bg-white p-4">
        <legend className="px-1 text-sm font-medium">Second référent, facultatif</legend>
        <TextField label="Nom" name="ref2_name" defaultValue={second?.name ?? ""} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Fonction" name="ref2_role" defaultValue={second?.roleTitle ?? ""} />
          <TextField label="Courriel" name="ref2_email" type="email" defaultValue={second?.email ?? ""} />
          <TextField label="Téléphone" name="ref2_phone" defaultValue={second?.phone ?? ""} />
        </div>
      </fieldset>
      <SubmitButton>{mode === "create" ? "Créer la communauté" : "Enregistrer"}</SubmitButton>
    </form>
  );
}

export function EventForm({
  mode,
  communities,
  event,
  lockedCommunityId,
}: {
  mode: "create" | "edit";
  communities: { id: string; name: string }[];
  lockedCommunityId?: string | null;
  event?: {
    id: string;
    communityId: string;
    title: string;
    startsAt: Date;
    endsAt: Date | null;
    location: string;
    type: string;
    description: string;
    status: string;
    photoUrls: string[];
  };
}) {
  const action = mode === "create" ? createEventAction : updateEventAction;
  const communityId = event?.communityId ?? lockedCommunityId ?? communities[0]?.id ?? "";
  return (
    <form action={action} className="space-y-5">
      {event ? <input type="hidden" name="id" value={event.id} /> : null}
      {lockedCommunityId ? <input type="hidden" name="communityId" value={lockedCommunityId} /> : null}
      <TextField label="Titre" name="title" required defaultValue={event?.title} />
      {lockedCommunityId ? (
        <p className="text-sm text-muted">Communauté : {communities.find((item) => item.id === lockedCommunityId)?.name}</p>
      ) : (
        <SelectField label="Communauté" name="communityId" defaultValue={communityId} required>
          {communities.map((community) => (
            <option key={community.id} value={community.id}>
              {community.name}
            </option>
          ))}
        </SelectField>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Début (heure de Lomé)"
          name="startsAt"
          type="datetime-local"
          required
          defaultValue={event ? toDateTimeLocalValue(event.startsAt) : undefined}
        />
        <TextField
          label="Fin, facultative"
          name="endsAt"
          type="datetime-local"
          defaultValue={event?.endsAt ? toDateTimeLocalValue(event.endsAt) : ""}
        />
      </div>
      <FieldLocation defaultValue={event?.location} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Type" name="type" defaultValue={event?.type ?? "atelier"}>
          {EVENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {EVENT_TYPE_LABELS[type]}
            </option>
          ))}
        </SelectField>
        <SelectField label="Statut" name="status" defaultValue={event?.status ?? "prevu"}>
          {EVENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {EVENT_STATUS_LABELS[status]}
            </option>
          ))}
        </SelectField>
      </div>
      <TextAreaField label="Description" name="description" required defaultValue={event?.description} rows={5} />
      <TextAreaField
        label="Photos (une URL par ligne)"
        name="photos"
        defaultValue={event?.photoUrls.join("\n") ?? ""}
        hint="Adresse https, ou un visuel du dossier /visuels. Évitez les photos qui identifient des personnes sans base légale."
        rows={3}
      />
      <SubmitButton>{mode === "create" ? "Créer l'événement" : "Enregistrer"}</SubmitButton>
    </form>
  );
}

function FieldLocation({ defaultValue }: { defaultValue?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor="location" className="block text-sm font-medium">
        Lieu
      </label>
      <input id="location" name="location" required defaultValue={defaultValue} list="lieux" className={fieldClass} />
      <datalist id="lieux">
        {SUGGESTED_PLACES.map((place) => (
          <option key={place} value={place} />
        ))}
      </datalist>
    </div>
  );
}

export function ConventionForm({
  mode,
  communities,
  convention,
}: {
  mode: "create" | "edit";
  communities: { id: string; name: string }[];
  convention?: { id: string; communityId: string; object: string; signedAt: Date; expiresAt: Date; pdfUrl: string | null };
}) {
  const action = mode === "create" ? createConventionAction : updateConventionAction;
  return (
    <form action={action} className="space-y-5">
      {convention ? <input type="hidden" name="id" value={convention.id} /> : null}
      <SelectField label="Communauté" name="communityId" required defaultValue={convention?.communityId ?? communities[0]?.id}>
        {communities.map((community) => (
          <option key={community.id} value={community.id}>
            {community.name}
          </option>
        ))}
      </SelectField>
      <TextAreaField label="Objet" name="object" required defaultValue={convention?.object} rows={3} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Signature" name="signedAt" type="date" required defaultValue={convention ? toDateInputValue(convention.signedAt) : undefined} />
        <TextField label="Échéance" name="expiresAt" type="date" required defaultValue={convention ? toDateInputValue(convention.expiresAt) : undefined} />
      </div>
      <TextField
        label="Lien du PDF"
        name="pdfUrl"
        type="url"
        defaultValue={convention?.pdfUrl ?? ""}
        hint="Collez une URL non devinable. Le portail ne proxifie pas le fichier."
      />
      <SubmitButton>{mode === "create" ? "Enregistrer la convention" : "Mettre à jour"}</SubmitButton>
    </form>
  );
}

export function UserForm({
  mode,
  user,
  communities,
}: {
  mode: "create" | "edit";
  communities: { id: string; name: string }[];
  user?: { id: string; name: string; email: string; role: string; communityId: string | null };
}) {
  const action = mode === "create" ? createUserAction : updateUserAction;
  return (
    <form action={action} className="space-y-5">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <TextField label="Nom" name="name" required defaultValue={user?.name} />
      <TextField label="Courriel" name="email" type="email" required defaultValue={user?.email} autoComplete="off" />
      <SelectField label="Rôle" name="role" defaultValue={user?.role ?? "RESPONSABLE_COMMUNAUTE"}>
        <option value="RESPONSABLE_COMMUNAUTE">Responsable de communauté</option>
        <option value="ADMIN_INSTITUT">Admin Institut</option>
      </SelectField>
      <SelectField label="Communauté (obligatoire pour un responsable)" name="communityId" defaultValue={user?.communityId ?? ""}>
        <option value="">Aucune</option>
        {communities.map((community) => (
          <option key={community.id} value={community.id}>
            {community.name}
          </option>
        ))}
      </SelectField>
      <TextField
        label={mode === "create" ? "Mot de passe" : "Nouveau mot de passe (laisser vide pour le conserver)"}
        name="password"
        type="password"
        required={mode === "create"}
        autoComplete="new-password"
        hint="Au moins 10 caractères, une lettre et un chiffre."
      />
      <SubmitButton>{mode === "create" ? "Créer le compte" : "Mettre à jour le compte"}</SubmitButton>
    </form>
  );
}

export function PresenceFields({ code }: { code: string }) {
  return (
    <>
      <input type="hidden" name="code" value={code} />
      <TextField label="Nom" name="nom" required autoComplete="name" />
      <TextField label="Courriel, facultatif" name="email" type="email" autoComplete="email" hint="Il sert uniquement à éviter un double émargement. Vous pouvez le laisser vide." />
      <SelectField label="Tranche d'âge" name="age" required defaultValue="">
        <option value="" disabled>
          Choisir
        </option>
        {AGE_RANGES.map((age) => (
          <option key={age} value={age}>
            {AGE_LABELS[age]}
          </option>
        ))}
      </SelectField>
      <SelectField label="Genre, facultatif" name="genre" defaultValue="">
        <option value="">Ne pas préciser</option>
        {GENDERS.map((gender) => (
          <option key={gender} value={gender}>
            {GENDER_LABELS[gender]}
          </option>
        ))}
      </SelectField>
      <SelectField label="Commune" name="commune" required defaultValue="">
        <option value="" disabled>
          Choisir
        </option>
        {COMMUNES.map((commune) => (
          <option key={commune} value={commune}>
            {commune}
          </option>
        ))}
        <option value="Autre">Autre commune</option>
      </SelectField>
      <TextField label="Si autre commune, précisez" name="commune_autre" />
      <div className="rounded-lg border border-line bg-paper p-4 text-sm leading-6">{CONSENT_TEXT}</div>
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="consentement" value="oui" required className="mt-1" />
        <span>J'accepte l'enregistrement de ma présence dans les conditions ci-dessus.</span>
      </label>
    </>
  );
}
