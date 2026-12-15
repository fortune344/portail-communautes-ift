import Link from "next/link";
import { BarList, ColumnChart } from "@/components/charts";
import { Flash } from "@/components/flash";
import { ButtonLink } from "@/components/ui";
import { ConventionBadge } from "@/components/status";
import { listConventionsFor, listTodayEvents } from "@/lib/data";
import { conventionStatus } from "@/lib/convention-status";
import { defaultPeriod, formatDateTime, formatNumber, formatPercent, parsePeriod } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { computeImpact } from "@/lib/stats";
import { one } from "@/lib/utils";

export const metadata = { title: "Tableau de bord", robots: { index: false, follow: false } };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const settings = await getSettings();
  const period = user.role === "ADMIN_INSTITUT" ? parsePeriod(one(params.du), one(params.au)) : defaultPeriod();
  const stats = await computeImpact(period.from, period.to, user.role === "ADMIN_INSTITUT" ? undefined : user.communityId ?? undefined);
  const conventions = await listConventionsFor(user);
  const annotated = conventions.map((row) => ({ ...row, state: conventionStatus(row.expiresAt, new Date(), settings.alertDays) }));
  const urgent = annotated.filter((row) => row.state !== "active");
  const today = await listTodayEvents(user.role === "ADMIN_INSTITUT" ? undefined : user.communityId ?? undefined);
  return (
    <div>
      <Flash erreur={one(params.erreur)} ok={one(params.ok)} />
      <h1 className="font-display text-4xl">Bonjour {user.name?.split(" ")[0]}</h1>
      <p className="mt-2 text-sm text-muted">{settings.institutionName} · chiffres du {period.from} au {period.to}.</p>
      {urgent.length > 0 ? (
        <div className="mt-6 rounded-xl border border-ochre/30 bg-ochre-soft px-4 py-3 text-sm text-ochre">
          {urgent.filter((row) => row.state === "a_renouveler").length} convention(s) à renouveler,{" "}
          {urgent.filter((row) => row.state === "expiree").length} expirée(s).{" "}
          <Link href="/espace/conventions" className="underline">
            Ouvrir le registre
          </Link>
        </div>
      ) : null}
      {user.role === "ADMIN_INSTITUT" ? (
        <form className="no-print mt-6 flex flex-wrap items-end gap-3" method="get">
          <label className="text-sm">
            Du
            <input type="date" name="du" defaultValue={period.from} className="mt-1 block min-h-11 rounded-md border border-line px-3" />
          </label>
          <label className="text-sm">
            Au
            <input type="date" name="au" defaultValue={period.to} className="mt-1 block min-h-11 rounded-md border border-line px-3" />
          </label>
          <button className="min-h-11 rounded-md bg-ift px-4 text-sm text-white" type="submit">
            Filtrer
          </button>
        </form>
      ) : null}
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Communautés actives" value={formatNumber(stats.communitiesActive)} />
        <Tile label="Événements réalisés" value={formatNumber(stats.eventsRealized)} />
        <Tile label="Personnes uniques" value={formatNumber(stats.uniqueParticipants)} />
        <Tile label="Part des femmes" value={stats.womenPercent === null ? "n.c." : formatPercent(stats.womenPercent)} />
      </dl>
      <section className="mt-8 rounded-2xl border border-line bg-white p-4">
        <h2 className="font-display text-2xl">Aujourd'hui</h2>
        {today.length === 0 ? <p className="mt-2 text-sm text-muted">Pas d'événement daté d'aujourd'hui.</p> : null}
        <ul className="mt-3 space-y-3">
          {today.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="font-medium">{event.title}</p>
                <p className="text-sm text-muted">
                  {formatDateTime(event.startsAt)} · {event.location} · {formatNumber(event.participantCount)} présences
                </p>
              </div>
              <ButtonLink href={`/espace/evenements/${event.id}/qr`} variant="secondary">
                Afficher le QR
              </ButtonLink>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="font-display text-2xl">Mois par mois</h2>
          <ColumnChart caption="Participations mensuelles" rows={stats.monthly.map((month) => ({ label: month.label, value: month.participations }))} />
        </section>
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="font-display text-2xl">Thématiques</h2>
          <div className="mt-4">
            <BarList rows={stats.themes.map((theme) => ({ label: theme.theme, value: theme.participations }))} />
          </div>
        </section>
      </div>
      <section className="mt-8">
        <h2 className="font-display text-2xl">Échéances</h2>
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-white">
          {annotated.slice(0, 6).map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{row.communityName}</p>
                <p className="text-sm text-muted">{row.object}</p>
              </div>
              <ConventionBadge state={row.state} />
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-xs text-muted">
        Personnes uniques : un même courriel sur plusieurs événements compte une fois. Sans courriel, chaque présence compte
        séparément. La part des femmes porte sur les personnes ayant indiqué un genre ({formatNumber(stats.genderedCount)} réponses).
      </p>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-2 font-display text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
