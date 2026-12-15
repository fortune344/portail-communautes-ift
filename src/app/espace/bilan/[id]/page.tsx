import Link from "next/link";
import { notFound } from "next/navigation";
import type { BilanContent } from "@/lib/bilan";
import { BilanView } from "@/components/bilan-view";
import { PrintButton } from "@/components/print-button";
import { calendarDay } from "@/lib/dates";
import { getBilan } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Bilan rédigé" };

export default async function BilanDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const bilan = await getBilan((await params).id);
  if (!bilan) notFound();
  const settings = await getSettings();
  const content = bilan.content as BilanContent;
  const from = calendarDay(bilan.periodStart);
  const to = calendarDay(bilan.periodEnd);
  return (
    <div className="max-w-3xl">
      <div className="no-print mb-6 flex flex-wrap gap-3">
        <PrintButton />
        <Link href={`/api/export/stats?du=${from}&au=${to}`} className="inline-flex min-h-11 items-center text-sm text-ift">
          Exporter le CSV de la période
        </Link>
      </div>
      <BilanView institution={settings.institutionName} from={from} to={to} source={bilan.source} content={content} />
    </div>
  );
}
