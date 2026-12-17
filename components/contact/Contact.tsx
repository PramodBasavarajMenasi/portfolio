import CopyEmail from "@/components/contact/CopyEmail";
import { profile } from "@/data/profile";
import { ArrowOut, btnGhost, btnSecondary, card, ext } from "@/lib/ui";

export default function Contact() {
  const links: [string, string, boolean][] = [
    ["Resume", "/resume", true],
    ["LinkedIn", profile.links.linkedin, false],
    ["GitHub", profile.links.github, false],
    ["YouTube", profile.links.youtube, false],
    ["dev.to", profile.links.devto, false],
    ["Hugging Face", profile.links.huggingface, false],
  ];

  return (
    <div className={card}>
      <p className="text-lg font-medium text-link sm:text-xl">Contact</p>
      <h2 id="contact-title" className="mt-2 text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-6xl">
        Let&apos;s build something.
      </h2>
      <p className="mt-4 max-w-[60ch] text-[1.0625rem] leading-[1.65] text-ink-2">
        Open to full-time roles and internships in AI engineering, developer tools and backend. Email is the fastest way to reach me.
      </p>

      <div className="mt-12 sm:mt-14">
        <CopyEmail email={profile.email} />
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {links
          .filter(([, href]) => href)
          .map(([label, href, primary]) => (
            <li key={label}>
              {/* Resume opens the /resume page on this site; the rest are external */}
              <a href={href} {...(primary ? {} : ext)} className={`w-full ${primary ? btnSecondary : btnGhost}`}>
                {label}
                {!primary && <ArrowOut />}
              </a>
            </li>
          ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const nav: [string, string][] = [
    ["Experience", "/#experience"],
    ["siftwise", "/#siftwise"],
    ["Projects", "/#work"],
    ["Writing", "/blog"],
    ["Contact", "/#contact"],
  ];
  return (
    <footer className="container-site mt-18 pb-10 sm:mt-24">
      <div className="flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <a href="/" className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-ink">
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[0.72rem] font-bold text-bg">
              PM
            </span>
            {profile.shortName}
          </a>
          <p className="mt-2 text-sm text-ink-3">{profile.role}, {profile.location}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.92rem] text-ink-2">
            {nav.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href="/rss.xml" className="inline-flex items-center gap-1 hover:text-ink">
                <svg aria-hidden viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M3 3.5a9.5 9.5 0 0 1 9.5 9.5M3 7.5A5.5 5.5 0 0 1 8.5 13" />
                  <circle cx="3.8" cy="12.2" r="0.9" fill="currentColor" stroke="none" />
                </svg>
                RSS
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <p className="mt-8 flex flex-wrap justify-between gap-2 text-[0.85rem] text-ink-3">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Built with Next.js</span>
      </p>
    </footer>
  );
}
