import { formatNumber } from "@/lib/dates";

export function ColumnChart({
  rows,
  caption,
}: {
  rows: { label: string; value: number | null }[];
  caption: string;
}) {
  const width = 640;
  const height = rows.length > 14 ? 230 : 200;
  const max = Math.max(1, ...rows.map((row) => row.value ?? 0));
  return (
    <figure>
      <svg role="img" aria-label={caption} viewBox={`0 0 ${width} ${height}`} className="h-52 w-full">
        <title>{caption}</title>
        {rows.map((row, index) => {
          const slot = width / Math.max(rows.length, 1);
          const bar = Math.min(26, slot - 10);
          const barHeight = row.value === null ? 8 : Math.max(2, (row.value / max) * (height - 52));
          const x = index * slot + (slot - bar) / 2;
          const y = height - 34 - barHeight;
          return (
            <g key={`${row.label}-${index}`}>
              <rect x={x} y={y} width={bar} height={barHeight} rx="3" fill={row.value === null ? "#E3DDD2" : "#123A8C"} />
              <text x={x + bar / 2} y={height - 14} textAnchor="middle" fontSize="10" fill="#5C6578">
                {row.label}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.value === null ? "moins de 5" : row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function BarList({ rows }: { rows: { label: string; value: number | null; hint?: string }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value ?? 0));
  if (rows.length === 0) return <p className="text-sm text-muted">Pas encore de répartition à afficher.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>{row.label}</span>
            <span className="tabular-nums text-muted">{row.value === null ? "moins de 5" : formatNumber(row.value)}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-ift-soft" aria-hidden>
            <div
              className="h-2 rounded-full bg-ift"
              style={{ width: `${Math.max(6, ((row.value ?? 2) / max) * 100)}%` }}
            />
          </div>
          {row.hint ? <p className="mt-1 text-xs text-muted">{row.hint}</p> : null}
        </li>
      ))}
    </ul>
  );
}
