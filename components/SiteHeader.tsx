import { profile } from "@/data/profile";
import ThemeToggle from "@/components/ThemeToggle";

const nav = [
  ["Work", "/#work"],
  ["Writing", "/#writing"],
  ["Experience", "/#experience"],
  ["Contact", "/#contact"],
] as const;

export default function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-[150] border-b border-line bg-bg/90 backdrop-blur-md">
        <nav aria-label="Main" className="container-site flex h-16 items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span aria-hidden className="grid h-8 w-8 place-items-center rounded-[10px] bg-ink text-sm font-bold text-bg">
              PM
            </span>
            <span className="sr-only sm:not-sr-only">{profile.shortName}</span>
          </a>
          <div className="flex items-center gap-1 sm:gap-2">
            <ul className="hidden items-center gap-1 text-[0.95rem] text-ink-2 md:flex">
              {nav.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="rounded-lg px-3 py-1.5 transition-colors hover:bg-surface-2 hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="/resume"
              className="rounded-lg px-3 py-1.5 text-[0.95rem] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              Resume
            </a>
            <ThemeToggle />
          </div>
        </nav>
      </header>
    </>
  );
}
