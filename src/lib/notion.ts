import "server-only";
import { Client, isFullPage, type PageObjectResponse } from "@notionhq/client";
import type { QueryDataSourceResponse } from "@notionhq/client";
import { eq } from "drizzle-orm";
import { auditRow } from "@/lib/audit";
import { EVENT_TYPE_LABELS, type EventStatus, type EventType } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { auditLogs, communities, events } from "@/lib/db/schema";
import { newToken } from "@/lib/hash";
import type { SessionUser } from "@/lib/roles";
import { saveSetting } from "@/lib/settings";
import { slugify } from "@/lib/utils";

const TYPE_FROM_LABEL: Record<string, EventType> = {
  atelier: "atelier",
  meetup: "meetup",
  formation: "formation",
  hackathon: "hackathon",
  conférence: "conference",
  conference: "conference",
  autre: "autre",
};

const STATUS_FROM_LABEL: Record<string, EventStatus> = {
  prévu: "prevu",
  prevu: "prevu",
  réalisé: "realise",
  realise: "realise",
  annulé: "annule",
  annule: "annule",
};

type LooseProperty = {
  type?: string;
  title?: { plain_text?: string }[];
  rich_text?: { plain_text?: string }[];
  select?: { name?: string } | null;
  status?: { name?: string } | null;
  date?: { start?: string | null } | null;
};

export type NotionSyncResult = {
  ok: boolean;
  created: number;
  updated: number;
  skipped: number;
  message: string;
};

function plain(property: LooseProperty | undefined) {
  if (!property) return "";
  if (property.type === "title") return (property.title ?? []).map((item) => item.plain_text ?? "").join("").trim();
  if (property.type === "rich_text") return (property.rich_text ?? []).map((item) => item.plain_text ?? "").join("").trim();
  if (property.type === "select") return property.select?.name?.trim() ?? "";
  if (property.type === "status") return property.status?.name?.trim() ?? "";
  if (property.type === "date") return property.date?.start?.slice(0, 10) ?? "";
  return "";
}

function readProperty(properties: Record<string, unknown>, names: string[]) {
  const entries = Object.entries(properties);
  for (const name of names) {
    const found = entries.find(([key]) => key.trim().toLowerCase() === name.toLowerCase());
    if (found) return plain(found[1] as LooseProperty);
  }
  return "";
}

function cleanMessage(error: unknown) {
  if (error && typeof error === "object" && "status" in error) {
    const status = Number((error as { status?: number }).status);
    if (status === 401 || status === 403) {
      return "Notion a refusé le jeton. Vérifiez NOTION_TOKEN et que l'intégration est invitée sur la base.";
    }
    if (status === 404) {
      return "Base Notion introuvable. Vérifiez NOTION_DATABASE_ID et le partage de la page.";
    }
    return `Notion a répondu avec le code ${status}. La synchronisation est arrêtée, les données locales sont inchangées.`;
  }
  return "La synchronisation Notion a échoué. Réessayez dans un instant.";
}

async function resolveDataSourceId(notion: Client, id: string) {
  try {
    const database = (await notion.databases.retrieve({ database_id: id })) as { data_sources?: { id: string }[] };
    const dataSourceId = database.data_sources?.[0]?.id;
    if (dataSourceId) return dataSourceId;
  } catch {
    return id;
  }
  return id;
}

