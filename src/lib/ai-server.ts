import "server-only";
import { bilanFromStats, bilanPrompt, parseBilanContent, type BilanContent } from "@/lib/bilan";
import { withFallback } from "@/lib/fallback";
import type { ImpactStats } from "@/lib/impact";
import { parseReportText, reportFromNotes, reportPrompt, sanitizeNotes, type ReportContext } from "@/lib/report-text";

async function geminiText(prompt: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 1400 },
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!response.ok) return null;
  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  return text.trim() || null;
}

export async function draftBilan(stats: ImpactStats): Promise<{ content: BilanContent; source: "ia" | "gabarit" }> {
  if (stats.eventsRealized === 0 && stats.participations === 0) {
    return { content: bilanFromStats(stats), source: "gabarit" };
  }
  const draft = await withFallback({
    enabled: Boolean(process.env.GEMINI_API_KEY),
    run: async () => {
      const text = await geminiText(bilanPrompt(stats));
      if (!text) return null;
      return parseBilanContent(text);
    },
    fallback: () => bilanFromStats(stats),
  });
  return { content: draft.value, source: draft.source };
}

export async function draftReport(context: ReportContext) {
  const safe: ReportContext = { ...context, notes: sanitizeNotes(context.notes) };
  return withFallback({
    enabled: Boolean(process.env.GEMINI_API_KEY),
    run: async () => {
      const text = await geminiText(reportPrompt(safe));
      if (!text) return null;
      return parseReportText(text);
    },
    fallback: () => reportFromNotes(safe),
  });
}
