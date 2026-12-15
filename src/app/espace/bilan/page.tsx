import { generateBilanAction } from "@/lib/actions/bilan";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { PageTitle } from "@/components/ui";
import { defaultPeriod, formatNumber, formatPercent, parsePeriod } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { computeImpact } from "@/lib/stats";
import { one } from "@/lib/utils";

export const metadata = { title: "Bilan d'activité" };

export default async function BilanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const fallback = defaultPeriod();
  const period = parsePeriod(one(params.du) ?? fallback.from, one(params.au) ?? fallback.to);
  const stats = await computeImpact(period.from, period.to);
  return (
    <div className="max-w-3xl">
      <PageTitle title="Bilan d'activité" />
      <p className="mt-3 text-sm text-muted">
        Choisissez une période. Le texte est rédigé à partir des agrégats. Sans clé Gemini, ou si le service ne répond pas, un gabarit français prend le relais.
      </p>
      <div className="mt-4">
        <Flash erreur={one(params.erreur)} />
      </div>
      <form className="mt-4 flex flex-wrap items-end gap-3" method="get">
        <label className="text-sm">
          Du
          <input className="mt-1 block min-h-11 rounded-md border border-line px-3" type="date" name="du" defaultValue={period.from} />
        </label>
        <label className="text-sm">
          Au
          <input className="mt-1 block min-h-11 rounded-md border border-line px-3" type="date" name="au" defaultValue={period.to} />
        </label>
        <button className="min-h-11 rounded-md border border-line px-4 text-sm" type="submit">
          Actualiser les chiffres
        </button>
      </form>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-white p-3 text-sm">
          <dt className="text-muted">Réalisés</dt>
          <dd className="font-display text-2xl">{formatNumber(stats.eventsRealized)}</dd>
        </div>
        <div className="rounded-lg border border-line bg-white p-3 text-sm">
          <dt className="text-muted">Personnes uniques</dt>
          <dd className="font-display text-2xl">{formatNumber(stats.uniqueParticipants)}</dd>
        </div>
        <div className="rounded-lg border border-line bg-white p-3 text-sm">
          <dt className="text-muted">Part des femmes</dt>
          <dd className="font-display text-2xl">{stats.womenPercent === null ? "n.c." : formatPercent(stats.womenPercent)}</dd>
        </div>
      </dl>
      <form action={generateBilanAction} className="mt-6 flex flex-wrap gap-3">
        <input type="hidden" name="du" value={period.from} />
        <input type="hidden" name="au" value={period.to} />
        <SubmitButton pendingLabel="Rédaction…">Rédiger le bilan</SubmitButton>
        <a className="inline-flex min-h-11 items-center text-sm text-ift" href={`/api/export/stats?du=${period.from}&au=${period.to}`}>
          Télécharger le CSV
        </a>
      </form>
    </div>
  );
}
