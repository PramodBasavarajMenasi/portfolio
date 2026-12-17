"use client";

import { motion, useReducedMotion } from "motion/react";

// The one hand-drawn mark on the site: the underline under my name. Drawn once on load.
const shapes = {
  underline: { viewBox: "0 0 220 24", paths: ["M4 15c36-7 82-10 128-8 28 1 54 4 84 1", "M30 20c40-4 92-5 150-1"] },
} as const;

export type DoodleKind = keyof typeof shapes;

export default function Doodle({
  kind,
  className,
  delay = 0,
  duration = 0.7,
  strokeWidth = 3,
}: {
  kind: DoodleKind;
  className?: string;
  delay?: number;
  duration?: number;
  strokeWidth?: number;
}) {
  const reduce = useReducedMotion();
  const s = shapes[kind];
  return (
    <svg
      viewBox={s.viewBox}
      fill="none"
      aria-hidden
      className={className}
      // Stretches to the word it sits under
      preserveAspectRatio="none"
    >
      {s.paths.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          data-end-state
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration, delay: delay + i * duration * 0.3, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
    </svg>
  );
}
