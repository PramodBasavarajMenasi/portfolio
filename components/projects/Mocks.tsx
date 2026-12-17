"use client";

// Small animated visuals for project cards. Each one runs only while on screen and
// shows a still final frame when the OS asks for reduced motion. The shapes are
// illustrations; any number printed on them comes from the project's own results.

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

function useLive<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduced = useReducedMotion();
  return { ref, live: inView && !reduced, reduced: !!reduced };
}

// Cycles 0..steps-1 every `ms` while live. Reduced motion holds the last step.
function useStep(steps: number, ms: number, live: boolean, reduced: boolean) {
  const [step, setStep] = useState(reduced ? steps - 1 : 0);
  useEffect(() => {
    if (reduced) return setStep(steps - 1);
    if (!live) return;
    const t = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(t);
  }, [live, reduced, steps, ms]);
  return step;
}

const frame = "relative h-full w-full overflow-hidden rounded-xl border border-line bg-surface";

/* Physics AI: training curves drawing in, with the real test exact match */
export function LossCurve() {
  const { ref, live, reduced } = useLive<HTMLDivElement>();
  // Opacity starts at 0 too, so the round line caps don't leave dots between loops
  const draw = reduced
    ? { pathLength: 1, opacity: 1 }
    : live
      ? { pathLength: [0, 1, 1], opacity: [0, 1, 1, 0] }
      : { pathLength: 0, opacity: 0 };
  const loop = {
    pathLength: { duration: 4.2, times: [0, 0.55, 1], repeat: Infinity, ease: "easeOut" as const },
    opacity: { duration: 4.2, times: [0, 0.04, 0.85, 1], repeat: Infinity, ease: "linear" as const },
  };
  return (
    <div ref={ref} className={frame}>
      <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[11px] text-ink-3">
        <span>train.log<span className="max-sm:hidden"> · symbolic regression</span></span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1.5"><i className="h-0.5 w-3 rounded bg-ink" />train</span>
          <span className="flex items-center gap-1.5"><i className="h-0.5 w-3 rounded bg-ink-3" />val</span>
        </span>
      </div>
      <svg viewBox="0 0 400 190" className="h-[calc(100%-33px)] w-full" preserveAspectRatio="none" aria-hidden>
        {[38, 76, 114, 152].map((y) => (
          <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="var(--line)" strokeDasharray="3 4" />
        ))}
        <motion.path
          d="M8 18 C 50 120, 90 140, 150 152 S 300 166, 392 168"
          fill="none" stroke="var(--ink-3)" strokeWidth="2" strokeDasharray="5 5"
          initial={{ pathLength: 0, opacity: 0 }} animate={draw} transition={live ? loop : { duration: 0 }}
        />
        <motion.path
          d="M8 12 C 40 110, 80 150, 140 162 S 290 174, 392 176"
          fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }} animate={draw} transition={live ? loop : { duration: 0 }}
        />
      </svg>
      <span className="absolute right-3 top-11 rounded-lg border border-line bg-surface px-2.5 py-1.5">
        <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-3">test exact match</span>
        <span className="block text-lg font-semibold tabular-nums leading-tight text-ink">0.7526</span>
      </span>
    </div>
  );
}

