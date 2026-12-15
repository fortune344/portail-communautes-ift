import "server-only";
import bcrypt from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { auditRow } from "@/lib/audit";
import { canManageEvent } from "@/lib/authz";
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
import { isoToNoon } from "@/lib/dates";
import { newToken } from "@/lib/hash";
import type { CommunityInput, ConventionInput, EventInput, UserInput } from "@/lib/parsers";
import type { SessionUser } from "@/lib/roles";
import { saveSetting } from "@/lib/settings";
import { isUniqueViolation, slugify } from "@/lib/utils";
import type { BilanContent } from "@/lib/bilan";

type Fail = { ok: false; error: string };
type Ok<T> = { ok: true } & T;

function database() {
  return getDb();
}

async function uniqueSlug(base: string, kind: "community" | "event") {
  const root = base || "element";
  let slug = root;
  for (let index = 2; index < 40; index += 1) {
    const [found] =
      kind === "community"
        ? await database().select({ id: communities.id }).from(communities).where(eq(communities.slug, slug)).limit(1)
        : await database().select({ id: events.id }).from(events).where(eq(events.slug, slug)).limit(1);
    if (!found) return slug;
    slug = `${root}-${index}`;
  }
  return `${root}-${newToken(4).toLowerCase()}`;
}

function checkinCode() {
  return newToken(8)
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 8)
    .toUpperCase();
}

export async function createCommunity(user: SessionUser, input: CommunityInput): Promise<Ok<{ id: string }> | Fail> {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  const slug = await uniqueSlug(slugify(input.name), "community");
  const id = await database().transaction(async (tx) => {
    const [created] = await tx
      .insert(communities)
      .values({
        name: input.name,
        slug,
        description: input.description,
        themes: input.themes,
        website: input.website || null,
        linkedin: input.linkedin || null,
        facebook: input.facebook || null,
        status: input.status,
      })
      .returning({ id: communities.id });
    await tx.insert(referents).values(
      input.referents.map((referent) => ({
        communityId: created.id,
        name: referent.name,
        roleTitle: referent.roleTitle || null,
        email: referent.email || null,
        phone: referent.phone || null,
      })),
    );
    return created.id;
  });
  return { ok: true, id };
}

export async function updateCommunity(
  user: SessionUser,
  id: string,
  input: CommunityInput,
): Promise<Ok<{ id: string }> | Fail> {
  const [current] = await database().select().from(communities).where(eq(communities.id, id)).limit(1);
  if (!current || !canManageEvent(user, current.id)) return { ok: false, error: "acces" };
  const admin = user.role === "ADMIN_INSTITUT";
  await database().transaction(async (tx) => {
    await tx
      .update(communities)
      .set({
        name: admin ? input.name : current.name,
        description: input.description,
        themes: input.themes,
        website: input.website || null,
        linkedin: input.linkedin || null,
        facebook: input.facebook || null,
        status: admin ? input.status : current.status,
        updatedAt: new Date(),
      })
      .where(eq(communities.id, id));
    await tx.delete(referents).where(eq(referents.communityId, id));
    await tx.insert(referents).values(
      input.referents.map((referent) => ({
        communityId: id,
        name: referent.name,
        roleTitle: referent.roleTitle || null,
        email: referent.email || null,
        phone: referent.phone || null,
      })),
    );
  });
  return { ok: true, id };
}

export async function createEvent(user: SessionUser, input: EventInput): Promise<Ok<{ id: string }> | Fail> {
  if (user.role === "RESPONSABLE_COMMUNAUTE" && input.communityId !== user.communityId) {
    return { ok: false, error: "acces" };
  }
  if (user.role !== "ADMIN_INSTITUT" && user.role !== "RESPONSABLE_COMMUNAUTE") return { ok: false, error: "acces" };
  const [community] = await database().select({ id: communities.id }).from(communities).where(eq(communities.id, input.communityId)).limit(1);
  if (!community) return { ok: false, error: "formulaire" };
  const day = input.startsAt.toISOString().slice(0, 10);
  const slug = await uniqueSlug(slugify(`${input.title}-${day}`), "event");
  const [created] = await database()
    .insert(events)
    .values({
      communityId: input.communityId,
      title: input.title,
      slug,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      location: input.location,
      type: input.type,
      description: input.description,
      status: input.status,
      photoUrls: input.photoUrls,
      checkinCode: checkinCode(),
      createdBy: user.id,
    })
    .returning({ id: events.id });
  return { ok: true, id: created.id };
}

