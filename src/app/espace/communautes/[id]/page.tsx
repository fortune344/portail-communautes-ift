import { notFound } from "next/navigation";
import { CommunityForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { getCommunityForEdit } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Fiche communauté" };

export default async function EditCommunityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const data = await getCommunityForEdit(user, id);
  if (!data) notFound();
  return (
    <div>
      <PageTitle eyebrow={data.community.name} title="Fiche communauté" />
      {data.account ? (
        <p className="mt-3 text-sm text-muted">
          Compte responsable : {data.account.name} ({data.account.email})
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted">Aucun compte responsable n'est encore rattaché.</p>
      )}
      <div className="mt-6 max-w-3xl">
        <Flash erreur={one((await searchParams).erreur)} ok={one((await searchParams).ok)} />
        <CommunityForm
          mode="edit"
          canEditIdentity={user.role === "ADMIN_INSTITUT"}
          community={data.community}
          referents={data.referents}
        />
      </div>
    </div>
  );
}
