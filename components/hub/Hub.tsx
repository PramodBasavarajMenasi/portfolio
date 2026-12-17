import { CountUp } from "@/components/hero/Achievements";
import ModelGrid from "@/components/hub/ModelGrid";
import { projects } from "@/data/profile";
import type { Hub as HubData } from "@/lib/fetchers";
import { ArrowOut, btnGhost, card, cardHover, chip, ext, MAX_CHIPS } from "@/lib/ui";

const nf = new Intl.NumberFormat("en-US");

// Totals under the section title; they count up once when they come into view.
export function HubTotals({ hub }: { hub: HubData }) {
  const stats = [
    { value: String(hub.modelCount), label: "models" },
    { value: String(hub.datasets.length), label: "datasets" },
    { value: nf.format(hub.totalDownloads), label: "all-time downloads" },
  ];
  return (
    <dl className="mt-6 flex flex-wrap gap-2.5">
      {stats.map((s) => (
        <div key={s.label} className="flex items-baseline gap-2 rounded-xl border border-line bg-surface px-4 py-2.5">
          <dt className="sr-only">{s.label}</dt>
          <dd className="text-2xl font-semibold tracking-[-0.03em] text-ink">
            <CountUp value={s.value} />
          </dd>
          <span aria-hidden className="text-[0.92rem] text-ink-2">
            {s.label}
          </span>
        </div>
      ))}
    </dl>
  );
}

// A Space's one-liner comes from the project that links to it, else the Space's own title.
function spaceLine(s: HubData["spaces"][number]) {
  const url = `https://huggingface.co/spaces/${s.id}`;
  return projects.find((p) => p.links.some((l) => l.href === url))?.tagline ?? s.title;
}

export default function Hub({ hub }: { hub: HubData }) {
  return (
    <div>
      {/* Datasets: the two big cards */}
      <h3 className="sr-only">Datasets</h3>
      <ul className="grid gap-4 md:grid-cols-2">
        {hub.datasets.slice(0, 2).map((d) => (
          <li key={d.id} className={`flex flex-col ${card} ${cardHover}`}>
            <p className="text-sm text-ink-3">Dataset</p>
            <h4 className="mt-1 break-all font-mono text-lg font-semibold text-ink">{d.id.split("/")[1]}</h4>
            <ul aria-label="Details" className="mt-3 flex flex-wrap gap-1.5">
              {[...d.tasks, d.size].filter(Boolean).slice(0, MAX_CHIPS).map((t) => (
                <li key={t} className={chip}>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
              {d.downloads > 0 ? (
                <p>
                  <span className="block text-[2.25rem] font-semibold leading-none tracking-[-0.04em] text-ink tabular-nums">{nf.format(d.downloads)}</span>
                  <span className="mt-1.5 block text-[0.92rem] text-ink-2">
                    all-time downloads{d.likes > 0 ? ` · ${d.likes} likes` : ""}
                  </span>
                </p>
              ) : (
                <span />
              )}
              <a href={`https://huggingface.co/datasets/${d.id}`} {...ext} className={btnGhost}>
                View on HF
                <ArrowOut />
                <span className="sr-only">: {d.id.split("/")[1]}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>

      {/* Spaces */}
      {hub.spaces.map((s) => (
        <a key={s.id} href={`https://huggingface.co/spaces/${s.id}`} {...ext} className={`group mt-4 flex flex-wrap items-center gap-4 ${card} ${cardHover}`}>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-lg font-semibold text-ink">{s.id.split("/")[1]}</span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2 py-0.5 text-[0.8rem] font-medium text-ink-2">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                Live Space
              </span>
            </span>
            <span className="mt-1 block text-[0.94rem] text-ink-2">
              {spaceLine(s)}
              {s.sdk ? ` Runs on ${s.sdk === "docker" ? "Docker" : s.sdk}.` : ""}
              {s.likes > 0 ? ` ${s.likes} ${s.likes === 1 ? "like" : "likes"}.` : ""}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[0.92rem] font-medium text-ink transition-colors group-hover:text-link group-hover:underline">
            Open Space
            <ArrowOut size={11} />
          </span>
        </a>
      ))}

      {/* Models */}
      <h3 className="mb-4 mt-14 text-xl font-semibold tracking-tight text-ink sm:mt-16">Models</h3>
      <ModelGrid models={hub.models} />
    </div>
  );
}
