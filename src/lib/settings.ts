import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";

export async function getSettings() {
  const rows = await getDb().select().from(settings);
  const map = new Map(rows.map((row) => [row.key, row.value]));
  const alert = Number(map.get("alert_days") ?? "30");
  let notionLast: {
    ok: boolean;
    created: number;
    updated: number;
    skipped: number;
    message: string;
    at: string;
  } | null = null;
  const raw = map.get("notion_last_sync");
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as {
        ok?: boolean;
        created?: number;
        updated?: number;
        skipped?: number;
        message?: string;
        at?: string;
      };
      if (typeof parsed.message === "string" && typeof parsed.at === "string") {
        notionLast = {
          ok: Boolean(parsed.ok),
          created: Number(parsed.created ?? 0),
          updated: Number(parsed.updated ?? 0),
          skipped: Number(parsed.skipped ?? 0),
          message: parsed.message.replace(/<[^>]*>/g, "").slice(0, 500),
          at: parsed.at,
        };
      }
    } catch {
      notionLast = null;
    }
  }
  return {
    institutionName: map.get("institution_name") || "Institut français du Togo",
    alertDays: Number.isFinite(alert) ? Math.min(180, Math.max(1, Math.round(alert))) : 30,
    notionLast,
  };
}

export async function saveSetting(key: string, value: string) {
  await getDb()
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}
