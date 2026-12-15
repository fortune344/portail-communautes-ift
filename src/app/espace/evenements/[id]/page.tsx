import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEventAction } from "@/lib/actions/catalog";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink } from "@/components/ui";
import { EventStatusBadge, EventTypeBadge } from "@/components/status";
import { getEventForManage } from "@/lib/data";
import { formatDateTime, formatNumber } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Événement" };

export default async function ManageEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const event = await getEventForManage(user, id);
  if (!event) notFound();
  return (
    <div>
      <Flash ok={one((await searchParams).ok)} erreur={one((await searchParams).erreur)} />
      <div className="flex flex-wrap gap-2">
        <EventTypeBadge type={event.type} />
        <EventStatusBadge status={event.status} />
      </div>
      <h1 className="mt-3 font-display text-4xl">{event.title}</h1>
      <p className="mt-2 text-muted">
        {event.communityName} · {formatDateTime(event.startsAt)} · {event.location}
      </p>
      <p className="mt-4 max-w-3xl leading-7">{event.description}</p>
      <p className="mt-4 text-sm">{formatNumber(event.participantCount)} présences enregistrées.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/espace/evenements/${event.id}/qr`}>QR d'émargement</ButtonLink>
        <ButtonLink href={`/espace/evenements/${event.id}/participants`} variant="secondary">
          Liste des présences
        </ButtonLink>
        <ButtonLink href={`/espace/evenements/${event.id}/compte-rendu`} variant="secondary">
          Compte rendu
        </ButtonLink>
        <ButtonLink href={`/espace/evenements/${event.id}/modifier`} variant="ghost">
          Modifier
        </ButtonLink>
        <Link href={`/evenements/${event.slug}`} className="inline-flex min-h-11 items-center text-sm text-muted">
          Voir la fiche publique
        </Link>
      </div>
      {event.report ? (
        <section className="mt-8 max-w-3xl whitespace-pre-wrap rounded-xl border border-line bg-white p-5 text-sm leading-6">
          {event.report}
        </section>
      ) : null}
      <details className="mt-10 max-w-xl rounded-xl border border-accent/30 p-4">
        <summary className="cursor-pointer text-sm font-medium text-accent">Supprimer cet événement</summary>
        <form action={deleteEventAction} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={event.id} />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="confirmer" value="oui" required className="mt-1" />
            Je confirme la suppression définitive, y compris les présences.
          </label>
          <SubmitButton variant="danger">Supprimer</SubmitButton>
        </form>
      </details>
    </div>
  );
}
