export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="h-8 w-56 animate-pulse rounded bg-line" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-xl bg-white" />
        <div className="h-24 animate-pulse rounded-xl bg-white" />
        <div className="h-24 animate-pulse rounded-xl bg-white" />
      </div>
    </div>
  );
}
