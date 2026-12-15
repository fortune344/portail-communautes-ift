"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <h1 className="font-display text-4xl">Une erreur est survenue</h1>
      <p className="mt-3 text-muted">Le portail n'a pas pu afficher cette page. Vous pouvez réessayer.</p>
      <button type="button" onClick={reset} className="mt-6 min-h-11 rounded-md bg-ift px-4 text-sm text-white">
        Réessayer
      </button>
    </div>
  );
}
