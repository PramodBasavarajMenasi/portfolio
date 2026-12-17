"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { btnPrimary } from "@/lib/ui";

// Copies the address and shows a "Copied" toast. If the clipboard is blocked,
// it selects the address instead so it can be copied by hand.
export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const textRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      const sel = window.getSelection();
      if (sel && textRef.current) {
        const range = document.createRange();
        range.selectNodeContents(textRef.current);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setState("manual");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  };

  return (
    <div className="relative flex flex-wrap items-center gap-x-3 gap-y-3">
      <a ref={textRef} href={`mailto:${email}`} className="break-all text-[1.35rem] font-semibold tracking-[-0.02em] text-ink underline decoration-line-strong underline-offset-[6px] transition-colors hover:text-link hover:decoration-current sm:text-[1.75rem]">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className={btnPrimary}
      >
        {state === "copied" ? (
          <svg aria-hidden viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3.5 8.5 3 3 6-7" />
          </svg>
        ) : (
          <svg aria-hidden viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.8" />
            <path d="M10.5 5.5v-1A1.8 1.8 0 0 0 8.7 2.7H4.3a1.8 1.8 0 0 0-1.8 1.8v4.4a1.8 1.8 0 0 0 1.8 1.8h1.2" />
          </svg>
        )}
        {state === "copied" ? "Copied" : "Copy email"}
      </button>

      {/* Toast, announced to screen readers */}
      <div aria-live="polite" className="pointer-events-none absolute -top-12 left-0">
        <AnimatePresence>
          {state !== "idle" && (
            <motion.p
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="whitespace-nowrap rounded-xl bg-ink px-3 py-1.5 text-[0.88rem] font-medium text-bg shadow-3"
            >
              {state === "copied" ? "Copied to clipboard" : "Press Ctrl+C to copy"}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
