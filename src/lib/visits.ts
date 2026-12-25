const ENDPOINT = 'https://api.counterapi.dev/v1/srplay-saurabh1616/pageviews/up';
const PRODUCTION_HOST = 'srplay.vercel.app';

/** Counts this visit and returns the real total, or null when it can't be known. */
export async function countVisit(): Promise<number | null> {
  // Previews and local runs must not inflate the public number.
  if (location.hostname !== PRODUCTION_HOST) return null;
  try {
    const res = await fetch(ENDPOINT, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const { count } = (await res.json()) as { count?: unknown };
    return typeof count === 'number' && count > 0 ? count : null;
  } catch {
    return null;
  }
}