export async function updateEvent(user: SessionUser, id: string, input: EventInput): Promise<Ok<{ id: string }> | Fail> {
  const [current] = await database().select().from(events).where(eq(events.id, id)).limit(1);
  if (!current || !canManageEvent(user, current.communityId)) return { ok: false, error: "acces" };
  if (user.role !== "ADMIN_INSTITUT" && input.communityId !== current.communityId) {
    return { ok: false, error: "acces" };
  }
  await database()
    .update(events)
    .set({
      communityId: user.role === "ADMIN_INSTITUT" ? input.communityId : current.communityId,
      title: input.title,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      location: input.location,
      type: input.type,
      description: input.description,
      status: input.status,
      photoUrls: input.photoUrls,
      updatedAt: new Date(),
    })
    .where(eq(events.id, id));
  return { ok: true, id };
}

export async function deleteEvent(user: SessionUser, id: string, confirmed: boolean): Promise<Ok<{ id: string }> | Fail> {
  if (!confirmed) return { ok: false, error: "formulaire" };
  const [current] = await database().select().from(events).where(eq(events.id, id)).limit(1);
  if (!current || !canManageEvent(user, current.communityId)) return { ok: false, error: "acces" };
  await database().transaction(async (tx) => {
    const [countRow] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(participations)
      .where(eq(participations.eventId, id));
    await tx.delete(events).where(eq(events.id, id));
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "EVENEMENT_SUPPRESSION",
        entityType: "event",
        entityId: id,
        metadata: { participations: Number(countRow?.n ?? 0) },
      }),
    );
  });
  return { ok: true, id };
}

export async function saveReport(user: SessionUser, eventId: string, report: string): Promise<Ok<{ id: string }> | Fail> {
  const [current] = await database().select().from(events).where(eq(events.id, eventId)).limit(1);
  if (!current || !canManageEvent(user, current.communityId)) return { ok: false, error: "acces" };
  const text = report.trim();
  if (text.length > 8000) return { ok: false, error: "formulaire" };
  await database()
    .update(events)
    .set({ report: text || null, updatedAt: new Date() })
    .where(eq(events.id, eventId));
  return { ok: true, id: eventId };
}

function conventionSnapshot(row: {
  communityId: string;
  object: string;
  signedAt: Date;
  expiresAt: Date;
  pdfUrl: string | null;
}) {
  return {
    communityId: row.communityId,
    object: row.object,
    signedAt: row.signedAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    pdfUrl: row.pdfUrl,
  };
}

export async function createConvention(user: SessionUser, input: ConventionInput): Promise<Ok<{ id: string }> | Fail> {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  const [community] = await database().select({ id: communities.id }).from(communities).where(eq(communities.id, input.communityId)).limit(1);
  if (!community) return { ok: false, error: "formulaire" };
  const signedAt = isoToNoon(input.signedAt);
  const expiresAt = isoToNoon(input.expiresAt);
  const id = await database().transaction(async (tx) => {
    const [created] = await tx
      .insert(conventions)
      .values({
        communityId: input.communityId,
        object: input.object,
        signedAt,
        expiresAt,
        pdfUrl: input.pdfUrl || null,
        createdBy: user.id,
      })
      .returning();
    await tx.insert(conventionRevisions).values({
      conventionId: created.id,
      editorId: user.id,
      summary: "Création",
      snapshot: conventionSnapshot(created),
    });
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "CONVENTION_CREATION",
        entityType: "convention",
        entityId: created.id,
        metadata: { communityId: input.communityId },
      }),
    );
    return created.id;
  });
  return { ok: true, id };
}

