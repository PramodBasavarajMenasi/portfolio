import type { CSSProperties } from "react";
import Doodle from "@/components/Doodle";
import Achievements from "@/components/hero/Achievements";
import Desktop, { type DesktopProject } from "@/components/hero/Desktop";
import Photo from "@/components/hero/Photo";
import { featured, profile, projects } from "@/data/profile";
import { compactCount, getHub, getStars } from "@/lib/fetchers";
import { btnGhost, btnPrimary, btnSecondary } from "@/lib/ui";

// Windows already open when the page loads, in stagger order.
const INITIAL_OPEN = ["siftwise", "physics", "incidentops"];

// Page-load timeline (seconds). One pass, about 1.2s, then nothing moves.
const T = { pill: 0, hi: 0.08, name: 0.18, word: 0.1, intro: 0.5, tags: 0.62, tag: 0.04, buttons: 0.92 };

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default async function Hero() {
  const [stars, hub] = await Promise.all([getStars(), getHub()]);
  const datasetDownloads = hub.datasets.reduce((n, d) => n + d.downloads, 0);
  const items: DesktopProject[] = projects.map((p) => ({
    id: p.id,
    name: p.name,
    short: p.short,
    year: p.year,
    status: p.status,
    summary: p.tagline, // short line; the Projects cards carry the detail
    stack: p.stack,
    accent: p.accent,
    stars: p.repo ? stars[p.repo] : undefined,
    links: (p.id === featured.id ? featured.links : p.links).filter((l) => l.href),
  }));

  const photo = profile.photo; // content/profile.json; "" hides it
  const hasPhoto = !!photo;
  const words = profile.name.split(" ");
  const nameDone = T.name + (words.length - 1) * T.word + 0.45;

  return (
    <section id="top" aria-labelledby="hero-title" className="pb-16 pt-8 sm:pb-24">
      <div className="relative">
        <div className={`relative grid items-center gap-8 ${hasPhoto ? "lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
          {/* One image: a circle above the text on mobile, the right column on desktop */}
          {hasPhoto && (
            <div className="in-fade lg:col-start-2 lg:row-start-1" style={d(0.3)}>
              <Photo src={photo!} alt={profile.name} />
            </div>
          )}
          <div className="lg:col-start-1 lg:row-start-1">
      <p className="in-fade" style={d(T.pill)}>
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[0.9rem] text-ink-2">
          <span aria-hidden className="h-2 w-2 rounded-full bg-accent ring-1 ring-brand/40" />
          Open to full-time roles and internships
        </span>
      </p>

      <h1 id="hero-title" className="mt-7">
        <span className="in-rise block text-lg text-ink-2 sm:text-xl" style={d(T.hi)}>
          Hi, I&apos;m
        </span>
        <span className={`mt-1 block font-semibold ${hasPhoto ? "text-[clamp(2.5rem,6.4vw,5rem)]" : "text-[clamp(2.5rem,7.2vw,5.75rem)]"} leading-[1.02] tracking-[-0.045em]`}>
          {words.map((w, i) => (
            <span key={w}>
              {/* mask: each word slides up from behind its own clipping box */}
              <span className="relative inline-block overflow-hidden pb-[0.12em] align-top -mb-[0.12em]">
                <span className="in-reveal inline-block" style={d(T.name + i * T.word)}>
                  {w}
                </span>
                {i === words.length - 1 && (
                  <Doodle
                    kind="underline"
                    className="absolute bottom-0 left-0 h-[0.2em] w-full text-brand"
                    delay={nameDone}
                    duration={0.45}
                  />
                )}
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </span>
      </h1>

      <p className="in-rise mt-7 max-w-[62ch] text-[1.0625rem] leading-[1.65] text-ink-2 sm:text-[1.15rem]" style={d(T.intro)}>
        {profile.intro}
      </p>

      <ul aria-label="Focus areas" className="mt-6 flex flex-wrap gap-2">
        {profile.roleTags.map((t, i) => (
          <li
            key={t}
            className="in-fade rounded-md bg-surface-2 px-2.5 py-1 text-sm text-ink-2"
            style={d(T.tags + i * T.tag)}
          >
            {t}
          </li>
        ))}
      </ul>

      <p className="in-rise mt-8 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3" style={d(T.buttons)}>
        <a href="#work" className={`col-span-2 ${btnPrimary}`}>
          See my work
        </a>
        <a
          href={`mailto:${profile.email}`}
          className={btnSecondary}
        >
          Email me
        </a>
        <a href="/resume" className={btnGhost}>
          Resume
        </a>
      </p>
          </div>
        </div>
      </div>

      <div className="mt-14 sm:mt-16">
        <Achievements hubDownloads={datasetDownloads ? compactCount(datasetDownloads) : undefined} />
      </div>

      <div className="mt-16 sm:mt-20">
        <p className="mb-3 font-mono text-sm text-ink-3">Open a project from the dock</p>
        <Desktop items={items} initialOpen={INITIAL_OPEN} />
      </div>
    </section>
  );
}
