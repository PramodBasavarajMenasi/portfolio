import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { getLocalPosts } from "@/lib/blog";

// Pages on this site: home, /resume, /blog and every published MDX post. Posts on dev.to, Medium
// etc. are in the merged blog list but not here: a sitemap may only list this site's own URLs.
// The editor (/keystatic) is never listed.
export default function sitemap(): MetadataRoute.Sitemap {
  const site = profile.siteUrl;
  const posts = getLocalPosts().filter((p) => !p.draft);
  const latest = posts[0]?.date;
  return [
    { url: site, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/resume`, lastModified: profile.resume.updated || undefined, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/blog`, lastModified: latest, changeFrequency: "weekly", priority: 0.8 },
    ...posts.map((p) => ({ url: `${site}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
