export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12" aria-busy="true" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded bg-line" />
      <div className="mt-6 h-40 animate-pulse rounded-xl bg-white" />
    </div>
  );
}
