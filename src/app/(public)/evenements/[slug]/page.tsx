import Link from "next/link";
import { notFound } from "next/navigation";
import { DatabaseMessage } from "@/components/ui";
import { EventStatusBadge, EventTypeBadge } from "@/components/status";
import { getPublicEvent } from "@/lib/data";
import { formatDateTime, formatNumber } from "@/lib/dates";
import { safeImageSrc } from "@/lib/utils";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

export default async function PublicEventPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const { slug } = await params;
  const event = await getPublicEvent(slug);
  if (!event) notFound();
  const cover = event.photoUrls.map(safeImageSrc).find(Boolean);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm text-ift">
        <Link href="/evenements" prefetch={false}>
          Frise
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <EventTypeBadge type={event.type} />
        <EventStatusBadge status={event.status} />
      </div>
      <h1 className="mt-3 font-display text-4xl leading-tight">{event.title}</h1>
      <p className="mt-3 text-muted">
        {formatDateTime(event.startsAt)}
        {event.endsAt ? ` – ${formatDateTime(event.endsAt)}` : ""} · {event.location}
      </p>
      <p className="mt-2">
        <Link href={`/communautes/${event.communitySlug}`} className="text-ift" prefetch={false}>
          {event.communityName}
        </Link>
      </p>
      {cover ? (
        // Les visuels sont décoratifs : le titre porte l'information.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" width={800} height={450} className="mt-6 h-auto w-full rounded-xl border border-line" loading="lazy" decoding="async" />
      ) : null}
      <p className="mt-6 text-lg leading-relaxed">{event.description}</p>
      <p className="mt-6 text-sm text-muted">
        {event.participantCount === null
          ? "Les présences de ce petit groupe ne sont pas affichées."
          : event.participantCount
            ? `${formatNumber(event.participantCount)} présences enregistrées. La liste des personnes n'est pas publique.`
            : "Les présences se comptent le jour de l'événement, via le QR affiché sur place."}
      </p>
    </article>
  );
}
