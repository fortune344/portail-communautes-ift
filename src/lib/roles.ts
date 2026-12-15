export const ROLES = ["ADMIN_INSTITUT", "RESPONSABLE_COMMUNAUTE"] as const;
export type Role = (typeof ROLES)[number];

export type SessionUser = {
  id: string;
  role: Role;
  communityId: string | null;
  name?: string | null;
  email?: string | null;
};

export const ADMIN_PREFIXES = [
  "/espace/bilan",
  "/espace/utilisateurs",
  "/espace/audit",
  "/espace/notion",
  "/espace/conventions/nouvelle",
  "/espace/communautes/nouvelle",
] as const;

export function isRole(value: unknown): value is Role {
  return value === "ADMIN_INSTITUT" || value === "RESPONSABLE_COMMUNAUTE";
}

export function isAdminPath(pathname: string) {
  return ADMIN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function isAdmin(user: Pick<SessionUser, "role"> | null | undefined) {
  return user?.role === "ADMIN_INSTITUT";
}
