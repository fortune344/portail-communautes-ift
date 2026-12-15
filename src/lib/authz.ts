import type { SessionUser } from "@/lib/roles";

export type ConventionAccess = "none" | "read" | "write";

/** Registre étanche : l'admin écrit, le responsable lit uniquement sa communauté. */
export function conventionAccess(
  user: Pick<SessionUser, "role" | "communityId"> | null | undefined,
  communityId: string,
): ConventionAccess {
  if (!user) return "none";
  if (user.role === "ADMIN_INSTITUT") return "write";
  if (user.role === "RESPONSABLE_COMMUNAUTE" && user.communityId && user.communityId === communityId) {
    return "read";
  }
  return "none";
}

/** "all" pour l'admin, l'identifiant de communauté pour un responsable, "none" sinon. */
export function conventionScope(
  user: Pick<SessionUser, "role" | "communityId"> | null | undefined,
): "all" | "none" | string {
  if (!user) return "none";
  if (user.role === "ADMIN_INSTITUT") return "all";
  if (user.role === "RESPONSABLE_COMMUNAUTE" && user.communityId) return user.communityId;
  return "none";
}

export function canManageEvent(
  user: Pick<SessionUser, "role" | "communityId"> | null | undefined,
  communityId: string,
) {
  if (!user) return false;
  if (user.role === "ADMIN_INSTITUT") return true;
  return user.role === "RESPONSABLE_COMMUNAUTE" && user.communityId === communityId;
}

export function canManageCommunity(
  user: Pick<SessionUser, "role" | "communityId"> | null | undefined,
  communityId: string,
) {
  return canManageEvent(user, communityId);
}
