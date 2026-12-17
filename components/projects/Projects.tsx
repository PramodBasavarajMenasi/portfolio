"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { mocks, TokenSplit } from "@/components/projects/Mocks";
import ProjectIcon from "@/components/ProjectIcon";
import { projects, type Project } from "@/data/profile";
import { ArrowOut, btnGhost, chip, ext, MAX_CHIPS, StarCount, TopLine } from "@/lib/ui";

const TABS = [
  { id: "ai", label: "AI & ML" },
  { id: "agents", label: "Agents & RL" },
  { id: "hardware", label: "Hardware & embedded", short: "Hardware" },
] as const;

const AUTO_MS = 6000;
// Source / demo links on a card (small text links) or in the drawer (buttons)
function LinkChips({ p, size = "sm" }: { p: Project; size?: "sm" | "md" }) {
  const cls = size === "md" ? btnGhost : "inline-flex items-center gap-1 text-[0.88rem] font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current";
  return (
    <>
      {p.links
        .filter((l) => l.href)
        .map((l) => (
          <a key={l.href} href={l.href} {...ext} className={`relative z-10 ${cls}`}>
            {l.label}
            <ArrowOut size={size === "md" ? 12 : 11} />
          </a>
        ))}
    </>
  );
}

/* ---------- Bento layout ---------- */

// One 3-column grid with 16px gaps. The large card is 2 columns x 2 rows and the next two cards
// stack beside it; the rest fill rows of three. Cards in a row stretch to the same height and
// their links row sits at the bottom, so links line up across a row.
// Two columns (tablet): the large card spans both; an odd card out at the end spans both too.
function spanFor(i: number, smalls: number) {
  if (i === 0) return "md:col-span-2 lg:row-span-2";
  if (i === smalls && smalls % 2 === 1) return "md:col-span-2 lg:col-span-1";
  return "";
}

/* ---------- Card ---------- */