export async function updateConvention(
  user: SessionUser,
  id: string,
  input: ConventionInput,
): Promise<Ok<{ id: string }> | Fail> {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  const [current] = await database().select().from(conventions).where(eq(conventions.id, id)).limit(1);
  if (!current) return { ok: false, error: "introuvable" };
  const signedAt = isoToNoon(input.signedAt);
  const expiresAt = isoToNoon(input.expiresAt);
  await database().transaction(async (tx) => {
    await tx.insert(conventionRevisions).values({
      conventionId: id,
      editorId: user.id,
      summary: "Modification",
      snapshot: conventionSnapshot(current),
    });
    await tx
      .update(conventions)
      .set({
        communityId: input.communityId,
        object: input.object,
        signedAt,
        expiresAt,
        pdfUrl: input.pdfUrl || null,
        updatedAt: new Date(),
      })
      .where(eq(conventions.id, id));
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "CONVENTION_MODIFICATION",
        entityType: "convention",
        entityId: id,
        metadata: { fields: ["communityId", "object", "signedAt", "expiresAt", "pdfUrl"] },
      }),
    );
  });
  return { ok: true, id };
}

export async function deleteConvention(user: SessionUser, id: string, confirmed: boolean): Promise<Ok<{ id: string }> | Fail> {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  if (!confirmed) return { ok: false, error: "formulaire" };
  const [current] = await database().select({ id: conventions.id }).from(conventions).where(eq(conventions.id, id)).limit(1);
  if (!current) return { ok: false, error: "introuvable" };
  await database().transaction(async (tx) => {
    await tx.delete(conventions).where(eq(conventions.id, id));
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "CONVENTION_SUPPRESSION",
        entityType: "convention",
        entityId: id,
      }),
    );
  });
  return { ok: true, id };
}

async function adminCount(exceptId?: string) {
  const [row] = await database()
    .select({ n: sql<number>`count(*)::int` })
    .from(users)
    .where(exceptId ? and(eq(users.role, "ADMIN_INSTITUT"), sql`${users.id} <> ${exceptId}`) : eq(users.role, "ADMIN_INSTITUT"));
  return Number(row?.n ?? 0);
}

export async function createUser(actor: SessionUser, input: UserInput): Promise<Ok<{ id: string }> | Fail> {
  if (actor.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  const communityId = input.role === "RESPONSABLE_COMMUNAUTE" ? input.communityId : null;
  if (communityId) {
    const [community] = await database().select({ id: communities.id }).from(communities).where(eq(communities.id, communityId)).limit(1);
    if (!community) return { ok: false, error: "communaute" };
  }
  const passwordHash = await bcrypt.hash(input.password, 10);
  try {
    const [created] = await database()
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        communityId,
      })
      .returning({ id: users.id });
    await database().insert(auditLogs).values(
      auditRow({
        actorId: actor.id,
        action: "UTILISATEUR_CREATION",
        entityType: "user",
        entityId: created.id,
        metadata: { role: input.role },
      }),
    );
    return { ok: true, id: created.id };
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, error: "doublon" };
    throw error;
  }
}

