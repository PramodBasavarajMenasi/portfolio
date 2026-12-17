import { MIN_STARS, fallbackHub, fallbackPosts, fallbackStars, profile } from "@/data/profile";
import devtoControls from "@/content/devto.json";
import youtubeControls from "@/content/youtube.json";
import type { DevtoControls, YoutubeControls } from "@/lib/content-schema";

// Data is fetched at build time and refreshed once a day on Vercel.
const DAY = 60 * 60 * 24;

export type Post = { id?: string; title: string; url: string; date: string; tags: string[]; minutes?: number; summary?: string; cover?: string; pinned?: boolean };

// Emoji are stripped from titles and summaries that come from outside (dev.to, YouTube).
export const noEmoji = (t: string) =>
  t
    .replace(/(?![\u00A9\u00AE\u2122])[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu, "") // keeps © ® ™
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([:,.!?])/g, "$1")
    .trim();

// dev.to posts load automatically. content/devto.json hides some (by URL or article id) and
// pins some to the top of every list.
export async function getPosts(): Promise<Post[]> {
  const c = devtoControls as DevtoControls;
  const matches = (list: string[], p: Post) => list.some((x) => x === p.url || x === p.id || p.url.replace(/\/$/, "") === x.replace(/\/$/, ""));
  return (await fetchDevto()).filter((p) => !matches(c.hide, p)).map((p) => ({ ...p, pinned: matches(c.pin, p) }));
}

async function fetchDevto(): Promise<Post[]> {
  try {
    const res = await fetch(`https://dev.to/api/articles?username=${profile.devtoUser}&per_page=10`, {
      next: { revalidate: DAY },
    });
    if (!res.ok) throw new Error(String(res.status));
    const data: any[] = await res.json();
    if (!data.length) return fallbackPosts;
    return data.map((a) => ({
      id: String(a.id),
      title: noEmoji(a.title),
      url: a.url,
      date: a.published_at,
      tags: a.tag_list ?? [],
      minutes: a.reading_time_minutes,
      summary: a.description ? noEmoji(a.description) : undefined,
      cover: a.cover_image || a.social_image || undefined, // real cover from dev.to (1000x420)
    }));
  } catch {
    return fallbackPosts;
  }
}

export type HubModel = { id: string; likes: number; downloads: number; task: string };
export type HubDataset = { id: string; likes: number; downloads: number; tasks: string[]; size: string; modalities: string[] };
export type HubSpace = { id: string; title: string; likes: number; sdk: string };
export type Hub = { models: HubModel[]; datasets: HubDataset[]; spaces: HubSpace[]; modelCount: number; totalDownloads: number };

// Hugging Face's plain `downloads` field is the last 30 days only, so ask for all-time downloads
// and likes explicitly. With expand[], only the listed fields come back.
const HF = "https://huggingface.co/api";
const expand = "expand[]=downloadsAllTime&expand[]=likes";

// "size_categories:1K<n<10K" -> "1K–10K examples"
function sizeLabel(tags: string[]) {
  const raw = tags.find((t) => t.startsWith("size_categories:"))?.split(":")[1];
  if (!raw) return "";
  return raw.replace(/^(\S+)<n<(\S+)$/, "$1–$2").replace(/^n<(\S+)$/, "under $1").replace(/^n>(\S+)$/, "over $1") + " examples";
}
const tagValues = (tags: string[], key: string) => tags.filter((t) => t.startsWith(key + ":")).map((t) => t.split(":")[1]);

export async function getHub(): Promise<Hub> {
  try {
    const opts = { next: { revalidate: DAY } };
    const [m, d, sp] = await Promise.all([
      fetch(`${HF}/models?author=${profile.hfUser}&limit=100&${expand}&expand[]=pipeline_tag`, opts),
      fetch(`${HF}/datasets?author=${profile.hfUser}&limit=100&${expand}&expand[]=tags`, opts),
      fetch(`${HF}/spaces?author=${profile.hfUser}&limit=100&expand[]=likes&expand[]=sdk&expand[]=cardData`, opts),
    ]);
    if (!m.ok || !d.ok) throw new Error("hub");
    const byScore = (a: { likes: number; downloads: number }, b: { likes: number; downloads: number }) => b.likes * 10 + b.downloads - (a.likes * 10 + a.downloads);
    const models: HubModel[] = ((await m.json()) as any[])
      .map((x) => ({ id: x.id, likes: x.likes ?? 0, downloads: x.downloadsAllTime ?? 0, task: x.pipeline_tag ?? "" }))
      .sort(byScore);
    const datasets: HubDataset[] = ((await d.json()) as any[])
      .map((x) => {
        const tags: string[] = x.tags ?? [];
        return {
          id: x.id,
          likes: x.likes ?? 0,
          downloads: x.downloadsAllTime ?? 0,
          tasks: tagValues(tags, "task_categories"),
          size: sizeLabel(tags),
          modalities: tagValues(tags, "modality"),
        };
      })
      .sort(byScore);
    const spaces: HubSpace[] = sp.ok
      ? ((await sp.json()) as any[]).map((x) => ({ id: x.id, title: x.cardData?.title ?? x.id.split("/")[1], likes: x.likes ?? 0, sdk: x.sdk ?? "" }))
      : fallbackHub.spaces;
    if (!datasets.length && !models.length) throw new Error("empty");
    const totalDownloads = [...models, ...datasets].reduce((n, x) => n + x.downloads, 0);
    return { modelCount: models.length, models, datasets, spaces, totalDownloads };
  } catch {
    return fallbackHub;
  }
}

