import { AGE_LABELS, type AgeRange } from "@/lib/constants";
import { eachMonth, formatLongDate, formatMonthLabel, isoToNoon } from "@/lib/dates";

export type MonthPoint = { month: string; label: string; events: number; participations: number | null };
export type ThemePoint = { theme: string; events: number; participations: number | null };
export type AgePoint = { key: string; label: string; count: number | null };
export type CommunityPoint = { name: string; events: number; participations: number | null };

export type ImpactStats = {
  from: string;
  to: string;
  communitiesActive: number;
  eventsRealized: number;
  eventsPlanned: number;
  eventsCancelled: number;
  participations: number;
  uniqueParticipants: number;
  womenCount: number;
  genderedCount: number;
  womenPercent: number | null;
  ages: AgePoint[];
  themes: ThemePoint[];
  monthly: MonthPoint[];
  topCommunities: CommunityPoint[];
  topCommunes: { commune: string; count: number | null }[];
  conventions: { active: number; renew: number; expired: number };
  communitiesWithoutConvention: string[];
};

export function fillMonths(
  from: string,
  to: string,
  rows: { month: string; events: number; participations: number }[],
): { month: string; label: string; events: number; participations: number }[] {
  const byMonth = new Map(rows.map((row) => [row.month, row]));
  return eachMonth(from, to).map((month) => {
    const row = byMonth.get(month);
    return {
      month,
      label: formatMonthLabel(month),
      events: row?.events ?? 0,
      participations: row?.participations ?? 0,
    };
  });
}

export function womenRatio(women: number, gendered: number) {
  if (gendered <= 0) return null;
  return Math.round((women / gendered) * 1000) / 10;
}

export function redactCount(count: number, precise: boolean, threshold = 5) {
  if (precise) return count;
  if (count > 0 && count < threshold) return null;
  return count;
}

export function periodLabel(from: string, to: string) {
  return `du ${formatLongDate(isoToNoon(from))} au ${formatLongDate(isoToNoon(to))}`;
}

export function ageLabel(key: string) {
  return AGE_LABELS[key as AgeRange] ?? key;
}
