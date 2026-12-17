import Image from "next/image";
import type { Entry } from "@/lib/blog";
import { fmtDate } from "@/lib/format";

// Covers from these hosts go through next/image; any other host (Medium etc.) is shown as is.
const OPTIMISED = /^(\/|https:\/\/(media2\.dev\.to|dev-to-uploads\.s3\.amazonaws\.com)\/)/;

export function SourceBadge({ source }: { source: Entry["source"] }) {
  return (
    <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.72rem] font-medium text-ink-2">
      {source}
    </span>
  );
}

// Image (only when the post has a real cover), then source, date and read time, then the
// title and summary, two lines each. Without a cover it is a plain text card.
export default function PostCard({
  e,
  large = false,
  className = "",
  headingLevel = 3,
  priority = false,
}: {
  e: Entry;
  large?: boolean;
  className?: string;
  headingLevel?: 2 | 3; // 2 on /blog, where cards sit right under the page h1
  priority?: boolean;
}) {
  const external = e.source !== "blog";
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className={`group relative flex overflow-hidden rounded-2xl border border-line bg-surface shadow-1 transition-colors duration-200 hover:border-line-strong ${
        large && e.cover ? "flex-col md:flex-row" : "flex-col"
      } ${className}`}
    >
      {e.cover && (
        <div className={`relative aspect-[1000/420] shrink-0 overflow-hidden border-line bg-surface-2 ${large ? "border-b md:w-[56%] md:border-b-0 md:border-r" : "border-b"}`}>
          <Image
            src={e.cover}
            alt=""
            fill
            priority={priority}
            unoptimized={!OPTIMISED.test(e.cover)}
            sizes={large ? "(min-width: 768px) 620px, 100vw" : "(min-width: 768px) 370px, 100vw"}
            className="object-cover"
          />
        </div>
      )}
      <div className={`flex flex-1 flex-col p-5 sm:p-6 ${large ? "md:justify-center" : ""}`}>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.85rem] text-ink-3">
          <SourceBadge source={e.source} />
          <time dateTime={e.date}>{fmtDate(e.date)}</time>
          {e.minutes ? (
            <>
              <span aria-hidden>·</span>
              <span>{e.minutes} min read</span>
            </>
          ) : null}
        </p>
        <H className={`mt-3 line-clamp-2 font-semibold leading-snug tracking-tight text-ink ${large ? "text-xl" : "text-lg"}`}>
          <a
            href={e.href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand"
          >
            {e.title}
            {external && <span className="sr-only"> (opens dev.to)</span>}
          </a>
        </H>
        {e.summary && <p className="mt-2 line-clamp-2 text-[0.95rem] leading-[1.6] text-ink-2">{e.summary}</p>}
      </div>
    </article>
  );
}
