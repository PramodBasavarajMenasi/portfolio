import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import SiteHeader from "@/components/SiteHeader";
import { Footer } from "@/components/contact/Contact";
import { profile } from "@/data/profile";
import { getEntries } from "@/lib/blog";

export const revalidate = 86400; // dev.to posts refresh daily

export const metadata: Metadata = {
  title: `Writing · ${profile.shortName}`,
  description: "Posts on building siftwise, CI, testing and AI tools, from this site and dev.to.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } },
};

export default async function BlogIndex() {
  const entries = await getEntries();
  return (
    <>
      <SiteHeader />
      <main id="main" className="container-site pt-12 sm:pt-20">
        <header className="mb-10 sm:mb-12">
          <p className="text-lg font-medium text-link sm:text-xl">Writing</p>
          <h1 className="mt-2 text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">All posts</h1>
          <p className="mt-3 max-w-[60ch] text-lg text-ink-2">
            Posts from this site and from{" "}
            <a href={profile.links.devto} target="_blank" rel="noreferrer" className="font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current">
              dev.to
            </a>
            , newest first.{" "}
            <a href="/rss.xml" className="font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-link hover:decoration-current">
              RSS
            </a>
          </p>
        </header>
        <BlogList entries={entries} />
      </main>
      <Footer />
    </>
  );
}
