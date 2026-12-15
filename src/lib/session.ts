import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { isRole, type SessionUser } from "@/lib/roles";

export async function currentUser(): Promise<SessionUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const [row] = await getDb().select().from(users).where(eq(users.id, id)).limit(1);
  if (!row || !isRole(row.role)) return null;
  return {
    id: row.id,
    role: row.role,
    communityId: row.communityId,
    name: row.name,
    email: row.email,
  };
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN_INSTITUT") redirect("/espace?erreur=acces");
  return user;
}
