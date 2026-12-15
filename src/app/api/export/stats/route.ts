import { NextResponse } from "next/server";
import { statsToCsv } from "@/lib/csv";
import { parsePeriod } from "@/lib/dates";
import { logExport } from "@/lib/mutations";
import { currentUser } from "@/lib/session";
import { computeImpact } from "@/lib/stats";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (user.role !== "ADMIN_INSTITUT") {
    return NextResponse.json({ error: "Accès réservé à l'administration." }, { status: 403 });
  }
  const url = new URL(request.url);
  const period = parsePeriod(url.searchParams.get("du") ?? undefined, url.searchParams.get("au") ?? undefined);
  const stats = await computeImpact(period.from, period.to);
  await logExport(user, { from: period.from, to: period.to });
  return new NextResponse(statsToCsv(stats), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bilan-ift-${period.from}-${period.to}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
