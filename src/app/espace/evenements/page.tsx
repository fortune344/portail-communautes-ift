import Link from "next/link";
import { ButtonLink, PageTitle } from "@/components/ui";
import { EventStatusBadge } from "@/components/status";
import { Flash } from "@/components/flash";
import { listManageableEvents } from "@/lib/data";
import { formatDateTime, formatNumber } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Événements" };

export default async function ManageEventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const events = await listManageableEvents(user);
  return (
    <div>
      <PageTitle title="Événements">
        <ButtonLink href="/espace/evenements/nouveau">Nouvel événement</ButtonLink>
      </PageTitle>
      <div className="mt-4">
        <Flash ok={one((await searchParams).ok)} />
      </div>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {events.map((event) => (
          <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
            <div>
              <p className="font-medium">
                <Link href={`/espace/evenements/${event.id}`} className="hover:text-ift">
                  {event.title}
                </Link>
              </p>
              <p className="text-sm text-muted">
                {formatDateTime(event.startsAt)} · {event.communityName} · {formatNumber(event.participantCount)} présences
              </p>
            </div>
            <EventStatusBadge status={event.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