function Card({ p, large, span = "", stars, onOpen }: { p: Project; large?: boolean; span?: string; stars?: number; onOpen: (p: Project, el: HTMLElement) => void }) {
  const Mock = large ? mocks[p.id] : undefined;
  return (
    <motion.article
      style={{ "--acc": p.accent } as React.CSSProperties}
      className={`group relative isolate flex flex-col overflow-hidden rounded-2xl border border-line p-5 shadow-1 transition-colors duration-200 hover:border-[var(--acc)] sm:p-6 ${span}`}
    >
      {/* Shared-layout background: grows into the drawer panel */}
      <motion.span layoutId={`bg-${p.id}`} aria-hidden className="absolute inset-0 -z-10 rounded-2xl bg-surface" />
      <TopLine color={p.accent} />

      {Mock && (
        <div className="mb-5 h-[210px] sm:h-[250px] lg:h-0 lg:min-h-[190px] lg:flex-1">
          <Mock />
        </div>
      )}

      <div className="flex items-start gap-3">
        <ProjectIcon id={p.id} accent={p.accent} size={36} className="shrink-0" />
        <motion.h3 layoutId={`title-${p.id}`} className={`font-semibold leading-snug tracking-tight text-ink ${large ? "text-xl" : "text-lg"}`}>
        {/* The whole card opens the drawer; links inside sit above this button */}
        <button type="button" onClick={(e) => onOpen(p, e.currentTarget)} className="text-left after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand">
          {p.name}
        </button>
      </motion.h3>
        <span className="ml-auto flex shrink-0 items-center gap-2 pt-0.5 text-[0.8rem] text-ink-3">
          {p.status && <span className={chip}>{p.status}</span>}
          <StarCount n={stars} />
        </span>
      </div>
      <p className="mt-1.5 max-w-[68ch] text-[0.96rem] leading-[1.6] text-ink-2">{p.summary}</p>

      {p.id === "bpe" && (
        <div className="mt-4">
          <TokenSplit />
        </div>
      )}

      <ul aria-label="Stack" className="mt-4 flex flex-wrap gap-1.5">
        {p.stack.slice(0, MAX_CHIPS).map((s) => (
          <li key={s} className={chip}>
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
        <LinkChips p={p} />
        <span className="ml-auto inline-flex items-center gap-1 text-[0.85rem] font-medium text-ink-3 transition-colors group-hover:text-ink">
          Details
          <svg aria-hidden viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 4l4 4-4 4" />
          </svg>
        </span>
      </div>
    </motion.article>
  );
}

/* ---------- Drawer ---------- */

function Drawer({ p, stars, onClose }: { p: Project; stars?: number; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>("[data-close]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        // keep focus inside the drawer
        const f = panel.current.querySelectorAll<HTMLElement>("a[href], button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black/40 dark:bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="relative isolate max-h-[88vh] w-full overflow-y-auto rounded-t-2xl p-6 sm:max-w-2xl sm:rounded-2xl sm:p-8"
      >
        <motion.span layoutId={`bg-${p.id}`} aria-hidden className="absolute inset-0 -z-10 rounded-t-2xl border border-line bg-surface shadow-3 sm:rounded-2xl" />
        <TopLine color={p.accent} />
        <div className="flex items-start justify-between gap-4">
          <motion.h3 layoutId={`title-${p.id}`} id={titleId} className="pt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {p.name}
          </motion.h3>
          <button
            type="button"
            data-close
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <svg aria-hidden viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
            <span className="sr-only">Close</span>
          </button>
        </div>
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ delay: 0.12, duration: 0.25 }}>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-3">
            <span className="font-mono">{p.year}</span>
            {p.status && <span className={chip}>{p.status}</span>}
            <StarCount n={stars} />
          </p>
          <p className="mt-4 leading-[1.65] text-ink">{p.summary}</p>
          <ul className="mt-5 space-y-3">
            {p.points.map((pt) => (
              <li key={pt} className="relative pl-4 leading-[1.65] text-ink-2">
                <span aria-hidden className="absolute left-0 top-[0.8em] h-px w-2 bg-ink-3" />
                {pt}
              </li>
            ))}
          </ul>
          <ul aria-label="Stack" className="mt-6 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <li key={s} className={chip}>
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-2">
            <LinkChips p={p} size="md" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------- Tabs + grid ---------- */

export default function Projects({ stars }: { stars: Record<string, number> }) {
  const [tab, setTab] = useState(0);
  const [auto, setAuto] = useState(true); // stops for good once someone picks a tab
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState<Project | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { margin: "-20% 0px" });
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  const running = auto && !reduced && inView && !hovered && !focused && !open;
  const items = projects.filter((p) => p.group === TABS[tab].id);

  const onOpen = useCallback((p: Project, el: HTMLElement) => {
    opener.current = el;
    setOpen(p);
  }, []);
  const onClose = useCallback(() => setOpen(null), []);

  // Lock page scroll while the drawer is open; give focus back to the card afterwards.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prev;
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, lenis]);

  const select = (i: number, focus = false) => {
    setAuto(false);
    setTab(i);
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = TABS.length;
    if (e.key === "ArrowRight") select((tab + 1) % n, true);
    else if (e.key === "ArrowLeft") select((tab - 1 + n) % n, true);
    else if (e.key === "Home") select(0, true);
    else if (e.key === "End") select(n - 1, true);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={wrap}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
    >
      <div role="tablist" aria-label="Project categories" onKeyDown={onKeyDown} className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div className="flex gap-1 rounded-2xl bg-surface-2 p-1">
          {TABS.map((t, i) => {
            const active = i === tab;
            const count = projects.filter((p) => p.group === t.id).length;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`${baseId}-tab-${i}`}
                aria-selected={active}
                aria-controls={`${baseId}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => select(i)}
                className={`relative shrink-0 overflow-hidden whitespace-nowrap rounded-xl px-3.5 py-2 text-[0.95rem] font-medium transition-colors sm:px-4 ${
                  active ? "text-accent-ink" : "text-ink-2 hover:text-ink"
                }`}
              >
                {active && <motion.span layoutId={`${baseId}-pill`} className="absolute inset-0 rounded-xl bg-accent" transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} />}
                <span className="relative">
                  {"short" in t ? (
                    <>
                      <span className="sm:hidden">{t.short}</span>
                      <span className="max-sm:hidden">{t.label}</span>
                    </>
                  ) : (
                    t.label
                  )}{" "}
                  <span className={`ml-0.5 text-[0.8rem] tabular-nums ${active ? "text-accent-ink/70" : "text-ink-3"}`}>{count}</span>
                </span>
                {/* Auto-advance progress under the active tab */}
                {active && auto && !reduced && (
                  <span aria-hidden className="absolute inset-x-3 bottom-1 h-0.5 overflow-hidden rounded-full bg-accent-ink/10">
                    <span
                      key={tab}
                      className="tab-progress block h-full origin-left rounded-full bg-[#3f7d12]"
                      style={{ animationDuration: `${AUTO_MS}ms`, animationPlayState: running ? "running" : "paused" }}
                      onAnimationEnd={() => setTab((t) => (t + 1) % TABS.length)}
                    />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${tab}`} className="mt-6 sm:mt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {items.map((p, i) => (
              <Card key={p.id} p={p} large={i === 0} span={spanFor(i, items.length - 1)} stars={p.repo ? stars[p.repo] : undefined} onOpen={onOpen} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>{open && <Drawer key={open.id} p={open} stars={open.repo ? stars[open.repo] : undefined} onClose={onClose} />}</AnimatePresence>
    </div>
  );
}
