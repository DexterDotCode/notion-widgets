/** Shared URL-param parsing for widgets. Every parser falls back to its default on bad input. */

export function parseEnum<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const value = params.get(key)?.trim().toLowerCase();
  return allowed.find((a) => a === value) ?? fallback;
}

/** Accepts 1/true/yes/on and 0/false/no/off; anything else gives the fallback. */
export function parseBool(params: URLSearchParams, key: string, fallback: boolean): boolean {
  const value = params.get(key)?.trim().toLowerCase();
  if (value && ['1', 'true', 'yes', 'on'].includes(value)) return true;
  if (value && ['0', 'false', 'no', 'off'].includes(value)) return false;
  return fallback;
}

/** Accepts hex colours with or without `#` (3, 6 or 8 digits). Returns a CSS colour or the fallback. */
export function parseColor<T extends string | undefined>(
  params: URLSearchParams,
  key: string,
  fallback: T,
): string | T {
  const value = params.get(key)?.trim().replace(/^#/, '');
  return value && /^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? `#${value}` : fallback;
}

/** Returns a valid IANA time zone, or undefined (meaning the viewer's local zone). */
export function parseTimeZone(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key)?.trim();
  if (!value) return undefined;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return value;
  } catch {
    return undefined;
  }
}
