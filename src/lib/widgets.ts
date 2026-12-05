export interface Widget {
  name: string;
  description: string;
  customizer: string;
}

// One line per widget; add yours at the end.
export const widgets: Widget[] = [
  { name: 'Digital Clock', description: 'A clean digital clock for any time zone.', customizer: '/digital-clock/customize' },
  { name: 'Breathing Orb', description: 'A calm orb that guides slow breathing.', customizer: '/breathing-orb/customize' },
];
