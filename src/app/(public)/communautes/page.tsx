import Link from "next/link";
import { DatabaseMessage, EmptyState, Monogram, PageTitle } from "@/components/ui";
import { CommunityStatusBadge } from "@/components/status";
import { THEMES } from "@/lib/constants";
import { listPublicCommunities } from "@/lib/data";
import { one } from "@/lib/utils";

export const revalidate = 120;

export const metadata = { title: "Communautés" };

export default async function CommunitiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const params = await searchParams;
  const theme = one(params.theme);
  const q = one(params.q);
  const communities = await listPublicCommunities({ theme, q });
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle eyebrow="Annuaire" title="Les communautés accompagnées" />
      <form className="mt-6 flex flex-col gap-3 sm:flex-row" method="get">
        <label className="sr-only" htmlFor="q">
          Recherche
        </label>
        <input id="q" name="q" defaultValue={q} placeholder="Nom de la communauté" className="min-h-11 flex-1 rounded-md border border-line px-3" />
        <label className="sr-only" htmlFor="theme">
          Thématique
        </label>
        <select id="theme" name="theme" defaultValue={theme ?? ""} className="min-h-11 rounded-md border border-line bg-white px-3">
          <option value="">Toutes les thématiques</option>
          {THEMES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button className="min-h-11 rounded-md bg-ift px-4 text-sm font-medium text-white" type="submit">
          Filtrer
        </button>
      </form>
      {communities.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="Aucune communauté">
            <p>Aucun résultat pour ces filtres.</p>
            <Link href="/communautes" className="mt-3 inline-block text-ift">
              Réinitialiser
            </Link>
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {communities.map((community) => (
            <li key={community.id} className="rounded-xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-start gap-4">
                <Monogram name={community.name} />
                <div>
                  <CommunityStatusBadge status={community.status} />
                  <h2 className="mt-2 font-display text-2xl">
                    <Link href={`/communautes/${community.slug}`} className="hover:text-ift" prefetch={false}>
                      {community.name}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{community.description}</p>
                  <p className="mt-3 text-xs text-muted">{community.themes.join(" · ")}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
