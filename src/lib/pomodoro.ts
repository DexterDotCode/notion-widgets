export type Phase = 'work' | 'short' | 'long';

export const PHASE_LABEL: Record<Phase, string> = {
  work: 'Focus',
  short: 'Short break',
  long: 'Long break',
};

/** Reads a whole number in [min, max] from the query string; anything else gives the fallback. */
export function parseWholeNumber(
  params: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const value = params.get(key)?.trim();
  if (!value || !/^\d+$/.test(value)) return fallback;
  const n = Number(value);
  return n >= min && n <= max ? n : fallback;
}

/** The phase after `phase`. `focusDone` counts finished focus sessions, including this one if it just ended. */
export function nextPhase(phase: Phase, focusDone: number, rounds: number): Phase {
  if (phase !== 'work') return 'work';
  return focusDone % rounds === 0 ? 'long' : 'short';
}

export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
