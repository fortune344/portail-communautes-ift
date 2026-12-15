import Link from "next/link";
import { notFound } from "next/navigation";
import { DatabaseMessage } from "@/components/ui";
import { CommunityStatusBadge, EventStatusBadge, EventTypeBadge } from "@/components/status";
import { getPublicCommunity } from "@/lib/data";
import { formatDateTime } from "@/lib/dates";
import { EVENT_TYPE_LABELS } from "@/lib/constants";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

export default async function CommunityPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const { slug } = await params;
  const data = await getPublicCommunity(slug);
  if (!data) notFound();
  const { community, referents, events } = data;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm text-ift">
        <Link href="/communautes" prefetch={false}>
          Annuaire
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl">{community.name}</h1>
        <CommunityStatusBadge status={community.status} />
      </div>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{community.description}</p>
      <ul className="mt-4 flex flex-wrap gap-2 text-sm text-ift">
        {community.themes.map((theme) => (
          <li key={theme}>
            <Link href={`/communautes?theme=${encodeURIComponent(theme)}`} prefetch={false}>
              {theme}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        {community.website ? (
          <a href={community.website} className="text-ift" rel="noreferrer">
            Site
          </a>
        ) : null}
        {community.linkedin ? (
          <a href={community.linkedin} className="text-ift" rel="noreferrer">
            LinkedIn
          </a>
        ) : null}
        {community.facebook ? (
          <a href={community.facebook} className="text-ift" rel="noreferrer">
            Facebook
          </a>
        ) : null}
      </div>
      <section className="mt-10">
        <h2 className="font-display text-2xl">Référents</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {referents.map((referent) => (
            <li key={referent.id} className="rounded-xl border border-line bg-white p-4">
              <p className="font-medium">{referent.name}</p>
              {referent.roleTitle ? <p className="text-sm text-muted">{referent.roleTitle}</p> : null}
              {referent.email ? (
                <a className="mt-2 block text-sm text-ift" href={`mailto:${referent.email}`}>
                  {referent.email}
                </a>
              ) : null}
              {referent.phone ? <p className="text-sm">{referent.phone}</p> : null}
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl">Événements</h2>
        <ol className="mt-4 space-y-4">
          {events.map((event) => (
            <li key={event.id} className="grid grid-cols-[auto_1fr] gap-4">
              <div className="flex flex-col items-center">
                <span className="mt-1.5 h-3 w-3 rounded-full bg-ift" />
                <span className="w-px flex-1 bg-line" />
              </div>
              <article className="pb-4">
                <div className="flex flex-wrap gap-2">
                  <EventTypeBadge type={event.type} />
                  <EventStatusBadge status={event.status} />
                </div>
                <h3 className="mt-2 font-medium">
                  <Link href={`/evenements/${event.slug}`} className="hover:text-ift" prefetch={false}>
                    {event.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted">
                  {formatDateTime(event.startsAt)} · {event.location} · {EVENT_TYPE_LABELS[event.type]}
                </p>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
