import { notFound } from "next/navigation";
import { ConventionForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { getConventionFor, listPublicCommunities } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Modifier la convention" };

export default async function EditConventionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAdmin();
  const { id } = await params;
  const convention = await getConventionFor(user, id);
  if (!convention) notFound();
  const communities = await listPublicCommunities({});
  return (
    <div className="max-w-3xl">
      <PageTitle title="Modifier la convention" />
      <div className="mt-6">
        <Flash erreur={one((await searchParams).erreur)} />
        <ConventionForm mode="edit" convention={convention} communities={communities.map((community) => ({ id: community.id, name: community.name }))} />
      </div>
    </div>
  );
}
