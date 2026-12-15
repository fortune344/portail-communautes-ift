import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { one } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Supprimer ma présence", robots: { index: false, follow: false } };

export default async function DeletionPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const query = await searchParams;
  const ok = one(query.ok);
  const erreur = one(query.erreur);
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="font-display text-4xl">Supprimer une présence</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Cette page ne montre pas votre nom. Si le code est valide, la ligne correspondante est effacée, y compris le
        courriel éventuel. L'action est journalisée sans vos coordonnées.
      </p>
      <div className="mt-6">
        <Flash erreur={erreur} ok={ok} />
      </div>
      {ok === "supprime" ? null : (
        <form action="/api/suppression" method="post" className="mt-6 space-y-4 rounded-xl border border-line bg-white p-5">
          <input type="hidden" name="code" value={code} />
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input type="checkbox" name="confirmer" value="oui" required className="mt-1" />
            Je confirme la suppression définitive de la présence liée à ce code.
          </label>
          <SubmitButton variant="danger" pendingLabel="Suppression…">
            Supprimer ma présence
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
