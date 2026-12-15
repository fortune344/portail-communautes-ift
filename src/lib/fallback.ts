export type DraftSource = "ia" | "gabarit";

export async function withFallback<T>(options: {
  enabled: boolean;
  run: () => Promise<T | null>;
  fallback: () => T;
}): Promise<{ value: T; source: DraftSource }> {
  if (!options.enabled) return { value: options.fallback(), source: "gabarit" };
  try {
    const value = await options.run();
    if (value === null) return { value: options.fallback(), source: "gabarit" };
    return { value, source: "ia" };
  } catch {
    return { value: options.fallback(), source: "gabarit" };
  }
}
