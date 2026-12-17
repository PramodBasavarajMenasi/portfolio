import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import { Footer } from "@/components/contact/Contact";
import { profile } from "@/data/profile";
import { fmtDate } from "@/lib/format";
import { ArrowOut, btnGhost, btnPrimary, ext } from "@/lib/ui";

export const metadata: Metadata = {
  title: `Resume · ${profile.shortName}`,
  description: `Resume of ${profile.name}, ${profile.role}. Download the PDF or read it here.`,
  alternates: { canonical: "/resume" },
};

// The date shown under the title: resume.updated from content/resume.json, or, if that is empty,
// the PDF's file date at build time. (On Vercel the file date is the deploy date, so set
// "updated" when you replace the PDF.)
function updatedOn() {
  if (profile.resume.updated) return profile.resume.updated;
  try {
    return fs.statSync(path.join(process.cwd(), "public", profile.resume.file)).mtime.toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

export default function ResumePage() {
  const file = profile.resume.file;
  const updated = updatedOn();
  return (
    <>
      <SiteHeader />
      <main id="main" className="container-site pt-12 sm:pt-20">
        <header className="mb-8 sm:mb-10">
          <p className="text-lg font-medium text-link sm:text-xl">Resume</p>
          <h1 className="mt-2 text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">{profile.name}</h1>
          {updated && (
            <p className="mt-3 text-lg text-ink-2">
              Updated <time dateTime={updated}>{fmtDate(updated)}</time>
            </p>
          )}
          <p className="mt-6 flex flex-wrap gap-3">
            <a href={file} download className={btnPrimary}>
              Download PDF
            </a>
            <a href={file} {...ext} className={btnGhost}>
              Open in new tab
              <ArrowOut />
            </a>
          </p>
        </header>

        {/* Phones: most mobile browsers can't show a PDF inside a page, so link to it instead */}
        <p className="rounded-2xl border border-line bg-surface p-5 text-ink-2 md:hidden">
          Tap <span className="font-medium text-ink">Open in new tab</span> to read the PDF, or download it.
        </p>

        <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-2 md:block">
          <iframe src={`${file}#view=FitH`} title={`${profile.name}, resume (PDF)`} className="block h-[85vh] w-full" />
        </div>
      </main>
      <Footer />
    </>
  );
}
