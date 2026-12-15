"use client";

import { useActionState } from "react";
import { proposeReport, saveReportAction, type ReportState } from "@/lib/actions/reports";
import { SubmitButton } from "@/components/submit-button";
import { fieldClass } from "@/components/ui";

const initial: ReportState = { text: "", source: null, error: null };

export function ReportAssistant({ eventId, initialText }: { eventId: string; initialText: string }) {
  const [state, action, pending] = useActionState(proposeReport, initial);
  const shown = state.text || initialText;
  const label =
    state.source === "ia"
      ? "Rédigé avec l'IA – à relire"
      : state.source === "gabarit"
        ? "Généré automatiquement à partir des données – à relire"
        : null;
  return (
    <div className="space-y-8">
      <form action={action} className="space-y-4">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="space-y-1.5">
          <label htmlFor="notes" className="block text-sm font-medium">
            Notes en vrac
          </label>
          <textarea id="notes" name="notes" rows={6} className={fieldClass} placeholder="Salle pleine, démo de Git, questions sur les branches, prochain atelier en janvier." />
          <p className="text-sm text-muted">
            N'écrivez pas de noms ni de coordonnées : ces notes peuvent être envoyées au service d'écriture pour être mises en forme. Les courriels et numéros détectés sont retirés avant l'envoi.
          </p>
        </div>
        <button type="submit" className="inline-flex min-h-11 items-center rounded-md bg-ift px-4 text-sm font-medium text-white disabled:opacity-60" disabled={pending}>
          {pending ? "Rédaction…" : "Proposer un compte rendu"}
        </button>
        {state.error ? (
          <p role="alert" className="text-sm text-accent">
            {state.error}
          </p>
        ) : null}
        {label ? <p className="text-sm text-muted">{label}</p> : null}
      </form>
      <form action={saveReportAction} className="space-y-4">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="space-y-1.5">
          <label htmlFor="report" className="block text-sm font-medium">
            Compte rendu à enregistrer
          </label>
          <textarea id="report" name="report" rows={12} className={fieldClass} defaultValue={shown} key={shown} />
        </div>
        <SubmitButton>Enregistrer le compte rendu</SubmitButton>
      </form>
    </div>
  );
}
