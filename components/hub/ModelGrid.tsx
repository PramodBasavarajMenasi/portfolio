"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { btnGhost, card, cardHover, chip as chipCls, filterChip } from "@/lib/ui";
import type { HubModel } from "@/lib/fetchers";
import { profile } from "@/data/profile";

// Models are grouped by matching their names (and task) against these rules, first match wins.
const GROUPS = [
  { id: "physics", label: "Physics transformers (ML4SCI)", test: (n: string) => /qcd|qed|physics|titans|lmjepa|syreg|feynman/.test(n) },
  { id: "vision", label: "Vision", test: (n: string, t: string) => t.startsWith("image") || /vision|resnet|vit\b|yolo|clip|cnn/.test(n) },
  { id: "nlp", label: "NLP", test: (n: string, t: string) => t.startsWith("text") || /bert|gpt|t5|nlp|token/.test(n) },
  { id: "other", label: "Other", test: () => true },
] as const;

type GroupId = (typeof GROUPS)[number]["id"];
const groupOf = (m: HubModel): GroupId => GROUPS.find((g) => g.test(m.id.toLowerCase(), m.task))!.id;

const SHOW = 6;
const nf = new Intl.NumberFormat("en-US");

export default function ModelGrid({ models }: { models: HubModel[] }) {
  const [group, setGroup] = useState<GroupId | "all">("all");
  const [expanded, setExpanded] = useState(false);

  const withGroup = models.map((m) => ({ ...m, group: groupOf(m) }));
  const groups = GROUPS.map((g) => ({ ...g, count: withGroup.filter((m) => m.group === g.id).length })).filter((g) => g.count > 0);
  const filtered = group === "all" ? withGroup : withGroup.filter((m) => m.group === group);
  // "All", collapsed: models with downloads first, then the physics checkpoints as one summary card.
  const physics = withGroup.filter((m) => m.group === "physics");
  const summarise = group === "all" && !expanded && physics.length > 1;
  const list = summarise
    ? withGroup.filter((m) => m.group !== "physics").sort((a, b) => b.downloads - a.downloads)
    : filtered;
  const shown = expanded ? list : list.slice(0, summarise ? SHOW - 1 : SHOW);
  const label = (id: GroupId) => GROUPS.find((g) => g.id === id)!.label;

  const chip = filterChip;

  return (
    <div>
      <div role="group" aria-label="Filter models" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={group === "all"} onClick={() => setGroup("all")} className={chip(group === "all")}>
          All <span className="tabular-nums">{models.length}</span>
        </button>
        {groups.map((g) => (
          <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)} className={chip(group === g.id)}>
            {g.label} <span className="tabular-nums">{g.count}</span>
          </button>
        ))}
      </div>

      <ul id="hf-models" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((m) => (
            <motion.li key={m.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <a
                href={`https://huggingface.co/${m.id}`}
                target="_blank"
                rel="noreferrer"
                className={`flex h-full flex-col ${card} ${cardHover}`}
              >
                <span className="flex items-center gap-2 text-[0.8rem] text-ink-3">
                  <span className={chipCls}>{label(m.group)}</span>
                  {m.task && <span className="truncate font-mono">{m.task}</span>}
                </span>
                <span className="mt-3 break-all font-mono text-[0.95rem] font-medium leading-snug text-ink">{m.id.split("/")[1]}</span>
                {(m.downloads > 0 || m.likes > 0) && (
                  <span className="mt-auto pt-3 text-[0.85rem] tabular-nums text-ink-2">
                    {[m.downloads > 0 && `${nf.format(m.downloads)} downloads`, m.likes > 0 && `${m.likes} ${m.likes === 1 ? "like" : "likes"}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </a>
            </motion.li>
          ))}
          {summarise && (
            <motion.li key="physics-summary" className="lg:col-span-3" layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <a href={profile.links.huggingface} target="_blank" rel="noreferrer" className={`group flex h-full flex-col ${card} ${cardHover}`}>
                <span className="text-[0.8rem] text-ink-3">
                  <span className={chipCls}>{label("physics")}</span>
                </span>
                <span className="mt-3 text-[0.95rem] font-medium leading-snug text-ink">
                  {physics.length} physics transformer checkpoints (ML4SCI)
                </span>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[0.85rem] font-medium text-ink-2 transition-colors group-hover:text-link">
                  See them on my Hugging Face profile
                  <svg aria-hidden viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                    <path d="M5 11 11 5M6 5h5v5" />
                  </svg>
                </span>
              </a>
            </motion.li>
          )}
        </AnimatePresence>
      </ul>

      {(summarise || filtered.length > SHOW) && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="hf-models"
          onClick={() => setExpanded((v) => !v)}
          className={`mt-4 ${btnGhost}`}
        >
          {expanded ? "Show fewer" : `Show all ${filtered.length}`}
          <svg aria-hidden viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" className={expanded ? "rotate-180" : ""}>
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
      )}
    </div>
  );
}
