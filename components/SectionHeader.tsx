// One header style for every section: small green label, big title, one-line description.
export default function SectionHeader({
  id,
  label,
  title,
  description,
  children,
}: {
  id: string;
  label: string;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-10 sm:mb-14">
      <p className="text-lg font-medium text-link sm:text-xl">{label}</p>
      <h2 id={id} className="mt-2 text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
        {title}
      </h2>
      {description && <p className="mt-3 max-w-[60ch] text-lg text-ink-2">{description}</p>}
      {children}
    </header>
  );
}

// Section wrapper with the shared vertical rhythm (72px mobile, 120px desktop).
export function Section({
  id,
  labelledBy,
  children,
}: {
  id?: string;
  labelledBy: string;
  children: React.ReactNode;
}) {
  return (
    // The anchor id sits on the content, not the padded section, so links land on the header.
    <section aria-labelledby={labelledBy} className="pt-18 sm:pt-30">
      <div id={id} className="scroll-mt-[88px]">
        {children}
      </div>
    </section>
  );
}