export async function updateUser(actor: SessionUser, id: string, input: UserInput): Promise<Ok<{ id: string }> | Fail> {
  if (actor.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  const [current] = await database().select().from(users).where(eq(users.id, id)).limit(1);
  if (!current) return { ok: false, error: "introuvable" };
  if (current.role === "ADMIN_INSTITUT" && input.role !== "ADMIN_INSTITUT") {
    const remaining = await adminCount(current.id);
    if (remaining < 1) return { ok: false, error: "dernier_admin" };
  }
  const communityId = input.role === "RESPONSABLE_COMMUNAUTE" ? input.communityId : null;
  if (communityId) {
    const [community] = await database().select({ id: communities.id }).from(communities).where(eq(communities.id, communityId)).limit(1);
    if (!community) return { ok: false, error: "communaute" };
  }
  const [emailOwner] = await database().select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (emailOwner && emailOwner.id !== id) return { ok: false, error: "doublon" };
  const passwordHash = input.password ? await bcrypt.hash(input.password, 10) : current.passwordHash;
  await database().transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        name: input.name,
        email: input.email,
        role: input.role,
        communityId,
        passwordHash,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
    if (current.role !== input.role || current.communityId !== communityId) {
      await tx.insert(auditLogs).values(
        auditRow({
          actorId: actor.id,
          action: "ROLE_CHANGEMENT",
          entityType: "user",
          entityId: id,
          metadata: { from: current.role, to: input.role },
        }),
      );
    }
    if (input.password) {
      await tx.insert(auditLogs).values(
        auditRow({
          actorId: actor.id,
          action: "MOT_DE_PASSE_REINITIALISE",
          entityType: "user",
          entityId: id,
        }),
      );
    }
  });
  return { ok: true, id };
}

export async function updateOwnPassword(user: SessionUser, currentPassword: string, nextPassword: string): Promise<Ok<{ id: string }> | Fail> {
  const [row] = await database().select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!row) return { ok: false, error: "acces" };
  const matches = await bcrypt.compare(currentPassword, row.passwordHash);
  if (!matches) return { ok: false, error: "identifiants" };
  const passwordHash = await bcrypt.hash(nextPassword, 10);
  await database().transaction(async (tx) => {
    await tx.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, user.id));
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "MOT_DE_PASSE_REINITIALISE",
        entityType: "user",
        entityId: user.id,
      }),
    );
  });
  return { ok: true, id: user.id };
}

export async function saveInstitutionSettings(
  user: SessionUser,
  input: { institutionName: string; alertDays: number },
): Promise<Ok<{ id: string }> | Fail> {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  await saveSetting("institution_name", input.institutionName);
  await saveSetting("alert_days", String(input.alertDays));
  return { ok: true, id: "settings" };
}

export async function deleteParticipant(user: SessionUser, id: string, confirmed: boolean): Promise<Ok<{ eventId: string }> | Fail> {
  if (!confirmed) return { ok: false, error: "formulaire" };
  const [row] = await database()
    .select({ id: participations.id, eventId: participations.eventId, communityId: events.communityId })
    .from(participations)
    .innerJoin(events, eq(participations.eventId, events.id))
    .where(eq(participations.id, id))
    .limit(1);
  if (!row || !canManageEvent(user, row.communityId)) return { ok: false, error: "acces" };
  await database().transaction(async (tx) => {
    await tx.delete(participations).where(eq(participations.id, id));
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "PARTICIPANT_SUPPRESSION",
        entityType: "participation",
        entityId: id,
        metadata: { eventId: row.eventId },
      }),
    );
  });
  return { ok: true, eventId: row.eventId };
}

export async function createBilan(
  user: SessionUser,
  from: Date,
  to: Date,
  content: BilanContent,
  source: "ia" | "gabarit",
): Promise<Ok<{ id: string }> | Fail> {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false, error: "acces" };
  const [created] = await database().transaction(async (tx) => {
    const inserted = await tx
      .insert(bilans)
      .values({
        authorId: user.id,
        periodStart: from,
        periodEnd: to,
        content,
        source,
      })
      .returning({ id: bilans.id });
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "BILAN_GENERATION",
        entityType: "bilan",
        entityId: inserted[0].id,
        metadata: { source },
      }),
    );
    return inserted;
  });
  return { ok: true, id: created.id };
}

export async function logExport(user: SessionUser, metadata: Record<string, unknown>) {
  if (user.role !== "ADMIN_INSTITUT") return { ok: false as const, error: "acces" };
  await database().insert(auditLogs).values(
    auditRow({
      actorId: user.id,
      action: "EXPORT_DONNEES",
      entityType: "stats",
      metadata,
    }),
  );
  return { ok: true as const };
}
