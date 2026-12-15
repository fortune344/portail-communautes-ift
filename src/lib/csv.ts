import type { ImpactStats } from "@/lib/impact";

function cell(value: string | number | null) {
  const text = value === null ? "" : String(value);
  if (/[;"\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function statsToCsv(stats: ImpactStats) {
  const lines = ["section;cle;valeur"];
  const push = (section: string, key: string, value: string | number | null) => {
    lines.push([cell(section), cell(key), cell(value)].join(";"));
  };
  push("synthese", "debut", stats.from);
  push("synthese", "fin", stats.to);
  push("synthese", "communautes_actives", stats.communitiesActive);
  push("synthese", "evenements_realises", stats.eventsRealized);
  push("synthese", "evenements_prevus", stats.eventsPlanned);
  push("synthese", "evenements_annules", stats.eventsCancelled);
  push("synthese", "participations", stats.participations);
  push("synthese", "participants_uniques", stats.uniqueParticipants);
  push("synthese", "part_femmes", stats.womenPercent);
  push("conventions", "actives", stats.conventions.active);
  push("conventions", "a_renouveler", stats.conventions.renew);
  push("conventions", "expirees", stats.conventions.expired);
  for (const month of stats.monthly) push("mois", month.month, month.participations);
  for (const theme of stats.themes) push("thematique", theme.theme, theme.participations);
  for (const age of stats.ages) push("tranche_age", age.label, age.count);
  for (const community of stats.topCommunities) push("communaute", community.name, community.participations);
  return `\uFEFF${lines.join("\n")}\n`;
}
