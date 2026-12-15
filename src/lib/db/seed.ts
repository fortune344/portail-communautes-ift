import bcrypt from "bcryptjs";
import { config as loadEnv } from "dotenv";
import { auditRow } from "@/lib/audit";

loadEnv();
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import {
  DEMO_COMMUNES,
  DEMO_COMMUNITIES,
  DEMO_CONVENTIONS,
  DEMO_EVENTS,
  FIRST_NAMES_F,
  FIRST_NAMES_M,
  LAST_NAMES,
} from "@/lib/db/demo-data";
import { closeDb, getDb, getSql } from "@/lib/db";
import {
  auditLogs,
  communities,
  conventionRevisions,
  conventions,
  events,
  participations,
  referents,
  settings,
  users,
} from "@/lib/db/schema";
import { addIsoDays, calendarDay, isoToNoon } from "@/lib/dates";
import { hashEmail, hashSecret, newToken } from "@/lib/hash";
import { slugify } from "@/lib/utils";

type Identity = {
  index: number;
  fullName: string;
  gender: "femme" | "homme" | null;
  ageRange: "15_17" | "18_24" | "25_34" | "35_44" | "45_plus";
  commune: string;
  email: string | null;
  emailHash: string | null;
};

function mulberry32(seed: number) {
  let state = seed;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function ageFor(random: () => number, youngBias: boolean) {
  const roll = random();
  if (youngBias) {
    if (roll < 0.45) return "15_17" as const;
    if (roll < 0.85) return "18_24" as const;
    return "25_34" as const;
  }
  if (roll < 0.08) return "15_17" as const;
  if (roll < 0.46) return "18_24" as const;
  if (roll < 0.82) return "25_34" as const;
  if (roll < 0.95) return "35_44" as const;
  return "45_plus" as const;
}

function reportText(title: string, location: string, index: number) {
  const variants = [
    `La séance « ${title} » s'est tenue à ${location}. Le groupe a alterné un temps d'explication et des exercices. Les questions ont porté sur la mise en pratique. Une suite est proposée.`,
    `« ${title} » a réuni la communauté à ${location}. Après une introduction courte, le temps principal a été consacré aux cas apportés par les personnes présentes. Les supports restent dans le cadre de la communauté.`,
    `L'événement « ${title} » s'est déroulé comme prévu à ${location}. Le format a été jugé clair. Plusieurs personnes ont demandé un niveau plus avancé pour la prochaine édition.`,
  ];
  return variants[index % variants.length];
}

function atOffset(offset: number, hour: number) {
  const day = addIsoDays(calendarDay(new Date()), offset);
  return new Date(`${day}T${String(hour).padStart(2, "0")}:00:00.000Z`);
}

export async function runSeed(options: { force: boolean }) {
  const database = getDb();
  const existing = await database.select({ id: users.id }).from(users).limit(1);
  if (existing.length > 0 && !options.force) {
    return {
      ok: true,
      skipped: true,
      message: "La base contient déjà des comptes. Aucune donnée n'a été écrasée. Utilisez npm run db:reset pour repartir de la démonstration.",
    };
  }

  if (options.force) {
    await getSql()`truncate table participations, convention_revisions, conventions, events, referents, bilans, audit_logs, users, communities, settings restart identity cascade`;
  }

  const passwordHashes = await Promise.all(DEMO_ACCOUNTS.map((account) => bcrypt.hash(account.password, 10)));
  const random = mulberry32(20261215);
  const identities: Identity[] = Array.from({ length: 240 }, (_, index) => {
    const roll = random();
    const gender = roll < 0.46 ? "femme" : roll < 0.94 ? "homme" : null;
    const firstPool = gender === "homme" ? FIRST_NAMES_M : FIRST_NAMES_F;
    const fullName = `${firstPool[index % firstPool.length]} ${LAST_NAMES[index % LAST_NAMES.length]}`;
    const withEmail = random() < 0.78;
    const email = withEmail ? `${slugify(fullName)}.${index}@demo.invalid` : null;
    return {
      index,
      fullName,
      gender,
      ageRange: ageFor(random, index % 5 === 0),
      commune: DEMO_COMMUNES[Math.floor(random() * DEMO_COMMUNES.length)],
      email,
      emailHash: email ? hashEmail(email) : null,
    };
  });

  const summary = await database.transaction(async (tx) => {
    const insertedCommunities = await tx
      .insert(communities)
      .values(
        DEMO_COMMUNITIES.map((community) => ({
          name: community.name,
          slug: community.slug,
          description: community.description,
          themes: community.themes,
          website: community.website || null,
          linkedin: community.linkedin || null,
          facebook: community.facebook || null,
          status: community.status,
        })),
      )
      .returning();
    const communityBySlug = new Map(insertedCommunities.map((community) => [community.slug, community]));

    await tx.insert(referents).values(
      DEMO_COMMUNITIES.flatMap((community) =>
        community.referents.map((referent) => ({
          communityId: communityBySlug.get(community.slug)!.id,
          name: referent.name,
          roleTitle: referent.roleTitle,
          email: referent.email || null,
          phone: referent.phone || null,
        })),
      ),
    );

    const insertedUsers = await tx
      .insert(users)
      .values(
        DEMO_ACCOUNTS.map((account, index) => ({
          name: account.name,
          email: account.email,
          passwordHash: passwordHashes[index],
          role: account.role,
          communityId: account.community ? communityBySlug.get(account.community)!.id : null,
        })),
      )
      .returning();
    const admin = insertedUsers.find((user) => user.email === "admin@ift-demo.tg")!;

    const eventRows = DEMO_EVENTS.map((event, index) => {
      const startsAt = atOffset(event.dayOffset, event.hour);
      const status = event.cancel ? "annule" : event.dayOffset < 0 ? "realise" : "prevu";
      return {
        event,
        index,
        startsAt,
        status: status as "annule" | "realise" | "prevu",
        communityId: communityBySlug.get(event.community)!.id,
      };
    });

    const insertedEvents = await tx
      .insert(events)
      .values(
        eventRows.map((row) => ({
          communityId: row.communityId,
          title: row.event.title,
          slug: `${slugify(row.event.title)}-${calendarDay(row.startsAt)}`,
          startsAt: row.startsAt,
          endsAt: new Date(row.startsAt.getTime() + 2 * 60 * 60 * 1000),
          location: row.event.location,
          type: row.event.type,
          description: row.event.summary,
          status: row.status,
          report: row.status === "realise" && row.event.report !== false ? reportText(row.event.title, row.event.location, row.index) : null,
          photoUrls: row.event.photos ? [`/visuels/couverture-${(row.index % 3) + 1}.svg`] : [],
          checkinCode: `IFT${String(row.index + 1).padStart(2, "0")}${newToken(2).replace(/[^a-zA-Z0-9]/g, "X").slice(0, 2).toUpperCase()}`,
          createdBy: admin.id,
          createdAt: row.startsAt,
        })),
      )
      .returning();

    const attended = insertedEvents
      .map((event, index) => ({ event, source: eventRows[index] }))
      .filter((row) => row.source.status === "realise" || row.source.event.dayOffset === 0);
    const weights = attended.map((row) => {
      if (row.source.event.type === "hackathon") return 22;
      if (row.source.event.type === "conference") return 18;
      if (row.source.event.type === "formation") return 16;
      if (row.source.event.type === "atelier") return 14;
      return 11;
    });
    const weightSum = weights.reduce((total, weight) => total + weight, 0);
    const counts = weights.map((weight) => Math.max(8, Math.round((weight / weightSum) * 400)));
    let drift = 400 - counts.reduce((total, count) => total + count, 0);
    for (let index = 0; drift !== 0 && index < 500; index += 1) {
      const cursor = index % counts.length;
      if (drift > 0) {
        counts[cursor] += 1;
        drift -= 1;
      } else if (counts[cursor] > 6) {
        counts[cursor] -= 1;
        drift += 1;
      }
    }

    const participationRows = attended.flatMap((row, eventIndex) => {
      const preferred =
        row.source.event.community === "women-in-data-togo"
          ? identities.filter((identity) => identity.gender === "femme")
          : row.source.event.community === "robotique-junior-lome"
            ? identities.filter((identity) => identity.ageRange === "15_17" || identity.ageRange === "18_24")
            : identities;
      const ratio = row.source.event.community === "women-in-data-togo" ? 0.78 : row.source.event.community === "robotique-junior-lome" ? 0.7 : 0;
      const target = counts[eventIndex];
      const chosen: Identity[] = [];
      const used = new Set<number>();
      const take = (pool: Identity[], size: number) => {
        for (const identity of shuffle(pool, random)) {
          if (chosen.length >= size || used.has(identity.index)) continue;
          used.add(identity.index);
          chosen.push(identity);
        }
      };
      take(preferred, Math.min(preferred.length, Math.round(target * ratio) || target));
      take(identities, target);
      return chosen.slice(0, target).map((identity) => ({
        eventId: row.event.id,
        fullName: identity.fullName,
        email: identity.email,
        emailHash: identity.emailHash,
        ageRange: identity.ageRange,
        gender: identity.gender,
        commune: identity.commune,
        consentAt: new Date(row.event.startsAt.getTime() + 20 * 60 * 1000),
        consentText:
          "J'accepte que l'Institut français du Togo enregistre ma présence à cet événement (nom, commune, tranche d'âge, et courriel si je le fournis) afin de mesurer l'impact de ses actions auprès de la jeunesse, conformément à la loi togolaise n° 2019-014 relative à la protection des données à caractère personnel et au RGPD. Ces données ne sont pas publiées. Je peux demander leur suppression à tout moment grâce au code qui me sera remis.",
        deletionHash: hashSecret(newToken(18)),
        createdAt: new Date(row.event.startsAt.getTime() + 25 * 60 * 1000),
      }));
    });

    for (let index = 0; index < participationRows.length; index += 80) {
      await tx.insert(participations).values(participationRows.slice(index, index + 80));
    }

    const insertedConventions = await tx
      .insert(conventions)
      .values(
        DEMO_CONVENTIONS.map((convention) => ({
          communityId: communityBySlug.get(convention.community)!.id,
          object: convention.object,
          signedAt: isoToNoon(addIsoDays(calendarDay(new Date()), convention.signedOffset)),
          expiresAt: isoToNoon(addIsoDays(calendarDay(new Date()), convention.expiresOffset)),
          pdfUrl: convention.pdf ? "/documents/specimen-convention.pdf" : null,
          createdBy: admin.id,
        })),
      )
      .returning();

    await tx.insert(conventionRevisions).values(
      insertedConventions.map((convention) => ({
        conventionId: convention.id,
        editorId: admin.id,
        summary: "Création du registre de démonstration",
        snapshot: {
          communityId: convention.communityId,
          object: convention.object,
          signedAt: convention.signedAt.toISOString(),
          expiresAt: convention.expiresAt.toISOString(),
          pdfUrl: convention.pdfUrl,
        },
        createdAt: convention.signedAt,
      })),
    );

    await tx.insert(settings).values([
      { key: "institution_name", value: "Institut français du Togo" },
      { key: "alert_days", value: "30" },
    ]);

    await tx.insert(auditLogs).values([
      auditRow({
        actorId: admin.id,
        action: "SEED_INITIALISATION",
        entityType: "database",
        metadata: {
          communautes: insertedCommunities.length,
          evenements: insertedEvents.length,
          participations: participationRows.length,
          conventions: insertedConventions.length,
        },
      }),
      ...insertedConventions.map((convention) =>
        auditRow({
          actorId: admin.id,
          action: "CONVENTION_CREATION",
          entityType: "convention",
          entityId: convention.id,
          metadata: { origin: "demonstration" },
        }),
      ),
    ]);

    const uniquePeople = new Set(participationRows.map((row) => row.emailHash ?? `${row.eventId}:${row.fullName}`)).size;
    return {
      communautes: insertedCommunities.length,
      evenements: insertedEvents.length,
      participations: participationRows.length,
      personnesUniques: uniquePeople,
      conventions: insertedConventions.length,
    };
  });

  return { ok: true, skipped: false, message: "Données de démonstration chargées.", ...summary };
}

const entry = process.argv[1]?.replaceAll("\\", "/");
if (entry?.endsWith("/src/lib/db/seed.ts")) {
  runSeed({ force: process.argv.includes("--force") })
    .then(async (result) => {
      console.log(JSON.stringify(result, null, 2));
      await closeDb();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error(error);
      await closeDb();
      process.exit(1);
    });
}
