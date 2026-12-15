import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getConventionFor, getEventForManage, listConventionsFor } from "@/lib/data";
import { closeDb, getDb } from "@/lib/db";
import { events, participations, users } from "@/lib/db/schema";
import { calendarDay } from "@/lib/dates";
import { hashEmail } from "@/lib/hash";
import { updateConvention } from "@/lib/mutations";
import { registerPresence } from "@/lib/presence";
import type { SessionUser } from "@/lib/roles";

let ready = false;

beforeAll(async () => {
  if (!process.env.DATABASE_URL) return;
  try {
    const [admin] = await getDb().select({ id: users.id }).from(users).where(eq(users.email, "admin@ift-demo.tg")).limit(1);
    ready = Boolean(admin);
  } catch {
    ready = false;
  }
});

afterAll(async () => {
  if (process.env.DATABASE_URL) await closeDb();
});

function asUser(row: { id: string; role: SessionUser["role"]; communityId: string | null; name: string; email: string }): SessionUser {
  return row;
}

describe("accès réel aux conventions et à l'émargement", () => {
  it("cache les conventions des autres communautés et refuse leur modification", async () => {
    if (!process.env.DATABASE_URL) return;
    if (!ready) throw new Error("Lancez npm run db:setup avant les tests d'intégration.");
    const [adminRow] = await getDb().select().from(users).where(eq(users.email, "admin@ift-demo.tg")).limit(1);
    const [respRow] = await getDb().select().from(users).where(eq(users.email, "responsable@ift-demo.tg")).limit(1);
    const admin = asUser(adminRow);
    const responsable = asUser(respRow);
    const own = await listConventionsFor(responsable);
    const all = await listConventionsFor(admin);
    expect(own.length).toBeGreaterThan(0);
    expect(all.length).toBeGreaterThan(own.length);
    expect(own.every((row) => row.communityId === responsable.communityId)).toBe(true);
    const foreign = all.find((row) => row.communityId !== responsable.communityId);
    expect(foreign).toBeTruthy();
    expect(await getConventionFor(responsable, foreign!.id)).toBeNull();
    expect(await getConventionFor(admin, foreign!.id)).not.toBeNull();
    const before = foreign!.object;
    const denied = await updateConvention(responsable, foreign!.id, {
      communityId: responsable.communityId!,
      object: "Tentative de modification interdite",
      signedAt: "2026-01-01",
      expiresAt: "2027-01-01",
      pdfUrl: "",
    });
    expect(denied.ok).toBe(false);
    const after = await getConventionFor(admin, foreign!.id);
    expect(after?.object).toBe(before);
  });

  it("refuse l'événement d'une autre communauté", async () => {
    if (!ready) return;
    const [respRow] = await getDb().select().from(users).where(eq(users.email, "responsable@ift-demo.tg")).limit(1);
    const [other] = await getDb()
      .select({ id: events.id })
      .from(events)
      .where(sql`${events.communityId} <> ${respRow.communityId}`)
      .limit(1);
    expect(await getEventForManage(asUser(respRow), other.id)).toBeNull();
  });

  it("empêche un second émargement avec le même courriel et l'accepte sur un autre événement", async () => {
    if (!ready) return;
    const day = calendarDay(new Date());
    const [today] = await getDb()
      .select()
      .from(events)
      .where(sql`(${events.startsAt} at time zone 'Africa/Lome')::date = ${day}::date`);
    const [past] = await getDb().select().from(events).where(eq(events.status, "realise")).limit(1);
    expect(today).toBeTruthy();
    expect(past).toBeTruthy();
    const email = `presence.${Date.now()}@demo.invalid`;
    const input = {
      code: today.checkinCode,
      fullName: "Personne Test",
      email,
      ageRange: "25_34" as const,
      gender: null,
      commune: "Bè",
      consent: true,
    };
    const first = await registerPresence(input, null);
    expect(first.ok).toBe(true);
    const duplicate = await registerPresence(input, null);
    expect(duplicate).toMatchObject({ ok: false, error: "deja" });
    const elsewhere = await registerPresence({ ...input, code: past.checkinCode }, null, past.startsAt);
    expect(elsewhere.ok).toBe(true);
    const closed = await registerPresence(
      { ...input, email: `ferme.${Date.now()}@demo.invalid`, code: past.checkinCode },
      null,
    );
    expect(closed).toMatchObject({ ok: false, error: "ferme" });
    await getDb().delete(participations).where(eq(participations.emailHash, hashEmail(email)));
  });
});
