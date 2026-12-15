import Link from "next/link";
import { ButtonLink, PageTitle } from "@/components/ui";
import { ConventionBadge } from "@/components/status";
import { Flash } from "@/components/flash";
import { listConventionsFor } from "@/lib/data";
import { conventionStatus } from "@/lib/convention-status";
import { formatMediumDate } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { one } from "@/lib/utils";

export const metadata = { title: "Conventions" };

export default async function ConventionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const settings = await getSettings();
  const rows = (await listConventionsFor(user))
    .map((row) => ({ ...row, state: conventionStatus(row.expiresAt, new Date(), settings.alertDays) }))
    .sort((a, b) => rank(a.state) - rank(b.state) || a.expiresAt.getTime() - b.expiresAt.getTime());
  const renew = rows.filter((row) => row.state === "a_renouveler").length;
  const expired = rows.filter((row) => row.state === "expiree").length;
  return (
    <div>
      <PageTitle title="Registre des conventions">
        {user.role === "ADMIN_INSTITUT" ? <ButtonLink href="/espace/conventions/nouvelle">Nouvelle convention</ButtonLink> : null}
      </PageTitle>
      <div className="mt-4">
        <Flash ok={one((await searchParams).ok)} erreur={one((await searchParams).erreur)} />
      </div>
      {user.role !== "ADMIN_INSTITUT" ? (
        <p className="mb-4 text-sm text-muted">Vous voyez uniquement les conventions de votre communauté, en lecture.</p>
      ) : null}
      {renew + expired > 0 ? (
        <p className="mb-4 rounded-lg bg-ochre-soft px-4 py-3 text-sm text-ochre">
          {renew} à renouveler (moins de {settings.alertDays} jours), {expired} expirée(s).
        </p>
      ) : null}
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Communauté</th>
              <th className="px-4 py-3 font-medium">Objet</th>
              <th className="px-4 py-3 font-medium">Signature</th>
              <th className="px-4 py-3 font-medium">Échéance</th>
              <th className="px-4 py-3 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-4 py-3">{row.communityName}</td>
                <td className="px-4 py-3">
                  <Link href={`/espace/conventions/${row.id}`} className="text-ift">
                    {row.object}
                  </Link>
                </td>
                <td className="px-4 py-3">{formatMediumDate(row.signedAt)}</td>
                <td className="px-4 py-3">{formatMediumDate(row.expiresAt)}</td>
                <td className="px-4 py-3">
                  <ConventionBadge state={row.state} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function rank(state: string) {
  if (state === "expiree") return 0;
  if (state === "a_renouveler") return 1;
  return 2;
}
