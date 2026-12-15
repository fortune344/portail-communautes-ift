import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lt, sql } from "drizzle-orm";
import { conventionAccess, canManageEvent, conventionScope } from "@/lib/authz";
import { EVENT_STATUSES, EVENT_TYPES, isTheme, type EventStatus, type EventType } from "@/lib/constants";
import { getDb } from "@/lib/db";
import {
  auditLogs,
  bilans,
  communities,
  conventionRevisions,
  conventions,
  events,
  participations,
  referents,
  users,
} from "@/lib/db/schema";
import { calendarDay, yearPeriod, periodBounds } from "@/lib/dates";
import type { SessionUser } from "@/lib/roles";
import { escapeLike } from "@/lib/utils";

function db() {
  return getDb();
}

export async function listPublicCommunities(filters: { theme?: string; q?: string }) {
  const conditions = [];
  if (filters.theme && isTheme(filters.theme)) {
    conditions.push(sql`${filters.theme} = any(${communities.themes})`);
  }
  if (filters.q) {
    conditions.push(ilike(communities.name, `%${escapeLike(filters.q.slice(0, 80))}%`));
  }
  return db()
    .select()
    .from(communities)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(sql`case when ${communities.status} = 'active' then 0 else 1 end`, asc(communities.name));
}

export async function getPublicCommunity(slug: string) {
  const [community] = await db().select().from(communities).where(eq(communities.slug, slug)).limit(1);
  if (!community) return null;
  const people = await db().select().from(referents).where(eq(referents.communityId, community.id));
  const communityEvents = await db()
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      startsAt: events.startsAt,
      location: events.location,
      type: events.type,
      status: events.status,
    })
    .from(events)
    .where(eq(events.communityId, community.id))
    .orderBy(desc(events.startsAt));
  return { community, referents: people, events: communityEvents };
}

export async function listUpcomingEvents(limit = 4) {
  const start = new Date(`${calendarDay(new Date())}T00:00:00.000Z`);
  return db()
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      startsAt: events.startsAt,
      location: events.location,
      type: events.type,
      communityName: communities.name,
      communitySlug: communities.slug,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(and(eq(events.status, "prevu"), gte(events.startsAt, start)))
    .orderBy(asc(events.startsAt))
    .limit(limit);
}

export async function listPublicEvents(filters: {
  year?: number;
  community?: string;
  type?: string;
  status?: string;
  theme?: string;
}) {
  const conditions = [];
  if (filters.year) {
    const period = yearPeriod(filters.year);
    const bounds = periodBounds(period.from, period.to);
    conditions.push(gte(events.startsAt, bounds.from), lt(events.startsAt, bounds.toExclusive));
  }
  if (filters.community) conditions.push(eq(communities.slug, filters.community));
  if (filters.type && (EVENT_TYPES as readonly string[]).includes(filters.type)) {
    conditions.push(eq(events.type, filters.type as EventType));
  }
  if (filters.status && (EVENT_STATUSES as readonly string[]).includes(filters.status)) {
    conditions.push(eq(events.status, filters.status as EventStatus));
  }
  if (filters.theme && isTheme(filters.theme)) {
    conditions.push(sql`${filters.theme} = any(${communities.themes})`);
  }
  const rows = await db()
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      startsAt: events.startsAt,
      location: events.location,
      type: events.type,
      status: events.status,
      communityName: communities.name,
      communitySlug: communities.slug,
      themes: communities.themes,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(events.startsAt))
    .limit(200);
  const counts = await participationCounts(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, participantCount: publicCount(counts.get(row.id) ?? 0) }));
}

export async function getPublicEvent(slug: string) {
  const [row] = await db()
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      location: events.location,
      type: events.type,
      description: events.description,
      status: events.status,
      photoUrls: events.photoUrls,
      communityName: communities.name,
      communitySlug: communities.slug,
      themes: communities.themes,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(eq(events.slug, slug))
    .limit(1);
  if (!row) return null;
  const counts = await participationCounts([row.id]);
  return { ...row, participantCount: publicCount(counts.get(row.id) ?? 0) };
}

export async function getEventByCheckinCode(code: string) {
  const [row] = await db()
    .select({
      id: events.id,
      title: events.title,
      startsAt: events.startsAt,
      location: events.location,
      status: events.status,
      communityName: communities.name,
      checkinCode: events.checkinCode,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(eq(events.checkinCode, code))
    .limit(1);
  return row ?? null;
}

export async function listManageableCommunities(user: SessionUser) {
  if (user.role === "ADMIN_INSTITUT") return listPublicCommunities({});
  if (!user.communityId) return [];
  return db().select().from(communities).where(eq(communities.id, user.communityId));
}

export async function getCommunityForEdit(user: SessionUser, id: string) {
  const [community] = await db().select().from(communities).where(eq(communities.id, id)).limit(1);
  if (!community || !canManageEvent(user, community.id)) return null;
  const people = await db().select().from(referents).where(eq(referents.communityId, id));
  const [account] = await db()
    .select({ name: users.name, email: users.email })
    .from(users)
    .where(and(eq(users.communityId, id), eq(users.role, "RESPONSABLE_COMMUNAUTE")))
    .limit(1);
  return { community, referents: people, account: account ?? null };
}

export async function listManageableEvents(user: SessionUser) {
  const conditions = [];
  if (user.role === "RESPONSABLE_COMMUNAUTE") {
    if (!user.communityId) return [];
    conditions.push(eq(events.communityId, user.communityId));
  } else if (user.role !== "ADMIN_INSTITUT") {
    return [];
  }
  const rows = await db()
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      startsAt: events.startsAt,
      location: events.location,
      type: events.type,
      status: events.status,
      checkinCode: events.checkinCode,
      communityId: events.communityId,
      communityName: communities.name,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(events.startsAt));
  const counts = await participationCounts(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, participantCount: counts.get(row.id) ?? 0 }));
}

