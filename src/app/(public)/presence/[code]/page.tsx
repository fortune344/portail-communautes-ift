import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { PresenceFields } from "@/components/forms";
import { SubmitButton } from "@/components/submit-button";
import { DatabaseMessage } from "@/components/ui";
import { getEventByCheckinCode } from "@/lib/data";
import { formatLongDate, isCheckInOpen } from "@/lib/dates";
import { one } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Émargement", robots: { index: false, follow: false } };

export default async function PresencePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const { code } = await params;
  const event = await getEventByCheckinCode(code);
  if (!event) notFound();
  const erreur = one((await searchParams).erreur);
  const open = event.status !== "annule" && isCheckInOpen(event.startsAt, new Date());
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-ift">Émargement</p>
      <h1 className="mt-2 font-display text-4xl leading-tight">{event.title}</h1>
      <p className="mt-2 text-muted">
        {event.communityName} · {formatLongDate(event.startsAt)} · {event.location}
      </p>
      <div className="mt-6">
        <Flash erreur={erreur} />
      </div>
      {event.status === "annule" ? (
        <p className="rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent">Cet événement est annulé. L'émargement est fermé.</p>
      ) : null}
      {!open && event.status !== "annule" ? (
        <p className="rounded-lg bg-ift-soft px-4 py-3 text-sm text-ift-dark">
          L'émargement est ouvert uniquement le jour de l'événement, à l'heure de Lomé. Revenez le {formatLongDate(event.startsAt)}, ou demandez le QR affiché sur place.
        </p>
      ) : null}
      {open ? (
        <form action="/api/presence" method="post" className="mt-6 space-y-4">
          <PresenceFields code={code} />
          <SubmitButton pendingLabel="Envoi…">Enregistrer ma présence</SubmitButton>
          <p className="text-sm text-muted">
            En savoir plus : <Link href="/confidentialite" className="text-ift">confidentialité et données</Link>.
          </p>
        </form>
      ) : null}
    </div>
  );
}
