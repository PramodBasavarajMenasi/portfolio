"use client";

import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import ProjectIcon from "@/components/ProjectIcon";
import { btnGhost, btnPrimary, chip, MAX_CHIPS, StarCount } from "@/lib/ui";

export type DesktopProject = {
  id: string;
  name: string;
  short: string;
  year: string;
  status?: string;
  summary: string;
  stack: string[];
  accent: string;
  stars?: number;
  links: { label: string; href: string }[];
};

// Where windows land, in the order they are opened. left is % of the desktop, top is px.
// The first three sit side by side with a slight stagger, so nothing overlaps at 1440.
const SLOTS = [
  { left: 2.5, top: 32 },
  { left: 34, top: 48 },
  { left: 65.5, top: 32 },
  { left: 16, top: 150 },
  { left: 46, top: 160 },
  { left: 8, top: 90 },
  { left: 56, top: 110 },
];

type Win = { id: string; slot: number };

export default function Desktop({ items, initialOpen }: { items: DesktopProject[]; initialOpen: string[] }) {
  const [wins, setWins] = useState<Win[]>(() => initialOpen.map((id, i) => ({ id, slot: i })));
  const [booting, setBooting] = useState(true);
  const opened = useRef(initialOpen.length);
  const deskRef = useRef<HTMLDivElement>(null);
  const winRefs = useRef<Record<string, HTMLElement | null>>({});
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (focusNext.current) {
      winRefs.current[focusNext.current]?.focus({ preventScroll: true });
      focusNext.current = null;
    }
  }, [wins]);

  const byId = Object.fromEntries(items.map((p) => [p.id, p]));

  function open(id: string) {
    focusNext.current = id;
    setWins((w) => {
      const existing = w.find((x) => x.id === id);
      if (existing) return [...w.filter((x) => x.id !== id), existing]; // bring to front
      return [...w, { id, slot: opened.current++ % SLOTS.length }];
    });
  }

  function front(id: string) {
    setWins((w) => (w[w.length - 1]?.id === id ? w : [...w.filter((x) => x.id !== id), w.find((x) => x.id === id)!]));
  }

  function close(id: string) {
    setWins((w) => w.filter((x) => x.id !== id));
  }

  const topId = wins[wins.length - 1]?.id;
  const openIds = new Set(wins.map((w) => w.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2">
      {/* window chrome */}
      <div className="flex h-11 items-center gap-2 border-b border-line px-4">
        <TrafficLights />
        <p className="flex-1 truncate pr-14 text-center font-mono text-xs text-ink-3">pramod — projects</p>
      </div>

      {/* desktop */}
      <div
        ref={deskRef}
        // faint 24px grid so the desktop isn't a flat block
        className="relative bg-surface-2 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:24px_24px] p-3 sm:h-[470px] sm:p-0 lg:h-[420px]"
      >
        {wins.length === 0 && (
          <p className="grid min-h-[220px] place-items-center px-6 text-center text-ink-3 sm:absolute sm:inset-0 sm:min-h-0 sm:pb-24">
            All windows closed. Pick a project from the dock.
          </p>
        )}

        <AnimatePresence>
          {wins.map((w, z) => {
            const p = byId[w.id];
            if (!p) return null;
            const bootIndex = initialOpen.indexOf(w.id);
            return (
              <Window
                key={w.id}
                p={p}
                slot={SLOTS[w.slot]}
                z={10 + z}
                isTop={w.id === topId}
                delay={booting && bootIndex >= 0 ? 0.25 + bootIndex * 0.14 : 0}
                constraints={deskRef}
                onFront={() => front(w.id)}
                onClose={() => close(w.id)}
                setRef={(el) => {
                  winRefs.current[w.id] = el;
                }}
              />
            );
          })}
        </AnimatePresence>

        <Dock items={items} openIds={openIds} onOpen={open} />
      </div>
    </div>
  );
}

