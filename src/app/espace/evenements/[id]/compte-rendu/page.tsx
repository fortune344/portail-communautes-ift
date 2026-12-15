import { notFound } from "next/navigation";
import { ReportAssistant } from "@/components/report-assistant";
import { PageTitle } from "@/components/ui";
import { getEventForManage } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Compte rendu" };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const event = await getEventForManage(user, id);
  if (!event) notFound();
  return (
    <div className="max-w-3xl">
      <PageTitle eyebrow={event.title} title="Compte rendu assisté" />
      <p className="mt-3 text-sm text-muted">
        {event.participantCount} présences sont déjà comptées. Le texte proposé reprend vos notes. Relisez-le avant de l'enregistrer.
      </p>
      <div className="mt-6">
        <ReportAssistant eventId={event.id} initialText={event.report ?? ""} />
      </div>
    </div>
  );
}
