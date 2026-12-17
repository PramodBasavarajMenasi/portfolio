"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { education, experience, recognition } from "@/data/profile";
import { ArrowOut, card, cardHover, chip, ext, MAX_CHIPS } from "@/lib/ui";

type Item = (typeof experience)[number];

// Dot on the timeline. It fills in as the drawn line reaches it.
function Dot({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 80%", "start 70%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <span aria-hidden className="absolute left-1/2 top-7 grid h-3.5 w-3.5 -translate-x-1/2 place-items-center rounded-full border-2 border-line-strong bg-bg">
      <motion.span data-end-state style={{ scale }} className="absolute inset-[-2px] rounded-full bg-brand" />
    </span>
  );
}

function Row({ children, dates, location }: { children: React.ReactNode; dates: string; location?: string }) {
  const ref = useRef<HTMLLIElement>(null);
  return (
    <li ref={ref} className="relative grid grid-cols-[28px_1fr] gap-3 sm:grid-cols-[48px_1fr] sm:gap-6">
      <div className="relative">
        <Dot target={ref} />
      </div>
      <article className={`${card} ${cardHover}`}>
        <div className="sm:grid sm:grid-cols-[176px_1fr] sm:gap-8">
          <div className="mb-3 flex flex-wrap gap-x-3 font-mono text-sm tabular-nums text-ink-3 sm:mb-0 sm:block sm:pt-1">
            <p>{dates}</p>
            {location ? <p className="sm:mt-1">{location}</p> : null}
          </div>
          <div>{children}</div>
        </div>
      </article>
    </li>
  );
}

function Job({ e }: { e: Item }) {
  return (
    <Row dates={e.dates} location={e.location}>
      <h3 className="text-xl font-semibold tracking-tight text-ink">{e.role}</h3>
      <p className="mt-0.5 text-ink-2">{e.org}</p>
      <ul className="mt-4 max-w-[68ch] space-y-2 leading-[1.65]">
        {e.points.map((pt) => (
          <li key={pt} className="relative pl-4">
            <span aria-hidden className="absolute left-0 top-[0.8em] h-px w-2 bg-ink-3" />
            {pt}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {e.skills.slice(0, MAX_CHIPS).map((s) => (
          <span key={s} className={chip}>
            {s}
          </span>
        ))}
        {e.links?.map((l) => (
          <a key={l.href} href={l.href} {...ext} className="ml-2 inline-flex items-center gap-1 text-[0.88rem] font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current">
            {l.label}
            <ArrowOut size={11} />
            <span className="sr-only"> (opens GitHub)</span>
          </a>
        ))}
      </div>
    </Row>
  );
}

function Education() {
  const e = education;
  return (
    <Row dates={e.dates} location={e.location}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <p className="text-sm text-ink-3">Education</p>
          <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">{e.degree}</h3>
          <p className="mt-0.5 text-ink-2">
            {e.school} ({e.short})
          </p>
        </div>
        <p className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold tabular-nums tracking-[-0.03em]">{e.cgpa}</span>
          <span className="text-sm text-ink-2">CGPA</span>
        </p>
      </div>
    </Row>
  );
}

// Recognition row under the timeline. The GSoC and Flipkart hero tiles scroll here.
function Recognition() {
  return (
    <div id="recognition" className="mt-14 scroll-mt-[88px] sm:mt-16">
      <h3 className="text-xl font-semibold tracking-tight">Recognition</h3>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {recognition.map((r) => (
          <li key={r.title} className={`${card} ${cardHover}`}>
            <p className="text-lg font-semibold leading-snug text-ink">{r.title}</p>
            <p className="mt-1 text-[0.94rem] leading-snug text-ink-2">{r.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Experience() {
  const wrap = useRef<HTMLDivElement>(null);
  // The line draws from the first dot to the last as the section scrolls through the viewport.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start 75%", "end 88%"] });

  return (
    <div>
      <div ref={wrap} className="relative">
        {/* Track + drawn line, centred on the dot column */}
        <span aria-hidden className="absolute bottom-10 left-[13.5px] top-8 w-px bg-line-strong sm:left-[23.5px]" />
        <motion.span
          aria-hidden
          data-end-state
          style={{ scaleY: scrollYProgress }}
          className="absolute bottom-10 left-[13px] top-8 w-[2px] origin-top bg-brand sm:left-[23px]"
        />
        <ol className="space-y-4">
          {experience.map((e) => (
            <Job key={e.org} e={e} />
          ))}
          <Education />
        </ol>
      </div>
      <Recognition />
    </div>
  );
}