function TrafficLights({ onClose, label }: { onClose?: () => void; label?: string }) {
  return (
    <span className="flex items-center gap-2">
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${label}`}
          className="group/close grid h-3 w-3 place-items-center rounded-full bg-[#ff5f57] text-black/60 ring-1 ring-black/10 focus-visible:outline-offset-2"
        >
          <svg viewBox="0 0 12 12" className="h-2 w-2 opacity-0 group-hover/close:opacity-100 group-focus-visible/close:opacity-100" aria-hidden>
            <path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      ) : (
        <span className="h-3 w-3 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
      )}
      <span className="h-3 w-3 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
      <span className="h-3 w-3 rounded-full bg-[#28c840] ring-1 ring-black/10" />
    </span>
  );
}

function Window({
  p,
  slot,
  z,
  isTop,
  delay,
  constraints,
  onFront,
  onClose,
  setRef,
}: {
  p: DesktopProject;
  slot: { left: number; top: number };
  z: number;
  isTop: boolean;
  delay: number;
  constraints: React.RefObject<HTMLDivElement | null>;
  onFront: () => void;
  onClose: () => void;
  setRef: (el: HTMLElement | null) => void;
}) {
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const titleId = `win-${p.id}`;

  return (
    <motion.article
      ref={setRef}
      tabIndex={-1}
      data-end-state
      aria-labelledby={titleId}
      onPointerDown={onFront}
      onFocus={onFront}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      drag
      dragControls={drag}
      dragListener={false}
      dragConstraints={constraints}
      dragMomentum={false}
      dragElastic={0.04}
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { delay, type: "spring", stiffness: 380, damping: 30 } }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      style={{ left: `${slot.left}%`, top: slot.top, zIndex: z, "--acc": p.accent } as CSSProperties}
      className={`w-full overflow-hidden rounded-2xl border bg-surface outline-none transition-[opacity,box-shadow,border-color] duration-200 focus-visible:outline-2 focus-visible:outline-brand max-sm:static max-sm:mb-3 sm:absolute sm:w-[clamp(250px,34%,340px)] ${
        isTop
          ? "border-[var(--acc)] shadow-[0_14px_40px_-14px_color-mix(in_srgb,var(--acc)_55%,transparent)]"
          : "border-line opacity-[0.86] shadow-2 max-sm:hidden"
      }`}
    >
      <div
        onPointerDown={(e) => {
          if (window.matchMedia("(min-width: 640px)").matches) drag.start(e);
        }}
        className="flex h-9 cursor-default items-center gap-3 border-b border-[color-mix(in_srgb,var(--acc)_22%,var(--line))] bg-[color-mix(in_srgb,var(--acc)_8%,var(--surface))] px-3 sm:cursor-grab sm:active:cursor-grabbing dark:bg-[color-mix(in_srgb,var(--acc)_14%,var(--surface))]"
        style={{ touchAction: "none" }}
      >
        <TrafficLights onClose={onClose} label={p.name} />
        {/* accent text, darkened in light mode and lightened in dark mode so it stays readable */}
        <span className="truncate font-mono text-[11px] font-medium text-[color-mix(in_srgb,var(--acc)_70%,black)] dark:text-[color-mix(in_srgb,var(--acc)_55%,white)]">{p.id}</span>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-3">
          <ProjectIcon id={p.id} accent={p.accent} size={36} className="shrink-0" />
          <div className="min-w-0">
        <h2 id={titleId} className="truncate text-lg font-semibold leading-tight tracking-tight">
          {p.name}
        </h2>
        <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-ink-3">
          {p.year}
          {p.status ? ` · ${p.status.toLowerCase()}` : ""}
          {p.stars ? (
            <>
              <span aria-hidden>·</span>
              <StarCount n={p.stars} />
            </>
          ) : null}
        </p>
          </div>
        </div>
        <p className="mt-3 text-[0.94rem] leading-snug text-ink">{p.summary}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {p.stack.slice(0, MAX_CHIPS).map((s) => (
            <li key={s} className={chip}>
              {s}
            </li>
          ))}
        </ul>
        {p.links.length > 0 && (
          <p className="mt-4 flex flex-wrap gap-2">
            {p.links.slice(0, 3).map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                // Source is the green primary; everything else is an outline
                className={`${/^source/i.test(l.label) ? btnPrimary : btnGhost} !rounded-lg !px-3 !py-1.5 !text-sm`}
              >
                {l.label}
              </a>
            ))}
          </p>
        )}
      </div>
    </motion.article>
  );
}

function Dock({ items, openIds, onOpen }: { items: DesktopProject[]; openIds: Set<string>; onOpen: (id: string) => void }) {
  const mouseX = useMotionValue(Infinity);
  return (
    <div className="pointer-events-none mt-3 sm:absolute sm:inset-x-0 sm:bottom-3 sm:z-[100] sm:mt-0 sm:flex sm:justify-center">
      <div
        role="toolbar"
        aria-label="Projects"
        // Magnify only for a real mouse; taps on touch screens would leave icons stuck large.
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) mouseX.set(e.clientX);
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="no-scrollbar pointer-events-auto flex snap-x items-end gap-2 overflow-x-auto rounded-2xl border border-line bg-surface px-3 pb-2 pt-2 shadow-2 sm:h-[68px] sm:max-w-[calc(100%-24px)] lg:max-w-none lg:overflow-visible"
      >
        {items.map((p) => (
          <DockIcon key={p.id} p={p} mouseX={mouseX} isOpen={openIds.has(p.id)} onOpen={() => onOpen(p.id)} />
        ))}
      </div>
    </div>
  );
}

function DockIcon({ p, mouseX, isOpen, onOpen }: { p: DesktopProject; mouseX: MotionValue<number>; isOpen: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const dist = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - r.left - r.width / 2 : Infinity;
  });
  const target = useTransform(dist, [-150, 0, 150], [48, 76, 48]);
  const size = useSpring(target, { mass: 0.1, stiffness: 180, damping: 14 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={`Open ${p.name}`}
      style={reduce ? undefined : { width: size, height: size }}
      className="group relative h-12 w-12 shrink-0 snap-start rounded-[13px] focus-visible:outline-offset-4"
    >
      <ProjectIcon id={p.id} accent={p.accent} size="fill" />
      <span
        aria-hidden
        // macOS-style label above the hovered icon, with a small pointer
        className="pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-line bg-surface/95 px-2.5 py-1 text-[0.8rem] font-medium text-ink opacity-0 shadow-3 backdrop-blur transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 lg:block"
      >
        {p.name}
        <span className="absolute left-1/2 top-full -mt-[5px] h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-line bg-surface" />
      </span>
      <span
        aria-hidden
        className={`absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-ink-2 transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`}
      />
    </motion.button>
  );
}
