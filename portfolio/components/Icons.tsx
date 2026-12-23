type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  "aria-hidden": true,
  focusable: false,
} as const;

export const ArrowDown = ({ className }: P) => (
  <svg {...base} className={className} width="20" height="20"><path d="M12 4v16M5 13l7 7 7-7" /></svg>
);
export const ArrowUp = ({ className }: P) => (
  <svg {...base} className={className} width="20" height="20"><path d="M12 20V4M5 11l7-7 7 7" /></svg>
);
export const Prompt = ({ className }: P) => (
  <svg {...base} className={className} width="20" height="20"><path d="M4 6l6 6-6 6M12 18h8" /></svg>
);
export const Chip = () => (
  <svg {...base} width="32" height="32">
    <path d="M6 6h12v12H6zM10 10h4v4h-4zM9 6V2M15 6V2M9 22v-4M15 22v-4M6 9H2M6 15H2M22 9h-4M22 15h-4" />
  </svg>
);
export const Graph = () => (
  <svg {...base} width="32" height="32">
    <circle cx="4.5" cy="12" r="2.5" /><circle cx="19" cy="5" r="2.5" /><circle cx="19" cy="19" r="2.5" /><circle cx="13" cy="12" r="1.5" />
    <path d="M7 12h4.5M14 10.9l3-4M14 13.1l3 4" />
  </svg>
);
export const Wave = () => (
  <svg {...base} width="32" height="32"><path d="M2 10v4M5 7v10M8 10v4M11 3v18M14 8v8M17 5v14M20 9v6M23 11v2" /></svg>
);
