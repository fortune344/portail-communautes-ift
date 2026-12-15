import { formatNumber, formatPercent } from "@/lib/dates";
import type { ImpactStats } from "@/lib/impact";
import { periodLabel } from "@/lib/impact";

export type BilanContent = {
  synthese: string;
  chiffres: string[];
  faits: string[];
  communautes: string[];
  recommandations: string[];
};

function sentenceCount(count: number, singular: string, plural: string) {
  return `${formatNumber(count)} ${count > 1 ? plural : singular}`;
}

export function bilanFromStats(stats: ImpactStats): BilanContent {
  const period = periodLabel(stats.from, stats.to);
  const women =
    stats.womenPercent === null
      ? "La part des femmes n'est pas calculée : trop peu de personnes ont renseigné leur genre."
      : `Parmi les personnes ayant indiqué leur genre, ${formatPercent(stats.womenPercent)} sont des femmes.`;
  const top = stats.topCommunities[0];

  const synthese = top
    ? `Sur la période ${period}, l'Institut français du Togo suit ${sentenceCount(stats.communitiesActive, "communauté active", "communautés actives")}. ${sentenceCount(stats.eventsRealized, "événement a été réalisé", "événements ont été réalisés")}, réunissant ${sentenceCount(stats.participations, "participation", "participations")}, soit ${sentenceCount(stats.uniqueParticipants, "personne unique", "personnes uniques")}. ${women} ${top.name} rassemble le plus de présences sur la période.`
    : `Sur la période ${period}, aucun événement réalisé n'est encore enregistré dans le portail. Les indicateurs d'impact apparaîtront avec les premières présences émargées.`;

  const chiffres = [
    `${formatNumber(stats.communitiesActive)} communautés actives au moment de la rédaction.`,
    `${formatNumber(stats.eventsRealized)} événements réalisés, ${formatNumber(stats.eventsPlanned)} encore prévus et ${formatNumber(stats.eventsCancelled)} annulés sur la période.`,
    `${formatNumber(stats.participations)} participations, ${formatNumber(stats.uniqueParticipants)} personnes uniques (un même courriel sur plusieurs événements ne compte qu'une fois ; une présence sans courriel compte séparément).`,
    women,
    `${formatNumber(stats.conventions.active)} conventions actives, ${formatNumber(stats.conventions.renew)} à renouveler (moins de 30 jours) et ${formatNumber(stats.conventions.expired)} expirées.`,
  ];

  const faits: string[] = [];
  const busiest = [...stats.monthly].sort((a, b) => (b.participations ?? 0) - (a.participations ?? 0))[0];
  if (busiest && (busiest.participations ?? 0) > 0) {
    faits.push(
      `Le mois le plus fréquenté est ${busiest.label} (${formatNumber(busiest.participations ?? 0)} participations).`,
    );
  }
  const topTheme = stats.themes[0];
  if (topTheme && topTheme.events > 0) {
    faits.push(
      `La thématique la plus présente est « ${topTheme.theme} » (${formatNumber(topTheme.events)} événements réalisés).`,
    );
  }
  const topAge = [...stats.ages].sort((a, b) => (b.count ?? 0) - (a.count ?? 0))[0];
  if (topAge && (topAge.count ?? 0) > 0) {
    faits.push(`La tranche d'âge la plus représentée est ${topAge.label}.`);
  }
  if (stats.eventsCancelled > 0) {
    faits.push(
      `${sentenceCount(stats.eventsCancelled, "événement a été annulé", "événements ont été annulés")} sur la période : le chiffre mérite une phrase dans le rapport d'activité.`,
    );
  }
  if (faits.length === 0) {
    faits.push("Pas encore de fait marquant chiffré sur cette période.");
  }

  const communautes =
    stats.topCommunities.length > 0
      ? stats.topCommunities.map(
          (community) =>
            `${community.name} : ${formatNumber(community.events)} événements réalisés, ${formatNumber(community.participations ?? 0)} participations.`,
        )
      : ["Aucune communauté n'a d'événement réalisé sur la période."];

  const recommandations: string[] = [];
  if (stats.conventions.renew > 0) {
    recommandations.push(
      `Planifier le renouvellement de ${sentenceCount(stats.conventions.renew, "convention qui arrive à échéance", "conventions qui arrivent à échéance")} dans moins de 30 jours.`,
    );
  }
  if (stats.conventions.expired > 0) {
    recommandations.push(
      `Régulariser ${sentenceCount(stats.conventions.expired, "convention expirée", "conventions expirées")} ou clôturer le partenariat par écrit.`,
    );
  }
  if (stats.communitiesWithoutConvention.length > 0) {
    recommandations.push(
      `Formaliser une convention avec ${stats.communitiesWithoutConvention.join(", ")}, aujourd'hui sans document de partenariat au registre.`,
    );
  }
  if (stats.womenPercent !== null && stats.womenPercent < 40) {
    recommandations.push(
      "La part des femmes reste sous 40 %. Renforcer les créneaux portés avec les communautés orientées inclusion et data.",
    );
  }
  if (stats.participations > 0 && stats.uniqueParticipants > 0 && stats.participations > stats.uniqueParticipants * 1.4) {
    recommandations.push(
      "Plusieurs personnes reviennent d'un événement à l'autre. Valoriser ce suivi dans le rapport, au-delà du seul nombre de présences.",
    );
  }
  recommandations.push(
    "Continuer d'émarger par QR le jour même : c'est ce qui rend le bilan vérifiable, plutôt qu'une estimation après coup.",
  );

  return { synthese, chiffres, faits, communautes, recommandations: recommandations.slice(0, 5) };
}

export function parseBilanContent(raw: string): BilanContent | null {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  try {
    const data = JSON.parse(cleaned) as Record<string, unknown>;
    const synthese = typeof data.synthese === "string" ? data.synthese.trim() : "";
    const chiffres = stringList(data.chiffres);
    const faits = stringList(data.faits);
    const communautes = stringList(data.communautes);
    const recommandations = stringList(data.recommandations);
    if (!synthese || chiffres.length === 0 || recommandations.length === 0) return null;
    return { synthese, chiffres, faits, communautes, recommandations };
  } catch {
    return null;
  }
}

function stringList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim());
}

export function bilanPrompt(stats: ImpactStats) {
  return [
    "Tu rédiges un bilan d'activité en français pour l'Institut français du Togo.",
    "Utilise UNIQUEMENT les chiffres du JSON. N'invente aucun nombre, aucun événement, aucun nom de personne.",
    "Les noms de communautés sont des organisations, tu peux les citer. N'écris aucun nom de personne.",
    "Réponds uniquement avec un objet JSON valide, sans texte autour, de la forme :",
    '{"synthese":"paragraphe","chiffres":["..."],"faits":["..."],"communautes":["..."],"recommandations":["..."]}',
    "Ton institutionnel, clair, sans superlatifs vides. 4 à 6 chiffres, 3 faits, 3 à 5 recommandations actionnables.",
    JSON.stringify(stats),
  ].join("\n");
}
