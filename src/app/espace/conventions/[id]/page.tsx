import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteConventionAction } from "@/lib/actions/registry";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink } from "@/components/ui";
import { ConventionBadge } from "@/components/status";
import { getConventionFor } from "@/lib/data";
import { conventionStatus } from "@/lib/convention-status";
import { formatDateTime, formatMediumDate } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { one, safeImageSrc } from "@/lib/utils";

export const metadata = { title: "Convention" };

export default async function ConventionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const convention = await getConventionFor(user, id);
  if (!convention) notFound();
  const settings = await getSettings();
  const state = conventionStatus(convention.expiresAt, new Date(), settings.alertDays);
  const pdf = safeImageSrc(convention.pdfUrl) || (convention.pdfUrl?.startsWith("/") ? convention.pdfUrl : null);
  const canWrite = user.role === "ADMIN_INSTITUT";
  return (
    <div className="max-w-3xl">
      <Flash ok={one((await searchParams).ok)} erreur={one((await searchParams).erreur)} />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl">{convention.communityName}</h1>
        <ConventionBadge state={state} />
      </div>
      <p className="mt-4 text-lg leading-7">{convention.object}</p>
      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Signature</dt>
          <dd>{formatMediumDate(convention.signedAt)}</dd>
        </div>
        <div>
          <dt className="text-muted">Échéance</dt>
          <dd>{formatMediumDate(convention.expiresAt)}</dd>
        </div>
      </dl>
      {pdf ? (
        <p className="mt-4">
          <a href={pdf} className="text-ift">
            Ouvrir le fichier
          </a>
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted">Aucun fichier joint.</p>
      )}
      {canWrite ? (
        <div className="mt-6">
          <ButtonLink href={`/espace/conventions/${convention.id}/modifier`} variant="secondary">
            Modifier
          </ButtonLink>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Lecture seule. Seule l'administration modifie le registre.</p>
      )}
      <section className="mt-10">
        <h2 className="font-display text-2xl">Historique</h2>
        <ol className="mt-3 space-y-3">
          {convention.history.map((item) => (
            <li key={item.id} className="rounded-lg border border-line bg-white px-4 py-3 text-sm">
              <p className="font-medium">{item.summary}</p>
              <p className="text-muted">
                {formatDateTime(item.createdAt)} · {item.editorName ?? "Compte retiré"}
              </p>
            </li>
          ))}
        </ol>
      </section>
      {canWrite ? (
        <details className="mt-8 rounded-xl border border-accent/30 p-4">
          <summary className="cursor-pointer text-sm text-accent">Supprimer cette convention</summary>
          <form action={deleteConventionAction} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={convention.id} />
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="confirmer" value="oui" required />
              Je confirme la suppression.
            </label>
            <SubmitButton variant="danger">Supprimer</SubmitButton>
          </form>
        </details>
      ) : null}
      <p className="mt-6 text-sm">
        <Link href="/espace/conventions" className="text-ift">
          Retour au registre
        </Link>
      </p>
    </div>
  );
}
