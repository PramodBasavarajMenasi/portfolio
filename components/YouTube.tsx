"use client";

import { useEffect, useRef, useState } from "react";

// Lightweight YouTube embed: shows the thumbnail and a play button, and loads the
// youtube-nocookie iframe only after a click. A player given an `anchor` gets that DOM id and can be
// started from elsewhere with <PlayVideoButton anchor="...">; the same video can appear twice on a page.
export default function YouTube({
  id,
  title,
  thumb = "maxresdefault",
  className = "",
  priority = false,
  compact = false,
  anchor,
}: {
  id: string;
  title: string;
  thumb?: "maxresdefault" | "hqdefault";
  className?: string;
  priority?: boolean;
  compact?: boolean; // small cards: icon-only play button
  anchor?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // The play button disappears on click, so hand keyboard focus to the player.
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);

  useEffect(() => {
    if (!anchor) return;
    const onPlay = (e: Event) => {
      if ((e as CustomEvent<string>).detail === anchor) setPlaying(true);
    };
    window.addEventListener("play-video", onPlay);
    return () => window.removeEventListener("play-video", onPlay);
  }, [anchor]);

  return (
    <div id={anchor} className={`relative aspect-video overflow-hidden bg-black ${className}`}>
      {playing ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full cursor-pointer">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote thumbnail, no optimisation needed */}
          <img
            src={`https://i.ytimg.com/vi/${id}/${thumb}.jpg`}
            alt=""
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
          />
          <span aria-hidden className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
          {/* Play pill sits in a corner so it doesn't cover the thumbnail's title */}
          <span
            aria-hidden
            className={`absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-white/95 ${compact ? "p-1.5" : "py-2 pl-2 pr-4 sm:bottom-4 sm:right-4"} text-[0.9rem] font-medium text-black shadow-3 transition-transform duration-200 group-hover:scale-105 motion-reduce:group-hover:scale-100`}
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-black text-white">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" className="ml-0.5">
                <path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.5-7.2a.8.8 0 0 0 0-1.4L8.2 4.1A.8.8 0 0 0 7 4.8Z" />
              </svg>
            </span>
            {!compact && "Play"}
          </span>
          <span className="sr-only">Play video: {title}</span>
        </button>
      )}
    </div>
  );
}

// Button that scrolls to a video and starts it.
export function PlayVideoButton({ anchor, className, children }: { anchor: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent("play-video", { detail: anchor }));
        document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
    >
      {children}
    </button>
  );
}
