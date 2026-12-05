export interface LifeProgress {
  /** 0..1, clamped. */
  fraction: number;
  /** Whole years lived, clamped to the expectancy. */
  yearsLived: number;
}

/** Parses `YYYY-MM-DD` into a real date at UTC midnight, or undefined for anything else (including 2020-02-31). */
export function parseBirthDate(value: string | null | undefined): Date | undefined {
  const m = value?.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return undefined;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  const real = date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
  return real ? date : undefined;
}

/** Integer in [min, max], or the fallback. */
export function parseIntInRange(value: string | null, min: number, max: number, fallback: number): number {
  const n = value?.trim() && /^\d+$/.test(value.trim()) ? Number(value) : NaN;
  return n >= min && n <= max ? n : fallback;
}

/** How much of `expectancy` years has passed since `birth`, as of `now`. */
export function getLifeProgress(birth: Date, expectancy: number, now: Date): LifeProgress {
  const end = new Date(birth);
  end.setUTCFullYear(end.getUTCFullYear() + expectancy);
  const fraction = Math.min(1, Math.max(0, (now.getTime() - birth.getTime()) / (end.getTime() - birth.getTime())));
  return { fraction, yearsLived: Math.floor(fraction * expectancy) };
}
