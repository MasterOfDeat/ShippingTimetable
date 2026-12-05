// Направления, обновлявшиеся за последние 3 дня
export const STALE_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

export function getFreshnessThreshold(): number {
  return Date.now() - STALE_AFTER_MS;
}

export function isStale(value: string | null): boolean {
  if (!value) return true;

  const timestamp = Date.parse(value);

  return (
    !Number.isFinite(timestamp) ||
    timestamp <= getFreshnessThreshold()
  );
}