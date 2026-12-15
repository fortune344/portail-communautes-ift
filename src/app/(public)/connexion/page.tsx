import { redirect } from "next/navigation";
import { login } from "@/lib/actions/auth";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/ui";
import { auth } from "@/auth";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { one } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Connexion", robots: { index: false, follow: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
  if (session?.user?.id) redirect("/espace");
  const params = await searchParams;
  const erreur = one(params.erreur) ?? (one(params.error) === "CredentialsSignin" ? "identifiants" : undefined);
  const showHints = process.env.DEMO_HINTS !== "false";
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-4xl">Connexion</h1>
      <p className="mt-2 text-sm text-muted">Réservé aux comptes de l'Institut et aux responsables de communauté.</p>
      <div className="mt-6">
        <Flash erreur={erreur} />
      </div>
      <form action={login} className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <TextField label="Courriel" name="email" type="email" required autoComplete="username" />
        <TextField label="Mot de passe" name="password" type="password" required autoComplete="current-password" />
        <SubmitButton pendingLabel="Connexion…">Entrer</SubmitButton>
      </form>
      {showHints ? (
        <aside className="mt-6 rounded-xl border border-dashed border-line p-4 text-sm">
          <p className="font-medium">Comptes de démonstration</p>
          <ul className="mt-2 space-y-2 text-muted">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <span className="text-ink">{account.label}</span>
                <br />
                {account.email} · {account.password}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs">Le visiteur n'a pas de compte : l'annuaire et la frise sont publics. Retirez ces indications en production (DEMO_HINTS=false).</p>
        </aside>
      ) : null}
    </div>
  );
}
