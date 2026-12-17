import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeShiki from "@shikijs/rehype";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import { Footer } from "@/components/contact/Contact";
import { profile } from "@/data/profile";
import { getLocalPost, getLocalPosts } from "@/lib/blog";
import { fmtDate } from "@/lib/format";

export const dynamicParams = false; // only files in content/blog exist

export function generateStaticParams() {
  return getLocalPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const found = getLocalPost((await params).slug);
  if (!found) return {};
  const { post } = found;
  return {
    title: `${post.title} · ${profile.shortName}`,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.summary, type: "article", publishedTime: post.date, url: `/blog/${post.slug}` },
    twitter: { card: "summary_large_image", title: post.title, description: post.summary },
  };
}

// A table of contents is shown once a post has this many headings.
const TOC_MIN = 3;

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const found = getLocalPost((await params).slug);
  if (!found) notFound();
  const { post, older, newer } = found;
  const toc = post.headings.length >= TOC_MIN ? post.headings : [];

  const tocList = (
    <ol className="space-y-1.5 text-[0.92rem]">
      {toc.map((h) => (
        <li key={h.id} className={h.depth === 3 ? "pl-4" : ""}>
          <a href={`#${h.id}`} className="text-ink-2 transition-colors hover:text-ink">
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <SiteHeader />
      <main id="main" className="container-site pt-10 sm:pt-16">
        <a href="/blog" className="inline-flex items-center gap-1.5 text-[0.95rem] text-ink-2 hover:text-ink">
          <svg aria-hidden viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M13 8H3M7 4 3 8l4 4" />
          </svg>
          All posts
        </a>

        <div className={`mt-6 grid gap-12 ${toc.length ? "lg:grid-cols-[minmax(0,1fr)_220px]" : ""}`}>
          <article className="min-w-0 max-w-[720px]">
            {post.cover && (
              <div className="relative mb-8 aspect-[1000/420] overflow-hidden rounded-2xl border border-line bg-surface-2">
                <Image src={post.cover} alt="" fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
              </div>
            )}
            <header>
              <p className="flex flex-wrap items-center gap-x-2 text-[0.92rem] text-ink-3">
                <time dateTime={post.date}>{fmtDate(post.date)}</time>
                <span aria-hidden>·</span>
                <span>{post.minutes} min read</span>
                {post.draft && <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.8rem] font-medium text-ink-2">Draft, not published</span>}
              </p>
              <h1 className="mt-3 text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl">{post.title}</h1>
              {post.summary && <p className="mt-4 max-w-[68ch] text-xl leading-[1.6] text-ink-2">{post.summary}</p>}
              <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <li key={t}>
                    <a href={`/blog?tag=${encodeURIComponent(t)}`} className="rounded-full border border-line px-2.5 py-0.5 text-[0.85rem] text-ink-2 hover:border-line-strong hover:text-ink">
                      #{t}
                    </a>
                  </li>
                ))}
              </ul>
            </header>

            {toc.length > 0 && (
              <details className="mt-8 rounded-2xl border border-line bg-surface p-4 lg:hidden">
                <summary className="cursor-pointer font-medium text-ink">On this page</summary>
                <div className="mt-3">{tocList}</div>
              </details>
            )}

            <div className="prose prose-site mt-10 max-w-none">
              <MDXRemote
                source={post.body}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                    rehypePlugins: [rehypeSlug, [rehypeShiki, { themes: { light: "github-light", dark: "github-dark-dimmed" } }]],
                  },
                }}
              />
            </div>

            {(older || newer) && (
              <nav aria-label="More posts" className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
                {older ? (
                  <a href={`/blog/${older.slug}`} className="group rounded-2xl border border-line bg-surface p-5 shadow-1 transition-colors hover:border-line-strong">
                    <span className="text-[0.85rem] text-ink-3">← Previous</span>
                    <span className="mt-1 block font-medium text-ink">{older.title}</span>
                  </a>
                ) : (
                  <span className="max-sm:hidden" />
                )}
                {newer && (
                  <a href={`/blog/${newer.slug}`} className="group rounded-2xl border border-line bg-surface p-4 text-right shadow-1 transition-colors hover:border-line-strong">
                    <span className="text-[0.85rem] text-ink-3">Next →</span>
                    <span className="mt-1 block font-medium text-ink">{newer.title}</span>
                  </a>
                )}
              </nav>
            )}
          </article>

          {toc.length > 0 && (
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <p className="mb-3 text-sm font-medium text-ink">On this page</p>
                {tocList}
              </div>
            </aside>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
