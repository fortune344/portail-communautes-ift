import { ConventionForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { listPublicCommunities } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Nouvelle convention" };

export default async function NewConventionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const communities = await listPublicCommunities({});
  return (
    <div className="max-w-3xl">
      <PageTitle title="Nouvelle convention" />
      <div className="mt-6">
        <Flash erreur={one((await searchParams).erreur)} />
        <ConventionForm mode="create" communities={communities.map((community) => ({ id: community.id, name: community.name }))} />
      </div>
    </div>
  );
}
