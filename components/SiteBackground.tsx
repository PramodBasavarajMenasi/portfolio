"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

// One fixed canvas behind every page. three.js is only downloaded on the first sign of a person
// (mouse, touch, scroll, key) or 6s after load, then at an idle moment, so it never competes
// with the first paint.
const NetworkScene = dynamic(() => import("@/components/NetworkScene"), { ssr: false });

// Canvas opacity at the top of the page and after scrolling past the hero.
// Light mode is higher: dark points on a pale page read much fainter than light on black.
const OPACITY = { dark: { top: 0.5, scrolled: 0.3 }, light: { top: 0.7, scrolled: 0.45 } };

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// If anything in the scene throws, show nothing rather than an error.
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function SiteBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRef(false);
  const [ready, setReady] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [count, setCount] = useState(120);

  // Eases from the top value to the scrolled value as the hero scrolls away. Written straight to
  // the element, so scrolling never re-renders React.
  const applyOpacity = () => {
    if (!ref.current || !shown.current) return;
    const o = document.documentElement.classList.contains("dark") ? OPACITY.dark : OPACITY.light;
    const p = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
    const eased = p * p * (3 - 2 * p);
    ref.current.style.opacity = String(o.top + (o.scrolled - o.top) * eased);
  };

  useEffect(() => {
    if (!hasWebGL()) return;
    const root = document.documentElement;
    setDark(root.classList.contains("dark"));
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setCount(window.innerWidth < 640 ? 40 : 120);

    const mo = new MutationObserver(() => {
      setDark(root.classList.contains("dark"));
      applyOpacity();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", applyOpacity, { passive: true });

    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const events = ["pointermove", "pointerdown", "touchstart", "scroll", "keydown", "wheel"] as const;
    const start = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
      if (idle) return;
      idle = "requestIdleCallback" in window ? window.requestIdleCallback(() => setReady(true), { timeout: 2000 }) : -1;
      if (idle === -1) setReady(true);
    };
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    const onLoad = () => (timer = setTimeout(start, 6000));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", applyOpacity);
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("load", onLoad);
      if (idle > 0) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-700" style={{ opacity: 0 }}>
      {ready && (
        <Quiet>
          <NetworkScene
            active={tabVisible}
            reduced={reduced}
            dark={dark}
            count={count}
            onReady={() => {
              shown.current = true;
              applyOpacity();
            }}
          />
        </Quiet>
      )}
    </div>
  );
}
