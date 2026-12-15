import { stripObviousPii } from "@/lib/utils";

export type ReportContext = {
  title: string;
  community: string;
  typeLabel: string;
  dateLabel: string;
  location: string;
  participantCount: number;
  notes: string;
};

export function sanitizeNotes(notes: string) {
  return stripObviousPii(notes).trim().slice(0, 4000);
}

export function reportFromNotes(context: ReportContext) {
  const notes = sanitizeNotes(context.notes);
  const lines = notes
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((line) => line.charAt(0).toUpperCase() + line.slice(1));

  const presence =
    context.participantCount > 1
      ? `${context.participantCount} présences ont été enregistrées.`
      : context.participantCount === 1
        ? "Une présence a été enregistrée."
        : "Aucune présence n'était encore enregistrée au moment de la rédaction.";

  const body = lines.length
    ? lines.map((line) => `– ${line.endsWith(".") ? line : `${line}.`}`).join("\n")
    : "– Aucun détail complémentaire n'a été saisi dans les notes.";

  return [
    `${context.title}`,
    "",
    `Événement ${context.typeLabel.toLowerCase()} organisé par ${context.community} le ${context.dateLabel}, à ${context.location}. ${presence}`,
    "",
    "Déroulement et points retenus",
    body,
    "",
    "Ce texte reprend les notes saisies, sans ajouter de fait. Relisez-le, complétez ce qui manque, puis enregistrez.",
  ].join("\n");
}

export function reportPrompt(context: ReportContext) {
  return [
    "Tu mets en forme un compte rendu d'événement en français pour l'Institut français du Togo.",
    "À partir des notes ci-dessous uniquement. N'invente aucun participant, aucun chiffre, aucun partenaire.",
    "Si les notes contiennent un nom de personne, ne le répète pas.",
    "Réponds uniquement avec un JSON : {\"texte\":\"compte rendu en paragraphes séparés par des sauts de ligne\"}.",
    `Titre : ${context.title}`,
    `Communauté : ${context.community}`,
    `Type : ${context.typeLabel}`,
    `Date : ${context.dateLabel}`,
    `Lieu : ${context.location}`,
    `Nombre de présences (déjà agrégé) : ${context.participantCount}`,
    "Notes :",
    context.notes || "(aucune note)",
  ].join("\n");
}

export function parseReportText(raw: string) {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  try {
    const data = JSON.parse(cleaned) as { texte?: unknown };
    if (typeof data.texte !== "string") return null;
    const texte = data.texte.trim();
    return texte.length > 0 ? texte : null;
  } catch {
    return null;
  }
}
