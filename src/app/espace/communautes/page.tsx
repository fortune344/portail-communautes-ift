import Link from "next/link";
import { ButtonLink, PageTitle } from "@/components/ui";
import { CommunityStatusBadge } from "@/components/status";
import { listManageableCommunities } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Communautés" };

export default async function ManageCommunitiesPage() {
  const user = await requireUser();
  const communities = await listManageableCommunities(user);
  return (
    <div>
      <PageTitle title="Communautés">
        {user.role === "ADMIN_INSTITUT" ? <ButtonLink href="/espace/communautes/nouvelle">Nouvelle communauté</ButtonLink> : null}
      </PageTitle>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {communities.map((community) => (
          <li key={community.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
            <div>
              <p className="font-medium">{community.name}</p>
              <p className="text-sm text-muted">{community.themes.join(" · ")}</p>
            </div>
            <div className="flex items-center gap-3">
              <CommunityStatusBadge status={community.status} />
              <Link href={`/espace/communautes/${community.id}`} className="text-sm text-ift">
                Modifier
              </Link>
              <Link href={`/communautes/${community.slug}`} className="text-sm text-muted">
                Vitrine
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
