export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Parses an ISO date-time param. Bad or missing input gives the fallback. */
export function parseDateTime(params: URLSearchParams, key: string, fallback: Date): Date {
  const value = params.get(key)?.trim();
  const time = value ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? fallback : new Date(time);
}

/** Time left until `target`, clamped at zero once it has passed. */
export function getRemaining(target: Date, now: Date): Remaining {
  const total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}
