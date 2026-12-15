import Link from "next/link";
import { Mark } from "@/components/shell";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="flex justify-center">
        <Mark />
      </div>
      <h1 className="mt-6 font-display text-4xl">Page introuvable</h1>
      <p className="mt-3 text-muted">Ce lien ne correspond à rien, ou vous n'avez pas accès à cette fiche.</p>
      <Link href="/" className="mt-6 inline-block text-ift">
        Retour à l'accueil
      </Link>
    </div>
  );
}
