import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { getPosts } from "@/lib/fetchers";
import externalContent from "@/content/external-posts.json";
import type { ExternalPost } from "@/lib/content-schema";

// Posts are MDX files in content/blog. The file name is the URL: hello.mdx -> /blog/hello.
const DIR = path.join(process.cwd(), "content/blog");

export type Heading = { depth: 2 | 3; text: string; id: string };

export type LocalPost = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  tags: string[];
  cover?: string; // optional real image, e.g. "/blog-covers/my-post.png" (put it in public/blog-covers)
  draft: boolean;
  minutes: number;
  headings: Heading[];
  body: string; // MDX without frontmatter
};

// One list for the home page, /blog and RSS: my MDX posts, dev.to posts and the posts listed in
// content/external-posts.json (Medium, the siftwise blog...). Pinned dev.to posts come first.
export type Entry = {
  title: string;
  href: string;
  date: string;
  summary?: string;
  tags: string[];
  minutes?: number;
  cover?: string; // image URL; no cover means a text-only card
  source: string; // "blog", "dev.to", or the name given in external-posts.json
  pinned?: boolean;
};

// Drafts show while running `npm run dev`, never in a production build.
const showDrafts = process.env.NODE_ENV === "development";

function readingMinutes(text: string) {
  const words = text.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// ## and ### headings outside code blocks, with the same ids rehype-slug gives them.
function headingsOf(body: string): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  let inCode = false;
  for (const line of body.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
    if (inCode) continue;
    const m = line.match(/^(##|###)\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const text = m[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "")
      .trim();
    out.push({ depth: m[1].length as 2 | 3, text, id: slugger.slug(text) });
  }
  return out;
}

function toDate(d: unknown) {
  // gray-matter turns `date: 2026-12-16` into a Date
  return d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? "");
}

export function getLocalPosts(): LocalPost[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
      return {
        slug: file.replace(/\.mdx$/, ""),
        title: String(data.title ?? file),
        date: toDate(data.date),
        summary: String(data.summary ?? ""),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        cover: data.cover ? String(data.cover) : undefined,
        draft: Boolean(data.draft),
        minutes: readingMinutes(content),
        headings: headingsOf(content),
        body: content,
      };
    })
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getLocalPost(slug: string) {
  const posts = getLocalPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  if (i === -1) return null;
  // List is newest first: "previous" is the older post, "next" the newer one.
  return { post: posts[i], older: posts[i + 1], newer: posts[i - 1] };
}

export async function getEntries(): Promise<Entry[]> {
  const local: Entry[] = getLocalPosts().map((p) => ({
    title: p.title,
    href: `/blog/${p.slug}`,
    date: p.date,
    summary: p.summary,
    tags: p.tags,
    minutes: p.minutes,
    cover: p.cover,
    source: "blog",
  }));
  const devto: Entry[] = (await getPosts()).map((p) => ({
    title: p.title,
    href: p.url,
    date: p.date,
    summary: p.summary,
    tags: p.tags,
    minutes: p.minutes,
    cover: p.cover,
    source: "dev.to",
    pinned: p.pinned,
  }));
  const external: Entry[] = (externalContent as { posts: ExternalPost[] }).posts.map((p) => ({
    title: p.title,
    href: p.url,
    date: p.date,
    summary: p.summary || undefined,
    tags: p.tags,
    cover: p.cover || undefined,
    source: p.source,
  }));
  return [...local, ...devto, ...external].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || +new Date(b.date) - +new Date(a.date));
}

export { fmtDate } from "@/lib/format";
