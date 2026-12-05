export interface Widget {
  name: string;
  description: string;
  customizer: string;
}

// One line per widget; add yours at the end.
export const widgets: Widget[] = [
  { name: 'Digital Clock', description: 'A clean digital clock for any time zone.', customizer: '/digital-clock/customize' },
  { name: 'Life Progress', description: 'How much of your life has passed, as a progress bar.', customizer: '/life-progress/customize' },
];
