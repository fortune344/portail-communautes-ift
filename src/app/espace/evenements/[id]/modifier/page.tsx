import { notFound } from "next/navigation";
import { EventForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { PageTitle } from "@/components/ui";
import { getEventForManage, listManageableCommunities } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Modifier l'événement" };

export default async function EditEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const event = await getEventForManage(user, id);
  if (!event) notFound();
  const communities = await listManageableCommunities(user);
  return (
    <div className="max-w-3xl">
      <PageTitle title="Modifier l'événement" />
      <div className="mt-6">
        <Flash erreur={one((await searchParams).erreur)} />
        <EventForm
          mode="edit"
          event={event}
          communities={communities.map((community) => ({ id: community.id, name: community.name }))}
          lockedCommunityId={user.role === "RESPONSABLE_COMMUNAUTE" ? user.communityId : null}
        />
      </div>
    </div>
  );
}
