import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { PrintButton } from "@/components/print-button";
import { Mark } from "@/components/shell";
import { getEventForManage } from "@/lib/data";
import { formatLongDate } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { appOrigin } from "@/lib/utils";

export const metadata = { title: "QR d'émargement" };

export default async function QrPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const event = await getEventForManage(user, id);
  if (!event) notFound();
  const url = `${appOrigin()}/presence/${event.checkinCode}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#0E1A3A", light: "#FFFFFF" } });
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="flex items-center justify-center gap-3">
        <Mark />
        <p className="text-left text-sm">
          Institut français du Togo
          <br />
          Émargement
        </p>
      </div>
      <h1 className="mt-6 font-display text-4xl">{event.title}</h1>
      <p className="mt-2 text-muted">
        {formatLongDate(event.startsAt)} · {event.location}
      </p>
      <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-line bg-white p-4" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="mt-4 text-sm">Scannez pour émarger. Valable uniquement le jour de l'événement.</p>
      <p className="mt-2 break-all text-xs text-muted">{url}</p>
      <div className="mt-6">
        <PrintButton />
      </div>
    </div>
  );
}
