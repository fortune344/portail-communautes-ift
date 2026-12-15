import { EventForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { listManageableCommunities } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Nouvel événement" };

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const communities = await listManageableCommunities(user);
  return (
    <div className="max-w-3xl">
      <PageTitle title="Nouvel événement" />
      <div className="mt-6">
        <Flash erreur={one((await searchParams).erreur)} />
        <EventForm
          mode="create"
          communities={communities.map((community) => ({ id: community.id, name: community.name }))}
          lockedCommunityId={user.role === "RESPONSABLE_COMMUNAUTE" ? user.communityId : null}
        />
      </div>
    </div>
  );
}
