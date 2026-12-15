import { CommunityForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Nouvelle communauté" };

export default async function NewCommunityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  return (
    <div>
      <PageTitle title="Nouvelle communauté" />
      <div className="mt-6 max-w-3xl">
        <Flash erreur={one((await searchParams).erreur)} />
        <CommunityForm mode="create" canEditIdentity />
      </div>
    </div>
  );
}
