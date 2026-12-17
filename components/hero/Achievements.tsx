"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { achievements } from "@/data/profile";
import { card, cardHover } from "@/lib/ui";

// Split "2,049 / 2,050" into prefix "", number 2049 (as written "2,049"), suffix " / 2,050".
function parse(value: string) {
  const m = value.match(/\d[\d,]*(\.\d+)?/);
  if (!m || m.index === undefined) return { prefix: value, num: 0, raw: "", suffix: "" };
  const raw = m[0];
  return {
    prefix: value.slice(0, m.index),
    raw,
    num: Number(raw.replace(/,/g, "")),
    decimals: raw.includes(".") ? raw.split(".")[1].length : 0,
    commas: raw.includes(","),
    suffix: value.slice(m.index + raw.length),
  };
}

function format(n: number, decimals = 0, commas = false) {
  return commas ? n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n.toFixed(decimals);
}

export function CountUp({ value }: { value: string }) {
  const p = parse(value);
  const ref = useRef<HTMLSpanElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  useEffect(() => {
    if (!inView) return;
    // Writes straight to the DOM each frame instead of re-rendering React 60 times a second.
    const controls = animate(0, p.num, {
      duration: 1.1,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => {
        if (num.current) num.current.textContent = format(v, p.decimals, p.commas);
      },
    });
    return () => controls.stop();
  }, [inView, p.num, p.decimals, p.commas]);

  // Text before/after the number is smaller when separated by a space ("Top 2,000", "17 / 200+").
  const side = (t: string) =>
    t.trim() === "" ? null : /^\s|\s$/.test(t) ? <span className="text-[0.55em] font-medium tracking-normal opacity-70">{t}</span> : t;

  return (
    <span ref={ref} className="whitespace-nowrap">
      <span className="sr-only">{value}</span>
      <span aria-hidden>
        {side(p.prefix)}
        {/* Counting number for motion; the final value is shown instead when the OS asks for less motion. */}
        <span ref={num} className="tabular-nums motion-reduce:hidden">
          {format(0, p.decimals, p.commas)}
        </span>
        <span className="hidden tabular-nums motion-reduce:inline">{p.raw}</span>
        {side(p.suffix)}
      </span>
    </span>
  );
}

// hubDownloads: live count from getHub(), so the tile matches the Hugging Face section.
export default function Achievements({ hubDownloads }: { hubDownloads?: string }) {
  return (
    <ul aria-label="Achievements" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {achievements.map((a, i) => {
        // The siftwise result is the one highlight tile: brand green with black text.
        const hi = "project" in a && a.project === "siftwise";
        return (
          <li key={a.label} className={i === achievements.length - 1 ? "col-span-2 lg:col-span-1" : ""}>
            <a
              href={a.href}
              className={`flex h-full flex-col ${
                hi ? "rounded-2xl bg-accent p-5 text-accent-ink transition-colors hover:bg-accent-hover sm:p-6" : `${card} ${cardHover}`
              }`}
            >
              <span className="text-[1.75rem] font-semibold leading-none tracking-[-0.03em] sm:text-[2rem]">
                <CountUp value={a.icon === "download" && hubDownloads ? hubDownloads : a.value} />
              </span>
              <span className={`mt-3 text-[0.92rem] leading-snug ${hi ? "text-accent-ink/75" : "text-ink-2"}`}>{a.label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
