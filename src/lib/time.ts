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
