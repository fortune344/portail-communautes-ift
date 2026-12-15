import Link from "next/link";
import { notFound } from "next/navigation";
import { DatabaseMessage } from "@/components/ui";
import { getEventByCheckinCode } from "@/lib/data";
import { one } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Présence enregistrée", robots: { index: false, follow: false } };

export default async function ThanksPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!process.env.DATABASE_URL) return <DatabaseMessage />;
  const { code } = await params;
  const event = await getEventByCheckinCode(code);
  if (!event) notFound();
  const token = one((await searchParams).jeton);
  const deletionCode = token && /^[A-Za-z0-9_-]{16,128}$/.test(token) ? token : null;
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-pine">C'est noté</p>
      <h1 className="mt-2 font-display text-4xl">Votre présence est enregistrée</h1>
      <p className="mt-3 text-muted">{event.title}</p>
      {deletionCode ? (
        <div className="mt-6 rounded-xl border border-line bg-white p-5">
          <p className="text-sm">Conservez ce code. Il permet de supprimer votre présence, sans compte.</p>
          <p className="mt-3 break-all font-mono text-sm">{deletionCode}</p>
          <Link href={`/suppression/${deletionCode}`} className="mt-4 inline-block text-sm text-ift">
            Ouvrir la page de suppression
          </Link>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Si vous venez d'émarger, le code de suppression était affiché sur la page précédente.</p>
      )}
    </div>
  );
}
