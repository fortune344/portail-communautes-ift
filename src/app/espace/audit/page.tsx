import Link from "next/link";
import { AUDIT_LABELS } from "@/lib/audit";
import { PageTitle } from "@/components/ui";
import { listAudit } from "@/lib/data";
import { formatDateTime } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { one } from "@/lib/utils";

export const metadata = { title: "Journal d'audit" };

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const cursor = one((await searchParams).avant);
  const page = await listAudit(cursor);
  return (
    <div>
      <PageTitle title="Journal d'audit" />
      <p className="mt-2 text-sm text-muted">Actions sensibles. Les coordonnées des participants n'y figurent pas.</p>
      <ol className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {page.rows.map((row) => (
          <li key={row.id} className="px-4 py-3">
            <p className="font-medium">{AUDIT_LABELS[row.action] ?? row.action}</p>
            <p className="text-sm text-muted">
              {formatDateTime(row.createdAt)} · {row.actorName ?? "La personne concernée"}
              {row.entityId ? ` · ${row.entityId.slice(0, 8)}` : ""}
            </p>
            <Meta metadata={row.metadata} />
          </li>
        ))}
      </ol>
      {page.next ? (
        <Link href={`/espace/audit?avant=${encodeURIComponent(page.next)}`} className="mt-4 inline-block text-sm text-ift">
          Entrées plus anciennes
        </Link>
      ) : null}
    </div>
  );
}

function Meta({ metadata }: { metadata: Record<string, unknown> | null }) {
  if (!metadata) return null;
  const entries = Object.entries(metadata).filter(([, value]) => typeof value === "string" || typeof value === "number" || Array.isArray(value));
  if (entries.length === 0) return null;
  return (
    <p className="mt-1 text-xs text-muted">
      {entries
        .map(([key, value]) => `${key} : ${Array.isArray(value) ? value.join(", ") : String(value)}`)
        .join(" · ")}
    </p>
  );
}
