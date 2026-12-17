import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";

export default function robots(): MetadataRoute.Robots {
  return {
    // The editor (/admin -> /keystatic) and its API are never crawled.
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/keystatic", "/api/"] },
    sitemap: `${profile.siteUrl}/sitemap.xml`,
    host: profile.siteUrl,
  };
}
