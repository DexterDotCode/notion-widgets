export interface Widget {
  name: string;
  description: string;
  customizer: string;
}

// One line per widget; add yours at the end.
export const widgets: Widget[] = [
  { name: 'Digital Clock', description: 'A clean digital clock for any time zone.', customizer: '/digital-clock/customize' },
  { name: 'Countdown', description: 'Count down to any date and time.', customizer: '/countdown/customize' },
];
