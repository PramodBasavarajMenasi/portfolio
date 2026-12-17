// Shared styles so every section uses the same card, chip and button.

// 16px radius, 20px padding on mobile and 24px from 640px up. Shadow shows in light mode only.
export const card = "rounded-2xl border border-line bg-surface p-5 shadow-1 sm:p-6";
export const cardHover = "transition-colors duration-200 hover:border-line-strong";

// Plain grey text chip. Cards show at most 4.
export const chip = "rounded-md bg-surface-2 px-2 py-0.5 text-[0.8rem] text-ink-2";
export const MAX_CHIPS = 4;

const btn =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-[0.95rem] font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98]";
// Brand green with black text
export const btnPrimary = `${btn} bg-accent text-accent-ink hover:bg-accent-hover`;
// Black with white text in light mode, an outline in dark mode
export const btnSecondary = `${btn} border border-ink bg-ink text-bg hover:bg-ink/85 dark:border-line-strong dark:bg-transparent dark:text-ink dark:hover:bg-surface-2`;

// Quiet outline for lists of links and lower-priority actions
export const btnGhost = `${btn} border border-line-strong bg-surface text-ink hover:border-ink/40 dark:bg-transparent dark:hover:bg-surface-2`;

// Inline text link: ink, turns green on hover
export const textLink = "font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current";

export const ext = { target: "_blank", rel: "noreferrer" } as const;

// External-link arrow
export function ArrowOut({ size = 12 }: { size?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="shrink-0">
      <path d="M5 11 11 5M6 5h5v5" />
    </svg>
  );
}

// GitHub star count, e.g. "★ 6" as an icon and a number
export function StarCount({ n, className = "" }: { n?: number; className?: string }) {
  if (!n) return null;
  return (
    <span className={`inline-flex items-center gap-1 tabular-nums ${className}`}>
      <svg aria-hidden viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
        <path d="M8 1.6l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.2l-3.9 2.2.9-4.3-3.2-3 4.3-.5L8 1.6Z" />
      </svg>
      {n}
      <span className="sr-only"> GitHub stars</span>
    </span>
  );
}

// The only place a project's own colour appears outside the dock: a 3px line along the top of its card.
// The card needs `relative overflow-hidden`.
export function TopLine({ color }: { color: string }) {
  return <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: color }} />;
}

// Filter buttons (blog tags, model groups). The active one is brand green.
export const filterChip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-[0.88rem] transition-colors ${
    active ? "border-accent bg-accent font-medium text-accent-ink" : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink"
  }`;
