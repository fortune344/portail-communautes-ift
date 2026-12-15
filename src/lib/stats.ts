import "server-only";
import { sql } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { communities, conventions } from "@/lib/db/schema";
import { periodBounds } from "@/lib/dates";
import { ageLabel, fillMonths, redactCount, womenRatio, type ImpactStats } from "@/lib/impact";
import { conventionStatus } from "@/lib/convention-status";
import { getSettings } from "@/lib/settings";

function num(value: unknown) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function rows<T extends Record<string, unknown>>(query: ReturnType<typeof sql>) {
  const result = await getDb().execute(query);
  return Array.from(result as unknown as T[]);
}

export async function computeImpact(fromIso: string, toIso: string, communityId?: string): Promise<ImpactStats> {
  const { from, toExclusive } = periodBounds(fromIso, toIso);
  const fromAt = from.toISOString();
  const toAt = toExclusive.toISOString();
  const communityEvent = communityId ? sql`and e.community_id = ${communityId}` : sql``;
  const communityPlain = communityId ? sql`and community_id = ${communityId}` : sql``;

  const [totals] = await rows<{
    realized: number;
    planned: number;
    cancelled: number;
  }>(sql`
    select
      count(*) filter (where status = 'realise')::int as realized,
      count(*) filter (where status = 'prevu')::int as planned,
      count(*) filter (where status = 'annule')::int as cancelled
    from events e
    where e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
    ${communityEvent}
  `);

  const [people] = await rows<{
    participations: number;
    uniques: number;
    femmes: number;
    gendered: number;
  }>(sql`
    select
      count(*)::int as participations,
      count(distinct coalesce(p.email_hash, p.id::text))::int as uniques,
      count(*) filter (where p.gender = 'femme')::int as femmes,
      count(*) filter (where p.gender is not null)::int as gendered
    from participations p
    join events e on e.id = p.event_id
    where e.status = 'realise'
      and e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
      ${communityEvent}
  `);

  const ages = await rows<{ age_range: string; count: number }>(sql`
    select p.age_range, count(*)::int as count
    from participations p
    join events e on e.id = p.event_id
    where e.status = 'realise'
      and e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
      ${communityEvent}
    group by p.age_range
  `);

  const themes = await rows<{ theme: string; events: number; participations: number }>(sql`
    select t.theme as theme,
           count(distinct e.id)::int as events,
           count(p.id)::int as participations
    from events e
    join communities c on c.id = e.community_id
    cross join lateral unnest(c.themes) as t(theme)
    left join participations p on p.event_id = e.id
    where e.status = 'realise'
      and e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
      ${communityEvent}
    group by t.theme
    order by events desc, t.theme asc
  `);

  const monthly = await rows<{ month: string; events: number; participations: number }>(sql`
    select to_char(e.starts_at at time zone 'Africa/Lome', 'YYYY-MM') as month,
           count(distinct e.id) filter (where e.status = 'realise')::int as events,
           count(p.id) filter (where e.status = 'realise')::int as participations
    from events e
    left join participations p on p.event_id = e.id
    where e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
    ${communityEvent}
    group by 1
    order by 1
  `);

  const topCommunities = await rows<{ name: string; events: number; participations: number }>(sql`
    select c.name as name,
           count(distinct e.id)::int as events,
           count(p.id)::int as participations
    from communities c
    join events e on e.community_id = c.id
      and e.status = 'realise'
      and e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
    left join participations p on p.event_id = e.id
    where 1 = 1
    ${communityId ? sql`and c.id = ${communityId}` : sql``}
    group by c.id, c.name
    order by participations desc, events desc
    limit 5
  `);

  const communes = await rows<{ commune: string; count: number }>(sql`
    select p.commune as commune, count(*)::int as count
    from participations p
    join events e on e.id = p.event_id
    where e.status = 'realise'
      and e.starts_at >= ${fromAt}::timestamptz and e.starts_at < ${toAt}::timestamptz
      ${communityEvent}
    group by p.commune
    order by count desc
    limit 8
  `);

  const [activeRow] = await rows<{ count: number }>(sql`
    select count(*)::int as count
    from communities
    where status = 'active'
    ${communityPlain}
  `);

  const settings = await getSettings();
  const now = new Date();
  const conventionRows = await getDb()
    .select({ communityId: conventions.communityId, expiresAt: conventions.expiresAt })
    .from(conventions)
    .where(communityId ? eq(conventions.communityId, communityId) : undefined);
  const states = conventionRows.map((row) => conventionStatus(row.expiresAt, now, settings.alertDays));
  const covered = new Set(conventionRows.map((row) => row.communityId));
  const communityRows = await getDb()
    .select({ id: communities.id, name: communities.name, status: communities.status })
    .from(communities)
    .where(communityId ? eq(communities.id, communityId) : undefined);

  const ageOrder = ["15_17", "18_24", "25_34", "35_44", "45_plus"];
  const ageMap = new Map(ages.map((row) => [row.age_range, num(row.count)]));

  return {
    from: fromIso,
    to: toIso,
    communitiesActive: num(activeRow?.count),
    eventsRealized: num(totals?.realized),
    eventsPlanned: num(totals?.planned),
    eventsCancelled: num(totals?.cancelled),
    participations: num(people?.participations),
    uniqueParticipants: num(people?.uniques),
    womenCount: num(people?.femmes),
    genderedCount: num(people?.gendered),
    womenPercent: womenRatio(num(people?.femmes), num(people?.gendered)),
    ages: ageOrder.map((key) => ({ key, label: ageLabel(key), count: ageMap.get(key) ?? 0 })),
    themes: themes.map((row) => ({
      theme: row.theme,
      events: num(row.events),
      participations: num(row.participations),
    })),
    monthly: fillMonths(
      fromIso,
      toIso,
      monthly.map((row) => ({
        month: row.month,
        events: num(row.events),
        participations: num(row.participations),
      })),
    ),
    topCommunities: topCommunities.map((row) => ({
      name: row.name,
      events: num(row.events),
      participations: num(row.participations),
    })),
    topCommunes: communes.map((row) => ({ commune: row.commune, count: num(row.count) })),
    conventions: {
      active: states.filter((state) => state === "active").length,
      renew: states.filter((state) => state === "a_renouveler").length,
      expired: states.filter((state) => state === "expiree").length,
    },
    communitiesWithoutConvention: communityRows
      .filter((row) => row.status === "active" && !covered.has(row.id))
      .map((row) => row.name),
  };
}

export async function getPublicImpact(fromIso: string, toIso: string) {
  const stats = await computeImpact(fromIso, toIso);
  const hidePeople = stats.participations > 0 && stats.participations < 5;
  return {
    from: stats.from,
    to: stats.to,
    communitiesActive: stats.communitiesActive,
    eventsRealized: stats.eventsRealized,
    participations: hidePeople ? null : stats.participations,
    uniqueParticipants: stats.uniqueParticipants > 0 && stats.uniqueParticipants < 5 ? null : stats.uniqueParticipants,
    womenPercent: stats.genderedCount < 5 ? null : stats.womenPercent,
    ages: stats.ages.map((row) => ({ ...row, count: redactCount(row.count ?? 0, false) })),
    themes: stats.themes.map((row) => ({
      ...row,
      participations: redactCount(row.participations ?? 0, false),
    })),
    monthly: stats.monthly.map((row) => ({
      ...row,
      participations: redactCount(row.participations ?? 0, false),
    })),
  };
}
