import { notFound } from "next/navigation";
import { UserForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { getUserForAdmin, listPublicCommunities } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Modifier un compte" };

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const user = await getUserForAdmin((await params).id);
  if (!user) notFound();
  const communities = await listPublicCommunities({});
  return (
    <div className="max-w-xl">
      <PageTitle title={user.name} />
      <p className="mt-2 text-sm text-muted">Après un changement de rôle, la personne doit se reconnecter.</p>
      <div className="mt-6">
        <Flash erreur={one((await searchParams).erreur)} ok={one((await searchParams).ok)} />
        <UserForm mode="edit" user={user} communities={communities.map((community) => ({ id: community.id, name: community.name }))} />
      </div>
    </div>
  );
}