/* AES-128: a scrolling timing diagram over the 10 rounds */
export function Waveform() {
  const { ref, live } = useLive<HTMLDivElement>();
  // Drawn close to 1:1 with the card (viewBox height ~ box height), so text stays small and crisp.
  const W = 800; // one repeat: 10 rounds of 80px, 2 clock cycles per round
  const clk = Array.from({ length: 20 }, (_, i) => `M${i * 40} 52 h20 v-24 h20 v24`).join(" ");
  const rows = (
    <>
      <path d={clk} fill="none" stroke="var(--ink-2)" strokeWidth="1.5" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <path d={`M${i * 80 + 2} 100 l6 -12 h64 l6 12 l-6 12 h-64 Z`} fill="var(--surface-2)" stroke="var(--ink-3)" strokeWidth="1.2" />
          <text x={i * 80 + 40} y="104" textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fill="var(--ink)">R{i + 1}</text>
        </g>
      ))}
      <path d="M0 172 h760 v-22 h40" fill="none" stroke="var(--ink-2)" strokeWidth="1.5" />
      <path d="M0 216 h10 l6 -12 h768 l6 12 l-6 12 h-768 Z" fill="none" stroke="var(--ink-3)" strokeWidth="1.2" />
      <text x="28" y="220" fontSize="12" fontFamily="var(--font-mono)" fill="var(--ink-2)">ciphertext 3925841d02dc09fbdc118597196a0b32</text>
    </>
  );
  return (
    <div ref={ref} className={frame}>
      <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[11px] text-ink-3">
        <span>aes_tb.sv · ModelSim</span>
        <span>FIPS-197 vectors pass</span>
      </div>
      {/* One SVG for rows and labels so they always line up; labels sit on a fixed backing */}
      <svg viewBox={`0 0 ${W} 250`} className="h-[calc(100%-33px)] w-full" preserveAspectRatio="xMinYMid slice" aria-hidden>
        <motion.g animate={live ? { x: [56, 56 - W] } : { x: 56 }} transition={live ? { duration: 10, ease: "linear", repeat: Infinity } : { duration: 0 }}>
          {rows}
          <g transform={`translate(${W} 0)`}>{rows}</g>
        </motion.g>
        <rect x="0" y="0" width="56" height="250" fill="var(--surface)" />
        <line x1="56" x2="56" y1="0" y2="250" stroke="var(--line)" />
        {([["clk", 44], ["round", 104], ["done", 165], ["out", 220]] as const).map(([t, y]) => (
          <text key={t} x="10" y={y} fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-3)">
            {t}
          </text>
        ))}
      </svg>
    </div>
  );
}

/* IncidentOps: alerts fire, then get resolved one by one */
const alerts = [
  { level: "easy", text: "Bad deploy" },
  { level: "medium", text: "Database timeout cascade" },
  { level: "hard", text: "Ambiguous regional DNS failure" },
];
export function AlertFeed() {
  const { ref, live, reduced } = useLive<HTMLDivElement>();
  const step = useStep(8, 1100, live, reduced); // 0-2 fire, 3-5 resolve, 6-7 hold
  const shown = Math.min(step + 1, 3);
  return (
    <div ref={ref} className={frame}>
      <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[11px] text-ink-3">
        <span>incidentops-env · /step</span>
        <span className="flex items-center gap-2">
          SLA
          <span className="relative h-1.5 w-16 overflow-hidden rounded-full bg-surface-3">
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full bg-ink-2"
              animate={{ width: `${100 - Math.min(step, 5) * 13}%` }}
              transition={{ duration: reduced ? 0 : 0.6 }}
            />
          </span>
        </span>
      </div>
      <ul className="space-y-2 p-3">
        <AnimatePresence initial={false}>
          {alerts.slice(0, shown).map((a, i) => {
            const resolved = step >= 3 + i;
            return (
              <motion.li
                key={a.text}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2.5 rounded-lg border border-line bg-bg px-2.5 py-2"
              >
                <span className={`h-2 w-2 shrink-0 rounded-full border border-ink-3 ${resolved ? "" : "bg-ink"}`} />
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{a.text}</span>
                <span className="hidden font-mono text-[10px] text-ink-3 sm:inline">{a.level}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                    resolved ? "bg-surface-2 text-ink-2" : "bg-ink text-bg"
                  }`}
                >
                  {resolved ? "resolved" : "firing"}
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/* BPE: characters merging into larger tokens */
const merges = [
  ["t", "o", "k", "e", "n", "i", "z", "e", "r"],
  ["to", "k", "en", "i", "z", "er"],
  ["tok", "en", "iz", "er"],
  ["token", "izer"],
];
export function TokenSplit() {
  const { ref, live, reduced } = useLive<HTMLDivElement>();
  const step = useStep(merges.length + 1, 1100, live, reduced);
  const toks = merges[Math.min(step, merges.length - 1)];
  return (
    <div ref={ref} className="flex h-11 items-center gap-1 overflow-hidden rounded-xl border border-line bg-bg px-2.5" aria-hidden>
      <span className="mr-1 font-mono text-[10px] text-ink-3">merge {Math.min(step, merges.length - 1)}</span>
      {toks.map((t, i) => (
        <motion.span
          key={`${step}-${i}-${t}`}
          layout
          initial={reduced ? false : { opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, delay: i * 0.02 }}
          className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[12px] text-ink"
        >
          {t}
        </motion.span>
      ))}
    </div>
  );
}

export const mocks: Record<string, () => React.ReactElement> = {
  physics: LossCurve,
  aes: Waveform,
  incidentops: AlertFeed,
};
