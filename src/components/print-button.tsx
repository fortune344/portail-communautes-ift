"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="no-print inline-flex min-h-11 items-center rounded-md bg-ift px-4 text-sm font-medium text-white">
      Imprimer ou enregistrer en PDF
    </button>
  );
}
