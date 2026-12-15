import Link from "next/link";
import { DatabaseMessage, EmptyState, PageTitle } from "@/components/ui";
import { EventStatusBadge, EventTypeBadge } from "@/components/status";
import { EVENT_STATUSES, EVENT_STATUS_LABELS, EVENT_TYPES, EVENT_TYPE_LABELS } from "@/lib/constants";
import { listPublicCommunities, listPublicEvents } from "@/lib/data";
import { formatDateTime, parseYear } from "@/lib/dates";
import { formatNumber } from "@/lib/dates";
import { one, withParams } from "@/lib/utils";

export const revalidate = 120;
export const metadata = { title: "Événements" };

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const params = await searchParams;
  const year = one(params.annee) ? parseYear(one(params.annee)) : undefined;
  const community = one(params.communaute);
  const type = one(params.type);
  const status = one(params.statut);
  const current = {
    annee: year ? String(year) : undefined,
    communaute: community,
    type,
    statut: status,
  };
  const [events, communities] = await Promise.all([
    listPublicEvents({ year, community, type, status }),
    listPublicCommunities({}),
  ]);
  const currentYear = parseYear(undefined);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle eyebrow="Mémoire" title="Frise des événements" />
      <form className="mt-6 grid gap-3 sm:grid-cols-4" method="get">
        <select name="annee" defaultValue={current.annee ?? ""} className="min-h-11 rounded-md border border-line bg-white px-3" aria-label="Année">
          <option value="">Toutes les années</option>
          {[currentYear - 1, currentYear, currentYear + 1].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select name="communaute" defaultValue={community ?? ""} className="min-h-11 rounded-md border border-line bg-white px-3" aria-label="Communauté">
          <option value="">Toutes les communautés</option>
          {communities.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={type ?? ""} className="min-h-11 rounded-md border border-line bg-white px-3" aria-label="Type">
          <option value="">Tous les types</option>
          {EVENT_TYPES.map((item) => (
            <option key={item} value={item}>
              {EVENT_TYPE_LABELS[item]}
            </option>
          ))}
        </select>
        <select name="statut" defaultValue={status ?? ""} className="min-h-11 rounded-md border border-line bg-white px-3" aria-label="Statut">
          <option value="">Tous les statuts</option>
          {EVENT_STATUSES.map((item) => (
            <option key={item} value={item}>
              {EVENT_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
        <button className="min-h-11 rounded-md bg-ift px-4 text-sm font-medium text-white sm:col-span-4 sm:w-fit" type="submit">
          Filtrer
        </button>
      </form>
      {events.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="Rien pour ces filtres">
            <Link href="/evenements" className="text-ift">
              Voir toute la frise
            </Link>
          </EmptyState>
        </div>
      ) : (
        <ol className="mt-8 space-y-2">
          {events.map((event) => (
            <li key={event.id} className="grid grid-cols-[auto_1fr] gap-4">
              <div className="flex flex-col items-center">
                <span className="mt-3 h-3 w-3 rounded-full bg-ift" />
                <span className="w-px flex-1 bg-line" />
              </div>
              <article className="rounded-xl border border-line bg-white p-4">
                <div className="flex flex-wrap gap-2">
                  <EventTypeBadge type={event.type} />
                  <EventStatusBadge status={event.status} />
                </div>
                <h2 className="mt-2 font-display text-2xl">
                  <Link href={`/evenements/${event.slug}`} className="hover:text-ift" prefetch={false}>
                    {event.title}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {formatDateTime(event.startsAt)} · {event.location}
                </p>
                <p className="mt-1 text-sm">
                  <Link href={withParams("/evenements", current, { communaute: event.communitySlug })} className="text-ift" prefetch={false}>
                    {event.communityName}
                  </Link>
                  {event.participantCount === null ? " · présences non détaillées" : event.participantCount ? ` · ${formatNumber(event.participantCount)} présences` : ""}
                </p>
              </article>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
