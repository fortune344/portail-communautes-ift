import { addIsoDays, calendarDay } from "@/lib/dates";

export type ConventionState = "active" | "a_renouveler" | "expiree";

/**
 * Expirée : la date du jour est passée.
 * À renouveler : l'échéance est dans strictement moins de `thresholdDays` jours (30 par défaut).
 * Active : échéance aujourd'hui + 30 jours ou plus.
 */
export function conventionStatus(expiresAt: Date, now = new Date(), thresholdDays = 30): ConventionState {
  const today = calendarDay(now);
  const expiry = calendarDay(expiresAt);
  if (expiry < today) return "expiree";
  const limit = addIsoDays(today, thresholdDays);
  if (expiry < limit) return "a_renouveler";
  return "active";
}

export const CONVENTION_STATUS_LABEL: Record<ConventionState, string> = {
  active: "Active",
  a_renouveler: "À renouveler",
  expiree: "Expirée",
};