// "4,763" -> "4.7k+", used by the hero tile so it always matches the Hugging Face section.
export function compactCount(n: number) {
  if (n < 1000) return String(n);
  return `${Math.floor(n / 100) / 10}k+`;
}

// Star counts for all public repos in one unauthenticated request (60/hour limit).
// Returns { repoName: stars } for repos with at least MIN_STARS, so every place that shows
// stars (cards, drawer, dock, siftwise) hides small counts. Falls back to the snapshot in profile.ts.
export async function getStars(): Promise<Record<string, number>> {
  const all = await getAllStars();
  return Object.fromEntries(Object.entries(all).filter(([, n]) => n >= MIN_STARS));
}

async function getAllStars(): Promise<Record<string, number>> {
  try {
    const res = await fetch(`https://api.github.com/users/${profile.githubUser}/repos?per_page=100&type=owner`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: DAY },
    });
    if (!res.ok) throw new Error(String(res.status));
    const repos: { name: string; stargazers_count: number }[] = await res.json();
    return Object.fromEntries(repos.map((r) => [r.name, r.stargazers_count]));
  } catch {
    return fallbackStars;
  }
}

// Videos for the YouTube block, controlled by content/youtube.json:
//   auto: true  -> latest videos from the channel RSS feed + your manual "videos"
//   auto: false -> only your manual "videos"
//   hide: video ids never shown; pin: ids shown first, in that order.
// The kids / moral-story filter (profile.youtube.skipIf) applies to feed videos.
export type Video = { id: string; title: string; date: string; short: boolean };
const fallbackVideos: Video[] = [
  { id: "8BHgAHwtghM", title: "siftwise explained in 5 minutes: run only the tests your change can affect", date: "2026-12-16T04:05:51+00:00", short: false },
];

const decode = (t: string) =>
  t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

async function feedVideos(): Promise<(Video & { description: string })[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${profile.youtube.channelId}`, { next: { revalidate: DAY } });
    if (!res.ok) throw new Error(String(res.status));
    const xml = await res.text();
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
      const raw = decode(e.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
      return {
        id: e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? "",
        title: noEmoji(raw.replace(/\s*#shorts\b/gi, "")),
        date: e.match(/<published>([^<]+)<\/published>/)?.[1] ?? "",
        short: /#shorts\b/i.test(raw) || /\/shorts\//.test(e),
        description: decode(e.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] ?? ""),
      };
    });
  } catch {
    return fallbackVideos.map((v) => ({ ...v, description: "" }));
  }
}

// Title of a manual video the feed doesn't list (YouTube oEmbed, no key needed).
async function oembedTitle(id: string) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`, { next: { revalidate: DAY } });
    if (!res.ok) return "";
    return noEmoji(((await res.json()) as { title?: string }).title ?? "");
  } catch {
    return "";
  }
}

export async function getVideos(limit = 3): Promise<Video[]> {
  const c = youtubeControls as YoutubeControls;
  const feed = c.auto ? (await feedVideos()).filter((v) => v.id && !profile.youtube.skipIf.test(`${v.title} ${v.description}`)) : [];
  const byId = new Map<string, Video>(feed.map(({ description, ...v }) => [v.id, v]));
  for (const m of c.videos) {
    const known = byId.get(m.id);
    byId.set(m.id, {
      id: m.id,
      title: m.title || known?.title || (await oembedTitle(m.id)) || "YouTube video",
      date: m.date || known?.date || "",
      short: m.short ?? known?.short ?? false,
    });
  }
  const pinRank = (id: string) => {
    const i = c.pin.indexOf(id);
    return i === -1 ? Infinity : i;
  };
  const list = [...byId.values()]
    .filter((v) => !c.hide.includes(v.id))
    .sort((a, b) => pinRank(a.id) - pinRank(b.id) || +new Date(b.date || 0) - +new Date(a.date || 0));
  return list.slice(0, limit);
}
