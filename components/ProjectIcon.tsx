// One simple glyph per project, drawn in white on the project's accent tile. Used only in the dock.
export const glyphs: Record<string, React.ReactNode> = {
  // funnel: picks the tests that matter
  siftwise: <path d="M5 6h14l-5.5 6.5V18l-3 1.5v-7L5 6Z" />,
  // shield with a check: verification
  verdictwise: (
    <>
      <path d="M12 3.5 19 6v5.5c0 4.2-3 7.4-7 8.9-4-1.5-7-4.7-7-8.9V6l7-2.5Z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </>
  ),
  // atom
  physics: (
    <>
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="8.5" ry="3.4" />
      <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(120 12 12)" />
    </>
  ),
  // pulse line
  sfn: <path d="M3 12h4l2-5 3.5 10L15 9l1.5 3H21" />,
  // bell
  incidentops: (
    <>
      <path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5l1.5-1.5Z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  // stacked layers
  transformer: (
    <>
      <path d="m12 4 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </>
  ),
  // split tokens
  bpe: (
    <>
      <rect x="3.5" y="8" width="6" height="8" rx="1.5" />
      <rect x="11" y="8" width="4" height="8" rx="1.5" />
      <rect x="16.5" y="8" width="4" height="8" rx="1.5" />
    </>
  ),
  // candlesticks
  crypto: (
    <>
      <path d="M7 4v16M12 7v12M17 3v14" />
      <rect x="5.5" y="8" width="3" height="7" rx="0.6" fill="currentColor" />
      <rect x="10.5" y="10" width="3" height="5" rx="0.6" />
      <rect x="15.5" y="6" width="3" height="6" rx="0.6" fill="currentColor" />
    </>
  ),
  // lock
  aes: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      <circle cx="12" cy="15.2" r="1.2" fill="currentColor" />
    </>
  ),
  // flask with a ring: chemistry
  deepchem: (
    <>
      <path d="M9.5 3.5h5M10.5 3.5v5L5.5 18a1.8 1.8 0 0 0 1.6 2.5h9.8a1.8 1.8 0 0 0 1.6-2.5l-5-9.5v-5" />
      <path d="M7.8 14h8.4" />
    </>
  ),
  // lightning bolt: faster inference
  onnx: <path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12l1-7Z" />,
  // trending arrow
  upsell: (
    <>
      <path d="m4 16.5 5.5-5.5 3.5 3.5L20 7.5" />
      <path d="M14.5 7.5H20V13" />
    </>
  ),
  // requests merging to one grant
  arbiter: (
    <>
      <path d="M4 6h5l4 6M4 12h9M4 18h5l4-6" />
      <path d="M13 12h7M17 9l3 3-3 3" />
    </>
  ),
  // light bulb
  nightlight: (
    <>
      <path d="M9 17.5h6M10 20.5h4" />
      <path d="M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.8.6 1.3 1.5 1.3 2.5v1.6h4v-1.6c0-1 .5-1.9 1.3-2.5A5.5 5.5 0 0 0 12 3.5Z" />
    </>
  ),
};

export default function ProjectIcon({
  id,
  accent,
  size = 48,
  className = "",
}: {
  id: string;
  accent: string;
  size?: number | "fill"; // "fill" takes the parent's size (used by the magnifying dock)
  className?: string;
}) {
  const fill = size === "fill";
  return (
    <span
      aria-hidden
      className={`grid place-items-center text-white ${className}`}
      style={{
        width: fill ? "100%" : size,
        height: fill ? "100%" : size,
        background: accent,
        borderRadius: fill ? "26%" : (size as number) * 0.26,
      }}
    >
      <svg viewBox="0 0 24 24" width={fill ? "56%" : (size as number) * 0.56} height={fill ? "56%" : (size as number) * 0.56} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {glyphs[id] ?? <circle cx="12" cy="12" r="6" />}
      </svg>
    </span>
  );
}
