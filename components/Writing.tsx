import PostCard from "@/components/blog/PostCard";
import YouTube from "@/components/YouTube";
import { profile } from "@/data/profile";
import type { Entry } from "@/lib/blog";
import type { Video } from "@/lib/fetchers";
import { fmtDate } from "@/lib/format";
import { ArrowOut, btnGhost, btnPrimary, card, ext } from "@/lib/ui";

export function AllPostsLink() {
  return (
    <a href="/blog" className={`mt-5 ${btnGhost}`}>
      All posts
      <svg aria-hidden viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </a>
  );
}

// Latest posts: the newest as a wide card, the next three below it.
export function LatestPosts({ entries }: { entries: Entry[] }) {
  const [first, ...rest] = entries.slice(0, 4);
  if (!first) return null;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <PostCard e={first} large className="md:col-span-3" />
      {rest.map((e, i) => (
        // with two left over on 3 columns, let the last one fill the row
        <PostCard key={e.href} e={e} className={rest.length === 2 && i === 1 ? "md:col-span-2" : ""} />
      ))}
    </div>
  );
}

export function YouTubeBlock({ videos }: { videos: Video[] }) {
  const yt = profile.youtube;
  return (
    <div className="mt-14 sm:mt-16">
      <h3 className="text-xl font-semibold tracking-tight text-ink">On YouTube</h3>
      <div className="mt-4 grid gap-4 lg:grid-cols-[264px_1fr]">
        {/* Channel card */}
        <div className={`flex flex-col ${card} max-lg:flex-row max-lg:flex-wrap max-lg:items-center max-lg:gap-4`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the channel's real avatar, saved from YouTube */}
          <img src={yt.avatar} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-full bg-surface-2" />
          <div className="lg:mb-6 lg:mt-4">
            <p className="text-lg font-semibold tracking-tight text-ink">{yt.name}</p>
            <p className="text-[0.92rem] text-ink-3">{yt.handle}</p>
          </div>
          <a href={`${profile.links.youtube}?sub_confirmation=1`} {...ext} className={`${btnPrimary} max-lg:basis-full sm:max-lg:basis-auto lg:mt-auto`}>
            Subscribe
            <ArrowOut />
          </a>
        </div>

        {/* Latest videos: real thumbnails from i.ytimg.com */}
        <ul aria-label="Latest videos" className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {videos.map((v) => (
            <li key={v.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <div className="h-full overflow-hidden rounded-2xl border border-line bg-surface shadow-1">
                <YouTube id={v.id} title={v.title} thumb="hqdefault" compact />
                <div className="p-4">
                  <p className="line-clamp-2 text-[0.95rem] font-medium leading-snug text-ink">{v.title}</p>
                  <p className="mt-1.5 flex items-center gap-2 text-[0.82rem] text-ink-3">
                    {v.short && <span className="rounded-md bg-surface-2 px-1.5 py-px font-medium text-ink-2">Short</span>}
                    {v.date && <time dateTime={v.date}>{fmtDate(v.date)}</time>}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
