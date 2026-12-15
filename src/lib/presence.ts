import "server-only";
import { and, eq } from "drizzle-orm";
import { auditRow } from "@/lib/audit";
import { CONSENT_TEXT } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { auditLogs, events, participations } from "@/lib/db/schema";
import { isCheckInOpen } from "@/lib/dates";
import { hashEmail, hashSecret, newToken } from "@/lib/hash";
import type { PresenceInput } from "@/lib/parsers";
import { isDuplicatePresence } from "@/lib/presence-rules";

export type PresenceResult =
  | { ok: true; deletionCode: string; cookieToken: string; cookieName: string }
  | { ok: false; error: "ferme" | "annule" | "deja" | "introuvable" | "formulaire" };

export async function registerPresence(input: PresenceInput, cookieToken: string | null, now = new Date()): Promise<PresenceResult> {
  const [event] = await getDb()
    .select({ id: events.id, startsAt: events.startsAt, status: events.status, checkinCode: events.checkinCode })
    .from(events)
    .where(eq(events.checkinCode, input.code))
    .limit(1);
  if (!event) return { ok: false, error: "introuvable" };
  if (event.status === "annule") return { ok: false, error: "annule" };
  if (!isCheckInOpen(event.startsAt, now)) return { ok: false, error: "ferme" };

  const emailHash = input.email ? hashEmail(input.email) : null;
  const cookieHash = cookieToken ? hashSecret(cookieToken) : null;
  const existing = await getDb()
    .select({ emailHash: participations.emailHash, cookieHash: participations.cookieHash })
    .from(participations)
    .where(eq(participations.eventId, event.id));
  if (isDuplicatePresence(existing, { emailHash, cookieHash })) return { ok: false, error: "deja" };

  const deletionCode = newToken(18);
  const nextCookie = newToken(18);
  try {
    await getDb().insert(participations).values({
      eventId: event.id,
      fullName: input.fullName,
      email: input.email || null,
      emailHash,
      ageRange: input.ageRange,
      gender: input.gender,
      commune: input.commune,
      consentAt: now,
      consentText: CONSENT_TEXT,
      deletionHash: hashSecret(deletionCode),
      cookieHash: hashSecret(nextCookie),
    });
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String((error as { code?: string }).code) : "";
    if (code === "23505") return { ok: false, error: "deja" };
    throw error;
  }
  return { ok: true, deletionCode, cookieToken: nextCookie, cookieName: `ift_p_${input.code}` };
}

export async function deletePresenceByCode(code: string): Promise<{ ok: true } | { ok: false; error: "introuvable" }> {
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(code)) return { ok: false, error: "introuvable" };
  const deletionHash = hashSecret(code);
  const [row] = await getDb()
    .select({ id: participations.id, eventId: participations.eventId })
    .from(participations)
    .where(eq(participations.deletionHash, deletionHash))
    .limit(1);
  if (!row) return { ok: false, error: "introuvable" };
  await getDb().transaction(async (tx) => {
    await tx.delete(participations).where(and(eq(participations.id, row.id), eq(participations.deletionHash, deletionHash)));
    await tx.insert(auditLogs).values(
      auditRow({
        actorId: null,
        action: "PARTICIPANT_SUPPRESSION",
        entityType: "participation",
        entityId: row.id,
        metadata: { eventId: row.eventId, via: "code" },
      }),
    );
  });
  return { ok: true };
}