export async function syncNotion(user: SessionUser): Promise<NotionSyncResult> {
  if (user.role !== "ADMIN_INSTITUT") {
    return { ok: false, created: 0, updated: 0, skipped: 0, message: "Accès réservé à l'administration." };
  }
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) {
    const result = {
      ok: false,
      created: 0,
      updated: 0,
      skipped: 0,
      message: "Notion n'est pas configuré. Renseignez NOTION_TOKEN et NOTION_DATABASE_ID.",
    };
    await remember(result);
    return result;
  }

  try {
    const notion = new Client({ auth: token });
    const dataSourceId = await resolveDataSourceId(notion, databaseId);
    const pages: PageObjectResponse[] = [];
    let cursor: string | undefined;
    while (pages.length < 200) {
      const response = (await notion.dataSources.query({
        data_source_id: dataSourceId,
        start_cursor: cursor,
        page_size: 50,
        result_type: "page",
      })) as { results: unknown[]; has_more: boolean; next_cursor: string | null };
      for (const row of response.results) {
        if (isFullPage(row as QueryDataSourceResponse["results"][number])) pages.push(row as PageObjectResponse);
      }
      if (!response.has_more || !response.next_cursor) break;
      cursor = response.next_cursor;
    }

    const communityRows = await getDb().select({ id: communities.id, name: communities.name }).from(communities);
    const byName = new Map(communityRows.map((row) => [row.name.trim().toLowerCase(), row.id]));
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const page of pages) {
      const properties = page.properties as Record<string, unknown>;
      const title = readProperty(properties, ["Nom", "Name", "Titre"]);
      const date = readProperty(properties, ["Date"]);
      const communityName = readProperty(properties, ["Communauté", "Communaute"]);
      const typeLabel = readProperty(properties, ["Type"]).toLowerCase();
      const location = readProperty(properties, ["Lieu"]) || "Lieu à préciser";
      const description = readProperty(properties, ["Description"]) || "Importé depuis Notion.";
      const statusLabel = readProperty(properties, ["Statut"]).toLowerCase();
      const report = readProperty(properties, ["Compte rendu", "Compte-rendu"]);
      const communityId = byName.get(communityName.trim().toLowerCase());
      const eventType = TYPE_FROM_LABEL[typeLabel] ?? "autre";
      const status = STATUS_FROM_LABEL[statusLabel] ?? "prevu";
      if (!title || !/^\d{4}-\d{2}-\d{2}/.test(date) || !communityId) {
        skipped += 1;
        continue;
      }
      const startsAt = new Date(`${date.slice(0, 10)}T09:00:00.000Z`);
      if (Number.isNaN(startsAt.getTime())) {
        skipped += 1;
        continue;
      }
      const [existing] = await getDb().select().from(events).where(eq(events.notionPageId, page.id)).limit(1);
      if (existing) {
        await getDb()
          .update(events)
          .set({
            communityId,
            title: title.slice(0, 160),
            startsAt,
            location: location.slice(0, 200),
            type: eventType,
            description: description.slice(0, 4000),
            status,
            report: report ? report.slice(0, 8000) : existing.report,
            updatedAt: new Date(),
          })
          .where(eq(events.id, existing.id));
        updated += 1;
      } else {
        const slugBase = slugify(`${title}-${date.slice(0, 10)}`) || "evenement";
        await getDb().insert(events).values({
          communityId,
          title: title.slice(0, 160),
          slug: `${slugBase}-${newToken(3).toLowerCase()}`,
          startsAt,
          location: location.slice(0, 200),
          type: eventType,
          description: description.slice(0, 4000),
          status,
          report: report ? report.slice(0, 8000) : null,
          checkinCode: newToken(8).replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase(),
          notionPageId: page.id,
          createdBy: user.id,
        });
        created += 1;
      }
    }

    const result = {
      ok: true,
      created,
      updated,
      skipped,
      message: `${created} créé(s), ${updated} mis à jour, ${skipped} ignoré(s).`,
    };
    await getDb().insert(auditLogs).values(
      auditRow({
        actorId: user.id,
        action: "NOTION_SYNCHRONISATION",
        entityType: "notion",
        metadata: { created, updated, skipped },
      }),
    );
    await remember(result);
    return result;
  } catch (error) {
    console.error("notion_sync_failed");
    const result = { ok: false, created: 0, updated: 0, skipped: 0, message: cleanMessage(error) };
    await remember(result);
    return result;
  }
}

async function remember(result: NotionSyncResult) {
  await saveSetting(
    "notion_last_sync",
    JSON.stringify({ ...result, at: new Date().toISOString() }),
  );
}

export const NOTION_PROPERTY_GUIDE = Object.keys(EVENT_TYPE_LABELS);
