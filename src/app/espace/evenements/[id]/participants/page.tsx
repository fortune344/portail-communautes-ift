import { notFound } from "next/navigation";
import { deleteParticipantAction } from "@/lib/actions/participants";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { PageTitle } from "@/components/ui";
import { AGE_LABELS, GENDER_LABELS } from "@/lib/constants";
import { listParticipants } from "@/lib/data";
import { formatDateTime } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Présences" };

export default async function ParticipantsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const data = await listParticipants(user, id);
  if (!data) notFound();
  return (
    <div>
      <PageTitle eyebrow={data.event.title} title="Présences" />
      <div className="mt-4">
        <Flash ok={one((await searchParams).ok)} erreur={one((await searchParams).erreur)} />
      </div>
      {data.rows.length === 0 ? <p className="text-sm text-muted">Personne n'a encore émargé. Affichez le QR le jour de l'événement.</p> : null}
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
        {data.rows.map((row) => (
          <li key={row.id} className="grid gap-2 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="font-medium">{row.fullName}</p>
              <p className="text-sm text-muted">
                {AGE_LABELS[row.ageRange]}
                {row.gender ? ` · ${GENDER_LABELS[row.gender]}` : ""} · {row.commune}
                {row.email ? ` · ${row.email}` : ""}
              </p>
              <p className="text-xs text-muted">{formatDateTime(row.createdAt)}</p>
            </div>
            <form action={deleteParticipantAction} className="flex items-center gap-2">
              <input type="hidden" name="id" value={row.id} />
              <input type="hidden" name="eventId" value={data.event.id} />
              <label className="sr-only" htmlFor={`confirm-${row.id}`}>
                Confirmer la suppression de {row.fullName}
              </label>
              <input id={`confirm-${row.id}`} type="checkbox" name="confirmer" value="oui" required aria-label={`Confirmer la suppression de ${row.fullName}`} />
              <SubmitButton variant="danger" pendingLabel="…">
                Supprimer
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
