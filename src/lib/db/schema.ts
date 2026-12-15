import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["ADMIN_INSTITUT", "RESPONSABLE_COMMUNAUTE"]);
export const communityStatus = pgEnum("community_status", ["active", "veille"]);
export const eventType = pgEnum("event_type", ["atelier", "meetup", "formation", "hackathon", "conference", "autre"]);
export const eventStatus = pgEnum("event_status", ["prevu", "realise", "annule"]);
export const ageRange = pgEnum("age_range", ["15_17", "18_24", "25_34", "35_44", "45_plus"]);
export const gender = pgEnum("gender", ["femme", "homme", "autre"]);

export const communities = pgTable(
  "communities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull(),
    themes: text("themes").array().notNull(),
    website: text("website"),
    linkedin: text("linkedin"),
    facebook: text("facebook"),
    status: communityStatus("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("communities_status_idx").on(table.status)],
);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull(),
    communityId: uuid("community_id").references(() => communities.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("users_community_idx").on(table.communityId)],
);

export const referents = pgTable(
  "referents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    roleTitle: text("role_title"),
    email: text("email"),
    phone: text("phone"),
  },
  (table) => [index("referents_community_idx").on(table.communityId)],
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    location: text("location").notNull(),
    type: eventType("type").notNull(),
    description: text("description").notNull(),
    status: eventStatus("status").notNull().default("prevu"),
    report: text("report"),
    photoUrls: text("photo_urls")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    checkinCode: text("checkin_code").notNull().unique(),
    notionPageId: text("notion_page_id").unique(),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("events_community_idx").on(table.communityId), index("events_starts_idx").on(table.startsAt)],
);

export const participations = pgTable(
  "participations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    email: text("email"),
    emailHash: text("email_hash"),
    ageRange: ageRange("age_range").notNull(),
    gender: gender("gender"),
    commune: text("commune").notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    consentText: text("consent_text").notNull(),
    deletionHash: text("deletion_hash").notNull().unique(),
    cookieHash: text("cookie_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("participations_event_idx").on(table.eventId),
    index("participations_email_hash_idx").on(table.emailHash),
    uniqueIndex("participations_event_email_uidx")
      .on(table.eventId, table.emailHash)
      .where(sql`${table.emailHash} is not null`),
    uniqueIndex("participations_event_cookie_uidx")
      .on(table.eventId, table.cookieHash)
      .where(sql`${table.cookieHash} is not null`),
  ],
);

export const conventions = pgTable(
  "conventions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "restrict" }),
    object: text("object").notNull(),
    signedAt: timestamp("signed_at", { withTimezone: true }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    pdfUrl: text("pdf_url"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("conventions_community_idx").on(table.communityId), index("conventions_expires_idx").on(table.expiresAt)],
);

export const conventionRevisions = pgTable(
  "convention_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conventionId: uuid("convention_id")
      .notNull()
      .references(() => conventions.id, { onDelete: "cascade" }),
    editorId: uuid("editor_id").references(() => users.id, { onDelete: "set null" }),
    summary: text("summary").notNull(),
    snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("convention_revisions_convention_idx").on(table.conventionId)],
);

export const bilans = pgTable("bilans", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
  periodEnd: timestamp("period_end", { withTimezone: true }).notNull(),
  content: jsonb("content").$type<Record<string, unknown>>().notNull(),
  source: text("source").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("audit_logs_created_idx").on(table.createdAt)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
