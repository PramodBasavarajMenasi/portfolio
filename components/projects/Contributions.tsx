import { contributions } from "@/data/profile";
import { card, cardHover, ext } from "@/lib/ui";

// Merged-PR glyph: shows the PR's state, so it stays
function Merged() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="4.5" cy="3.5" r="1.6" />
      <circle cx="4.5" cy="12.5" r="1.6" />
      <circle cx="11.5" cy="9.5" r="1.6" />
      <path d="M4.5 5.1v5.8M4.5 5.5c0 2.5 2.2 4 5.4 4" />
    </svg>
  );
}

export default function Contributions() {
  return (
    <div className="mt-14 sm:mt-16">
      <h3 id="contributions" className="scroll-mt-[88px] text-xl font-semibold tracking-tight text-ink">
        Open-source contributions
      </h3>
      <ul className="mt-4 grid gap-4">
        {contributions.map((c) => (
          <li key={c.project} className={`${card} ${cardHover}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <a href={c.href} {...ext} className="text-lg font-semibold text-ink underline-offset-4 hover:underline">
                {c.project}
              </a>
              <span className="font-mono text-xs text-ink-3">hashgraph-online/hol-guard</span>
            </div>
            <p className="mt-1 max-w-[68ch] leading-[1.65] text-ink-2">{c.what}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {c.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  {...ext}
                  className="inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2.5 py-1 text-[0.85rem] font-medium text-ink transition-colors hover:bg-surface-3"
                >
                  <Merged />
                  {l.label}
                  <span className="font-normal text-ink-2">merged</span>
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
