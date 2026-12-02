/** Icons from the design handoff (public/brand/icons.svg) plus a few UI basics. */
type P = { size?: number; className?: string; strokeWidth?: number };

const PATHS = {
  search: "M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0M15.3 15.3L20.5 20.5M8.9 10.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M13.36 11.69L14.20 12.03M11.69 13.36L12.03 14.20M9.31 13.36L8.97 14.20M7.64 11.69L6.80 12.03M7.64 9.31L6.80 8.97M9.31 7.64L8.97 6.80M11.69 7.64L12.03 6.80M13.36 9.31L14.20 8.97",
  account: "M7.8 11C7.8 7 9.8 5 12 5s4.2 2 4.2 6ZM10.9 3.6a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0M7.8 11v3.6M16.2 11v3.6M8.6 11.2a3.4 3.4 0 0 0 6.8 0M4.5 21c0-3.3 3.3-4.8 7.5-4.8s7.5 1.5 7.5 4.8M9.5 7.2h5",
  cart: "M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8M5 8h14v8.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 16.5ZM5 12.6l2-1.5 2 1.5 2-1.5 2 1.5 2-1.5 2 1.5 2-1.5M8.5 19v2.5M12 19v2.5M15.5 19v2.5",
  menu: "M4 6h16M4 12l2.67-1.6 2.67 1.6 2.67-1.6 2.67 1.6 2.67-1.6 2.67 1.6M4 18h16",
  llama: "M14 11.5V5.2c0-1 .7-1.7 1.6-1.7l.5-1.8.6 1.8h.8c1.5 0 2.5 1 2.5 2.2 0 .6-.4.9-1 .9H17v5.3M5.5 11h10A1.5 1.5 0 0 1 17 12.5v1.6a2 2 0 0 1-2 2H6.5a2.5 2.5 0 0 1-2.5-2.5v-.6A2 2 0 0 1 5.5 11ZM4.2 12.5L2.6 11.6M6.5 16v5M9.5 16v5M12.5 16v5M15.5 16v5M6.5 7.2h6v3.8h-6ZM9.5 7.2v3.8",
  payment: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9.8 12a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0M15.33 13.38L17.17 14.14M13.38 15.33L14.14 17.17M10.62 15.33L9.86 17.17M8.67 13.38L6.83 14.14M8.67 10.62L6.83 9.86M10.62 8.67L9.86 6.83M13.38 8.67L14.14 6.83M15.33 10.62L17.17 9.86",
  andes: "M2 20L8.5 9l3.5 5.5 2.5-3.5L22 20ZM6.8 11.9L8.5 9l1.7 2.7M15.3 5.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0",
  temple: "M3 21h18M4.5 21v-4h15v4M6.5 17v-4h11v4M8.5 13V9h7v4M10.5 9V6.5h3V9M10.7 21l.5-3h1.6l.5 3",
  grapes: "M5.5 10a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0M9.9 10a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0M14.3 10a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0M7.7 14a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0M12.1 14a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0M9.9 18a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0M12 7.9V3.5l2.2-1.5M12 5c1.9-1.9 4.3-1.9 6.2 0-1.9 1.9-4.3 1.9-6.2 0",
  check: "M20 6 9 17l-5-5",
  arrow: "M5 12h14M13 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  chevron: "m6 9 6 6 6-6",
  close: "M6 6l12 12M18 6 6 18",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  coupe: "M5 4h14l-6 8v6l3 2H8l3-2v-6L5 4Z",
  highball: "M7 3h10l-1.5 18h-7L7 3ZM7.5 9h9",
  tumbler: "M7 3h10l-1.5 18h-7L7 3ZM8 13h8",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M3 6h18v12H3ZM3 7l9 6 9-6",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, className, strokeWidth }: P & { name: IconName }) {
  const sw = strokeWidth ?? (name === "check" || name === "arrow" || name === "plus" || name === "minus" || name === "chevron" || name === "close" ? 2 : 1.8);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}

/** The small Inti sun used in every eyebrow label. */
export function Sun({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
    </svg>
  );
}

export function Eyebrow({ children, tone }: { children: React.ReactNode; tone?: "lime" | "pale" }) {
  return <span className={`eyebrow${tone ? ` eyebrow-${tone}` : ""}`}><Sun />{children}</span>;
}

export function Social({ name }: { name: "instagram" | "facebook" | "linkedin" }) {
  if (name === "instagram") return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg>;
  if (name === "facebook") return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2Z" /></svg>;
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></svg>;
}
