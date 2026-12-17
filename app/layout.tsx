import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { profile } from "@/data/profile";

const description =
  "Pramod Basavaraj Menasi builds AI and developer tools in Bengaluru: siftwise (test impact analysis for CI), physics transformers, medical ML and RL environments.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: `${profile.name}, AI & software engineer`,
  description,
  openGraph: { title: profile.name, description, type: "website", url: "/" },
  twitter: { card: "summary_large_image", title: profile.name, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8f1" },
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
  ],
};

// Runs before paint so the saved or system theme never flashes.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');}catch(e){}var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* The public pages add the 3D background and smooth scroll in app/(site)/layout.tsx;
          the editor at /keystatic uses this layout alone. */}
      <body>{children}</body>
    </html>
  );
}
