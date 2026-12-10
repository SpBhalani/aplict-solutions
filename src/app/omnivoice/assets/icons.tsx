import React from 'react';

const PATHS = {
  reception: 'M4 18h16M6 18v-2a6 6 0 0 1 12 0v2M12 10V7m-2 0h4',
  help: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zm16 0h-3v5h2a1 1 0 0 0 1-1z',
  sales: 'M4 19V5m0 14h16M8 15l3-4 3 2 5-6',
  chart: 'M4 20V11m6 9V5m6 15v-7m4 7H3',
  lead: 'M13 3 5 14h6l-1 7 8-11h-6z',
  cart: 'M3 4h2l2.5 11h10L20 7H6M9 19.5h.01M16 19.5h.01',
  feedback: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  phone: 'M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',
  listen: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zm-6 7a6 6 0 0 0 12 0M12 17v3',
  language: 'M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0zm0 0h16M12 4c3 3 3 13 0 16-3-3-3-13 0-16',
  intent: 'M12 3v3m0 12v3M3 12h3m12 0h3M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0z',
  knowledge: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4',
  systems: 'M5 7c0-2 14-2 14 0s-14 2-14 0v10c0 2 14 2 14 0V7M5 12c0 2 14 2 14 0',
  decide: 'M12 21v-7M12 14 6 8V4m6 10 6-6V4',
  compose: 'M4 20l4-1L19 8l-3-3L5 16z',
  tick: 'M5 13l4 4L19 7',
  chat: 'M4 20l1.5-4A8 8 0 1 1 9 18.500z',
  calendar: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
  ticket: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z',
} as const;

export type IconName = keyof typeof PATHS;

export default function OvIcon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
