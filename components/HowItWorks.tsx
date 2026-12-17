"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";

type Step = { title: string; text: string; icon: string };

const DURATION = 2; // seconds for the line to reach the last step

// Four numbered steps on one line. When it scrolls into view the line draws once and
// each marker fills as the line reaches it. Reduced motion shows the final state.
export default function HowItWorks({ steps }: { steps: readonly Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const seg = DURATION / (steps.length - 1);

  return (
    <ol ref={ref} className="relative grid gap-6 lg:grid-cols-4">
      {/* Desktop: one line from the first marker to the last */}
      <span aria-hidden className="absolute left-[5px] right-[calc((100%-4.5rem)/4)] top-[5px] hidden h-px bg-line-strong lg:block">
        <motion.span
          data-end-state
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : undefined}
          transition={{ duration: DURATION, ease: "linear" }}
          className="absolute inset-0 origin-left bg-brand"
        />
        {/* Travelling dot at the head of the line; gone once it reaches the last step */}
        <motion.span
          initial={{ left: "0%", opacity: 0 }}
          animate={inView ? { left: "100%", opacity: [0, 1, 1, 0] } : undefined}
          transition={{ duration: DURATION, ease: "linear", opacity: { duration: DURATION + 0.3, times: [0, 0.05, 0.85, 1] } }}
          className="absolute -top-[3.5px] h-2 w-2 -translate-x-1/2 rounded-full bg-brand ring-4 ring-brand/20 motion-reduce:hidden"
        />
      </span>

      {steps.map((s, i) => (
        <li key={s.title} className="relative pl-7 lg:pl-0 lg:pt-8">
          {/* Mobile: a segment down to the next step */}
          {i < steps.length - 1 && (
            <span aria-hidden className="absolute -bottom-6 left-[5px] top-[11px] w-px bg-line-strong lg:hidden">
              <motion.span
                data-end-state
                initial={{ scaleY: 0 }}
                animate={inView ? { scaleY: 1 } : undefined}
                transition={{ delay: i * seg, duration: seg, ease: "linear" }}
                className="absolute inset-0 origin-top bg-brand"
              />
            </span>
          )}
          <span aria-hidden className="absolute left-0 top-[5px] h-[11px] w-[11px] rounded-full border-2 border-line-strong bg-surface lg:top-0">
            <motion.span
              data-end-state
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : undefined}
              transition={{ delay: i * seg, duration: 0.2 }}
              className="absolute inset-[-2px] rounded-full bg-brand"
            />
          </span>
          <p className="font-mono text-xs text-ink-3">{String(i + 1).padStart(2, "0")}</p>
          <h4 className="mt-1 font-semibold text-ink">{s.title}</h4>
          <p className="mt-1 max-w-[30ch] text-[0.94rem] leading-snug text-ink-2">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
