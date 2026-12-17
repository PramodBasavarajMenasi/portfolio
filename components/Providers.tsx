"use client";

import { MotionConfig, useReducedMotion } from "motion/react";
import { ReactLenis } from "lenis/react";

export default function Providers({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    // reducedMotion="user": Motion skips transform/layout animations when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      {reduce ? children : <ReactLenis root options={{ anchors: { offset: 0 } /* the 88px gap comes from scroll-margin-top in globals.css */, lerp: 0.12 }}>{children}</ReactLenis>}
    </MotionConfig>
  );
}
