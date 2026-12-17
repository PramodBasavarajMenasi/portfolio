import { profile } from "@/data/profile";
import { getEntries } from "@/lib/blog";

// RSS 2.0 feed of every post: MDX posts link to this site, dev.to posts link to dev.to.
export const revalidate = 86400;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const site = profile.siteUrl;
  const entries = await getEntries();
  const items = entries
    .map((e) => {
      const link = e.href.startsWith("/") ? `${site}${e.href}` : e.href;
      return `    <item>
      <title>${esc(e.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${new Date(e.date).toUTCString()}</pubDate>
${e.summary ? `      <description>${esc(e.summary)}</description>\n` : ""}${e.tags.map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(profile.name)}: writing</title>
    <link>${site}/blog</link>
    <description>Posts on building developer tools, CI, testing and AI.</description>
    <language>en</language>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
