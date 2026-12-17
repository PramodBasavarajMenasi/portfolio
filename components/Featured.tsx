import { CountUp } from "@/components/hero/Achievements";
import HowItWorks from "@/components/HowItWorks";
import YouTube, { PlayVideoButton } from "@/components/YouTube";
import { featured, projects } from "@/data/profile";
import { ArrowOut, btnGhost, btnPrimary, btnSecondary, card, cardHover, chip, ext, MAX_CHIPS, StarCount, TopLine } from "@/lib/ui";

export default function Featured({ stars }: { stars: Record<string, number> }) {
  const sift = projects.find((p) => p.id === "siftwise")!;
  const verdict = projects.find((p) => p.id === "verdictwise")!;
  const [source, site, pypi] = featured.links;
  const starCount = stars[sift.repo ?? ""];
  const verdictStars = stars[verdict.repo ?? ""];

  return (
    <div className="space-y-4">
      {/* Main card */}
      <article className={`relative overflow-hidden ${card}`}>
        <TopLine color={sift.accent} />
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-ink">{featured.name}</h3>
            <p className="mt-2 max-w-[68ch] leading-[1.65] text-ink-2">{featured.description}</p>
            <ul aria-label="Stack" className="mt-4 flex flex-wrap gap-1.5">
              {featured.stack.slice(0, MAX_CHIPS).map((s) => (
                <li key={s} className={chip}>
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:max-w-[440px]">
              <a href={source.href} {...ext} className={`col-span-2 sm:col-span-1 ${btnPrimary}`}>
                {source.label}
                <StarCount n={starCount} className="text-[0.88rem] opacity-75" />
              </a>
              <PlayVideoButton anchor="siftwise-demo" className={`col-span-2 sm:col-span-1 ${btnSecondary}`}>
                <svg aria-hidden viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                  <path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.5-7.2a.8.8 0 0 0 0-1.4L8.2 4.1A.8.8 0 0 0 7 4.8Z" />
                </svg>
                Watch demo
              </PlayVideoButton>
              <a href={site.href} {...ext} className={btnGhost}>
                {site.label}
                <ArrowOut />
              </a>
              <a href={pypi.href} {...ext} className={btnGhost}>
                {pypi.label}
                <ArrowOut />
              </a>
            </div>
          </div>

          <YouTube id={featured.video.id} anchor="siftwise-demo" title={featured.video.title} className="rounded-xl ring-1 ring-line" />
        </div>

        <ul aria-label="What it supports" className="mt-8 grid gap-x-8 gap-y-3 border-t border-line pt-6 text-[0.94rem] leading-snug text-ink-2 sm:grid-cols-2 lg:grid-cols-4">
          {featured.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </article>

      {/* Results */}
      <ul aria-label="Results on real CI history" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {featured.results.map((r, i) => (
          <li key={r.label} className={`flex flex-col ${card} ${i === featured.results.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}>
            <span className="text-[1.75rem] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[2rem]">
              <CountUp value={r.value} />
            </span>
            <span className="mt-3 text-[0.92rem] leading-snug text-ink-2">{r.label}</span>
          </li>
        ))}
      </ul>

      {/* How it works */}
      <div className={card}>
        <h3 className="mb-6 text-lg font-semibold tracking-tight text-ink">How it works</h3>
        <HowItWorks steps={featured.steps} />
      </div>

      {/* verdictwise */}
      <article className={`relative overflow-hidden ${card} ${cardHover}`}>
        <TopLine color={verdict.accent} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="text-xl font-semibold tracking-tight text-ink">{verdict.name}</h3>
          <span className={chip}>Now building</span>
        </div>
        <p className="mt-2 max-w-[68ch] leading-[1.65] text-ink-2">{verdict.summary}</p>
        <ul className="mt-4 grid gap-3 text-[0.94rem] leading-[1.6] text-ink lg:grid-cols-2 lg:gap-8">
          {verdict.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.92rem] font-medium">
          <a href={verdict.links[0].href} {...ext} className="inline-flex items-center gap-1.5 text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current">
            Source
            <StarCount n={verdictStars} className="text-ink-2" />
            <ArrowOut size={11} />
          </a>
          <a href={source.href} {...ext} className="inline-flex items-center gap-1 text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current">
            Built on siftwise
            <ArrowOut size={11} />
          </a>
        </div>
      </article>
    </div>
  );
}
