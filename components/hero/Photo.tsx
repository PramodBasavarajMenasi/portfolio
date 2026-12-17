"use client";

import Image from "next/image";
import { motion, useReducedMotion, useSpring } from "motion/react";

const MAX_TILT = 6; // degrees

// Square because the source photo is small (337x308); a taller crop would upscale it.
// Desktop: a rounded card that tilts toward the mouse, with a soft green glow behind it and a
// small "Building siftwise" badge. Mobile: a 160px circle.
export default function Photo({ src, alt }: { src: string; alt: string }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 160, damping: 18 });
  const ry = useSpring(0, { stiffness: 160, damping: 18 });

  return (
    <div
      className="relative mx-auto w-40 lg:w-full lg:max-w-[320px]"
      style={{ perspective: 1000 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 2 * MAX_TILT);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * MAX_TILT);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <div aria-hidden className="absolute inset-6 rounded-[40px] bg-accent opacity-40 blur-3xl max-lg:hidden dark:opacity-25" />
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative">
        <div className="relative aspect-square overflow-hidden rounded-full border border-line bg-surface-2 shadow-2 lg:rounded-3xl">
          <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 320px, 160px" className="object-cover object-[48%_30%]" />
        </div>
        <span
          className="float-badge absolute -left-4 bottom-8 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-[0.9rem] font-medium text-ink shadow-3 max-lg:hidden"
          style={{ transform: "translateZ(40px)" }}
        >
          <span aria-hidden className="h-2 w-2 rounded-full bg-accent ring-1 ring-brand/40" />
          Building siftwise
        </span>
      </motion.div>
    </div>
  );
}