export async function getEventForManage(user: SessionUser, id: string) {
  const [row] = await db()
    .select({
      id: events.id,
      communityId: events.communityId,
      title: events.title,
      slug: events.slug,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      location: events.location,
      type: events.type,
      description: events.description,
      status: events.status,
      report: events.report,
      photoUrls: events.photoUrls,
      checkinCode: events.checkinCode,
      communityName: communities.name,
      communitySlug: communities.slug,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(eq(events.id, id))
    .limit(1);
  if (!row || !canManageEvent(user, row.communityId)) return null;
  const counts = await participationCounts([row.id]);
  return { ...row, participantCount: counts.get(row.id) ?? 0 };
}

export async function listParticipants(user: SessionUser, eventId: string) {
  const event = await getEventForManage(user, eventId);
  if (!event) return null;
  const rows = await db()
    .select({
      id: participations.id,
      fullName: participations.fullName,
      email: participations.email,
      ageRange: participations.ageRange,
      gender: participations.gender,
      commune: participations.commune,
      createdAt: participations.createdAt,
    })
    .from(participations)
    .where(eq(participations.eventId, eventId))
    .orderBy(desc(participations.createdAt));
  return { event, rows };
}

export async function listConventionsFor(user: SessionUser) {
  const scope = conventionScope(user);
  if (scope === "none") return [];
  return db()
    .select({
      id: conventions.id,
      communityId: conventions.communityId,
      communityName: communities.name,
      object: conventions.object,
      signedAt: conventions.signedAt,
      expiresAt: conventions.expiresAt,
      pdfUrl: conventions.pdfUrl,
      updatedAt: conventions.updatedAt,
    })
    .from(conventions)
    .innerJoin(communities, eq(conventions.communityId, communities.id))
    .where(scope === "all" ? undefined : eq(conventions.communityId, scope))
    .orderBy(asc(conventions.expiresAt));
}

export async function getConventionFor(user: SessionUser, id: string) {
  const [row] = await db()
    .select({
      id: conventions.id,
      communityId: conventions.communityId,
      communityName: communities.name,
      object: conventions.object,
      signedAt: conventions.signedAt,
      expiresAt: conventions.expiresAt,
      pdfUrl: conventions.pdfUrl,
      updatedAt: conventions.updatedAt,
      createdAt: conventions.createdAt,
    })
    .from(conventions)
    .innerJoin(communities, eq(conventions.communityId, communities.id))
    .where(eq(conventions.id, id))
    .limit(1);
  if (!row || conventionAccess(user, row.communityId) === "none") return null;
  const history = await db()
    .select({
      id: conventionRevisions.id,
      summary: conventionRevisions.summary,
      createdAt: conventionRevisions.createdAt,
      editorName: users.name,
    })
    .from(conventionRevisions)
    .leftJoin(users, eq(conventionRevisions.editorId, users.id))
    .where(eq(conventionRevisions.conventionId, id))
    .orderBy(desc(conventionRevisions.createdAt));
  return { ...row, history };
}

export async function listUsers() {
  return db()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      communityId: users.communityId,
      communityName: communities.name,
      createdAt: users.createdAt,
    })
    .from(users)
    .leftJoin(communities, eq(users.communityId, communities.id))
    .orderBy(asc(users.name));
}

export async function getUserForAdmin(id: string) {
  const [row] = await db()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      communityId: users.communityId,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return row ?? null;
}

export async function listAudit(cursor?: string) {
  const conditions = [];
  if (cursor && !Number.isNaN(Date.parse(cursor))) {
    conditions.push(lt(auditLogs.createdAt, new Date(cursor)));
  }
  const rows = await db()
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
      actorName: users.name,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(auditLogs.createdAt))
    .limit(81);
  const hasMore = rows.length > 80;
  const page = rows.slice(0, 80);
  return { rows: page, next: hasMore ? page[page.length - 1]?.createdAt.toISOString() ?? null : null };
}

export async function getBilan(id: string) {
  const [row] = await db().select().from(bilans).where(eq(bilans.id, id)).limit(1);
  return row ?? null;
}

export async function listTodayEvents(communityId?: string) {
  const day = calendarDay(new Date());
  const conditions = [sql`(${events.startsAt} at time zone 'Africa/Lome')::date = ${day}::date`];
  if (communityId) conditions.push(eq(events.communityId, communityId));
  const rows = await db()
    .select({
      id: events.id,
      title: events.title,
      startsAt: events.startsAt,
      location: events.location,
      status: events.status,
      communityName: communities.name,
      checkinCode: events.checkinCode,
    })
    .from(events)
    .innerJoin(communities, eq(events.communityId, communities.id))
    .where(and(...conditions))
    .orderBy(asc(events.startsAt));
  const counts = await participationCounts(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, participantCount: counts.get(row.id) ?? 0 }));
}

export async function sitemapEntries() {
  const communityRows = await db().select({ slug: communities.slug, updatedAt: communities.updatedAt }).from(communities);
  const eventRows = await db().select({ slug: events.slug, updatedAt: events.updatedAt }).from(events);
  return { communityRows, eventRows };
}

async function participationCounts(ids: string[]) {
  const map = new Map<string, number>();
  if (ids.length === 0) return map;
  const grouped = await db()
    .select({ eventId: participations.eventId, n: sql<number>`count(*)::int` })
    .from(participations)
    .where(inArray(participations.eventId, ids))
    .groupBy(participations.eventId);
  for (const row of grouped) map.set(row.eventId, Number(row.n));
  return map;
}

function publicCount(count: number) {
  return count > 0 && count < 5 ? null : count;
}
