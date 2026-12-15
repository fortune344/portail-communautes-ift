"use server";

import { redirect } from "next/navigation";
import { draftReport } from "@/lib/ai-server";
import { EVENT_TYPE_LABELS } from "@/lib/constants";
import { getEventForManage } from "@/lib/data";
import { formatLongDate } from "@/lib/dates";
import { saveReport } from "@/lib/mutations";
import { requireUser } from "@/lib/session";

export type ReportState = {
  text: string;
  source: "ia" | "gabarit" | null;
  error: string | null;
};

export async function proposeReport(_previous: ReportState, formData: FormData): Promise<ReportState> {
  const user = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");
  const event = await getEventForManage(user, eventId);
  if (!event) return { text: "", source: null, error: "Vous ne pouvez pas modifier cet événement." };
  const notes = String(formData.get("notes") ?? "");
  const draft = await draftReport({
    title: event.title,
    community: event.communityName,
    typeLabel: EVENT_TYPE_LABELS[event.type],
    dateLabel: formatLongDate(event.startsAt),
    location: event.location,
    participantCount: event.participantCount,
    notes,
  });
  return { text: draft.value, source: draft.source, error: null };
}

export async function saveReportAction(formData: FormData) {
  const user = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");
  const result = await saveReport(user, eventId, String(formData.get("report") ?? ""));
  if (!result.ok) redirect(`/espace/evenements/${eventId}/compte-rendu?erreur=${result.error}`);
  redirect(`/espace/evenements/${eventId}?ok=rapport`);
}
