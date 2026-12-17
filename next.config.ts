import type { NextConfig } from "next";
import { assertContent } from "./lib/content-schema";

// Stop early, with a clear message, if a file in content/ has a typo.
assertContent();

const nextConfig: NextConfig = {
  images: {
    // dev.to post covers (cover_image / social_image from the dev.to API)
    remotePatterns: [
      { protocol: "https", hostname: "media2.dev.to" },
      { protocol: "https", hostname: "dev-to-uploads.s3.amazonaws.com" },
    ],
  },
  // The editor lives at /keystatic (Keystatic's own fixed path); /admin is a short way in.
  async redirects() {
    return [
      { source: "/admin", destination: "/keystatic", permanent: false },
      { source: "/admin/:path*", destination: "/keystatic/:path*", permanent: false },
    ];
  },
  // Keep the editor out of search engines even if someone links to it.
  async headers() {
    return [
      { source: "/keystatic/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/keystatic/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
