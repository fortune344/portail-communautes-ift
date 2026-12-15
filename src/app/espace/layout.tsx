import { EspaceNav } from "@/components/espace-nav";
import { SkipLink } from "@/components/shell";
import { listConventionsFor } from "@/lib/data";
import { conventionStatus } from "@/lib/convention-status";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function EspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const settings = await getSettings();
  const conventions = await listConventionsFor(user);
  const alerts = conventions.filter((row) => conventionStatus(row.expiresAt, new Date(), settings.alertDays) !== "active").length;
  const admin = user.role === "ADMIN_INSTITUT";
  const links = [
    { href: "/espace", label: "Tableau de bord" },
    { href: "/espace/communautes", label: "Communautés" },
    { href: "/espace/evenements", label: "Événements" },
    { href: "/espace/conventions", label: "Conventions", badge: alerts },
    { href: "/espace/parametres", label: "Paramètres" },
  ];
  if (admin) {
    links.splice(4, 0, { href: "/espace/bilan", label: "Bilan" }, { href: "/espace/notion", label: "Notion" }, { href: "/espace/utilisateurs", label: "Comptes" }, { href: "/espace/audit", label: "Journal" });
  }
  return (
    <>
      <SkipLink />
      <EspaceNav links={links} name={user.name ?? "Compte"} roleLabel={admin ? "Admin Institut" : "Responsable"} />
      <main id="contenu" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </>
  );
}
