export interface ClockFormat {
  /** IANA time zone; undefined means the viewer's local zone. */
  timeZone?: string;
  h12: boolean;
  seconds: boolean;
}

export interface ClockTime {
  hours: string;
  minutes: string;
  /** Empty when seconds are off. */
  seconds: string;
  /** "AM" / "PM", empty in 24-hour mode. */
  period: string;
}

/** Splits a date into display parts in the requested zone and hour cycle. */
export function getClockTime(date: Date, { timeZone, h12, seconds }: ClockFormat): ClockTime {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: h12 ? 'h12' : 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    hours: get('hour'),
    minutes: get('minute'),
    seconds: seconds ? get('second') : '',
    period: h12 ? get('dayPeriod') : '',
  };
}

/** Calls `fn` now and then at the start of every second. Returns a stop function. */
export function onEverySecond(fn: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    fn();
    timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
  return () => clearTimeout(timer);
}

export interface CalendarDay {
  year: number;
  /** 1-12 */
  month: number;
  day: number;
}

/** The calendar date it currently is in the requested zone (undefined = viewer's local zone). */
export function getCalendarDay(date: Date, timeZone?: string): CalendarDay {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

/** Day-of-month numbers for a month grid; null pads the cells before the 1st. `weekStart` 0 = Sunday, 1 = Monday. */
export function getMonthCells(year: number, month: number, weekStart: 0 | 1): (number | null)[] {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (first - weekStart + 7) % 7;
  return [...Array<null>(lead).fill(null), ...Array.from({ length }, (_, i) => i + 1)];
}
