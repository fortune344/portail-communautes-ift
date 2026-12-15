import Link from "next/link";
import { ButtonLink, PageTitle } from "@/components/ui";
import { listUsers } from "@/lib/data";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Comptes" };

const ROLE_LABEL = { ADMIN_INSTITUT: "Admin Institut", RESPONSABLE_COMMUNAUTE: "Responsable" };

export default async function UsersPage() {
  await requireAdmin();
  const rows = await listUsers();
  return (
    <div>
      <PageTitle title="Comptes">
        <ButtonLink href="/espace/utilisateurs/nouveau">Nouveau compte</ButtonLink>
      </PageTitle>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
            <div>
              <p className="font-medium">{row.name}</p>
              <p className="text-sm text-muted">
                {row.email} · {ROLE_LABEL[row.role]}
                {row.communityName ? ` · ${row.communityName}` : ""}
              </p>
            </div>
            <Link href={`/espace/utilisateurs/${row.id}`} className="text-sm text-ift">
              Modifier
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
