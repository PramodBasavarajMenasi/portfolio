"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import PostCard from "@/components/blog/PostCard";
import { filterChip } from "@/lib/ui";
import type { Entry } from "@/lib/blog";

// All posts with a tag filter. The chosen tag is kept in the URL (?tag=testing) so it can be shared.
export default function BlogList({ entries }: { entries: Entry[] }) {
  const [tag, setTag] = useState<string | null>(null);

  useEffect(() => {
    setTag(new URLSearchParams(location.search).get("tag"));
  }, []);

  const choose = (t: string | null) => {
    setTag(t);
    const url = new URL(location.href);
    if (t) url.searchParams.set("tag", t);
    else url.searchParams.delete("tag");
    history.replaceState(null, "", url);
  };

  // Tags ordered by how many posts use them
  const counts = new Map<string, number>();
  entries.forEach((e) => e.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  const tags = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const shown = tag ? entries.filter((e) => e.tags.includes(tag)) : entries;

  const chip = filterChip;

  return (
    <>
      <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!tag} onClick={() => choose(null)} className={chip(!tag)}>
          All <span className="tabular-nums">{entries.length}</span>
        </button>
        {tags.map(([t, n]) => (
          <button key={t} type="button" aria-pressed={tag === t} onClick={() => choose(tag === t ? null : t)} className={chip(tag === t)}>
            #{t} <span className="tabular-nums">{n}</span>
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "post" : "posts"}
        {tag ? ` tagged ${tag}` : ""}
      </p>

      <motion.ul layout className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((e, i) => (
            <motion.li
              key={e.href}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="flex"
            >
              <PostCard e={e} className="w-full" headingLevel={2} priority={i < 3} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
