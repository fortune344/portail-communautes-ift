import Link from "next/link";
import { BarList, ColumnChart } from "@/components/charts";
import { ButtonLink, DatabaseMessage, Monogram } from "@/components/ui";
import { CommunityStatusBadge } from "@/components/status";
import { listPublicCommunities, listUpcomingEvents } from "@/lib/data";
import { formatDateTime, formatNumber, formatPercent, parseYear, yearPeriod } from "@/lib/dates";
import { getPublicImpact } from "@/lib/stats";
import { one } from "@/lib/utils";

export const revalidate = 120;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const year = parseYear(one((await searchParams).annee));
  const period = yearPeriod(year);
  const [impact, communities, upcoming] = await Promise.all([
    getPublicImpact(period.from, period.to),
    listPublicCommunities({}),
    listUpcomingEvents(4),
  ]);
  const years = [year - 1, year, year + 1].filter((item, index, list) => list.indexOf(item) === index);

  return (
    <div>
      <section className="hero-grid border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-12 md:py-20">
          <div className="rise md:col-span-7">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-ift">Lomé · communautés tech</p>
            <h1 className="mt-4 max-w-xl font-display text-4xl leading-[1.05] sm:text-6xl">
              Les communautés tech de Lomé, au même endroit.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              L'Institut français du Togo suit ici les ateliers, les présences réelles et les conventions. Le public voit
              l'annuaire et des chiffres agrégés. Les données des personnes restent dans l'espace réservé.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/communautes">Voir l'annuaire</ButtonLink>
              <ButtonLink href="/evenements" variant="secondary">
                Frise des événements
              </ButtonLink>
            </div>
          </div>
          <aside className="md:col-span-5">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Prochains rendez-vous</p>
              <ul className="mt-4 divide-y divide-line">
                {upcoming.length === 0 ? <li className="py-4 text-sm text-muted">Aucun événement prévu pour le moment.</li> : null}
                {upcoming.map((event) => (
                  <li key={event.id} className="py-3">
                    <Link href={`/evenements/${event.slug}`} className="font-medium hover:text-ift" prefetch={false}>
                      {event.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {formatDateTime(event.startsAt)} · {event.location}
                    </p>
                    <p className="text-sm text-ift">{event.communityName}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl">Impact {year}</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Chiffres agrégés des événements réalisés. Aucun nom n'est publié. Une case de moins de 5 personnes est masquée.
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            {years.map((item) => (
              <Link
                key={item}
                href={item === parseYear(undefined) ? "/" : `/?annee=${item}`}
                className={item === year ? "rounded-md bg-ift px-3 py-2 text-white" : "rounded-md border border-line px-3 py-2"}
                prefetch={false}
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Communautés actives" value={formatNumber(impact.communitiesActive)} />
          <Stat label="Événements réalisés" value={formatNumber(impact.eventsRealized)} />
          <Stat label="Personnes uniques" value={impact.uniqueParticipants === null ? "moins de 5" : formatNumber(impact.uniqueParticipants)} />
          <Stat label="Part des femmes" value={impact.womenPercent === null ? "n.c." : formatPercent(impact.womenPercent)} />
        </dl>
        <div className="mt-8 rounded-2xl border border-line bg-white p-4 shadow-card">
          <ColumnChart
            caption={`Participations par mois en ${year}`}
            rows={impact.monthly.map((month) => ({ label: month.label, value: month.participations }))}
          />
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
          {[
            ["1", "Le QR du jour", "Chaque événement a une page à afficher. Le participant émarge sans créer de compte."],
            ["2", "Moins de dix secondes", "Nom, commune, tranche d'âge, consentement. Le courriel reste facultatif."],
            ["3", "Un bilan vérifiable", "L'Institut produit un texte et un CSV à partir des présences réellement enregistrées."],
          ].map(([step, title, text]) => (
            <div key={step}>
              <p className="font-display text-3xl text-ift">{step}</p>
              <h2 className="mt-2 font-display text-2xl">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Annuaire</h2>
          <Link href="/communautes" className="text-sm text-ift" prefetch={false}>
            Filtrer par thématique
          </Link>
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {communities.map((community) => (
            <li key={community.id}>
              <Link href={`/communautes/${community.slug}`} className="flex items-center gap-4 py-4 hover:text-ift" prefetch={false}>
                <Monogram name={community.name} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{community.name}</span>
                  <span className="mt-1 flex flex-wrap gap-2">
                    {community.themes.map((theme) => (
                      <span key={theme} className="text-xs text-muted">
                        {theme}
                      </span>
                    ))}
                  </span>
                </span>
                <CommunityStatusBadge status={community.status} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <h3 className="font-display text-2xl">Répartition par thématique</h3>
          <div className="mt-4">
            <BarList rows={impact.themes.map((theme) => ({ label: theme.theme, value: theme.participations, hint: `${theme.events} événements` }))} />
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-2 font-display text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
