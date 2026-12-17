import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { glyphs } from "@/components/ProjectIcon";
import { profile, projects } from "@/data/profile";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same neutrals as the light theme in globals.css
const c = { bg: "#fbfbfa", surface: "#ffffff", ink: "#191918", ink2: "#5f5e5b", ink3: "#8b8a86", line: "#e7e7e3" };

function geist(file: string) {
  return readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans", file));
}

// A few project tiles, like the dock on the site
const DOCK = ["siftwise", "verdictwise", "physics", "sfn", "incidentops", "aes"];

export default async function Image() {
  // Medium, not Regular: satori spaces some words in Geist-Regular.ttf unevenly.
  const [semibold, medium] = await Promise.all([geist("Geist-SemiBold.ttf"), geist("Geist-Medium.ttf")]);
  const dock = DOCK.map((id) => projects.find((p) => p.id === id)).filter((p) => p !== undefined);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: c.bg, color: c.ink, fontFamily: "Geist", padding: 48 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            background: c.surface,
            border: `1px solid ${c.line}`,
            borderRadius: 28,
            boxShadow: "0 8px 24px rgba(15,15,15,0.06)",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, height: 56, padding: "0 24px", borderBottom: `1px solid ${c.line}` }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((col) => (
              <div key={col} style={{ width: 14, height: 14, borderRadius: 7, background: col }} />
            ))}
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "40px 56px 44px" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, fontWeight: 500, color: c.ink3 }}>Hi, I&apos;m</div>
              <div style={{ fontSize: 76, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.02, marginTop: 8 }}>{profile.name}</div>
              {/* one span per character: satori kerns "ft" when drawing but not when measuring, which leaves a gap */}
              <div style={{ display: "flex", fontSize: 36, fontWeight: 500, color: c.ink2, marginTop: 18, whiteSpace: "pre" }}>
                {[...profile.role].map((ch, i) => (
                  <span key={i}>{ch}</span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: 14 }}>
                {dock.map((p) => (
                  <div
                    key={p.id}
                    style={{ width: 64, height: 64, borderRadius: 17, background: p.accent, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}
                  >
                    <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      {glyphs[p.id]}
                    </svg>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 24, fontWeight: 500, color: c.ink3 }}>{profile.siteUrl.replace("https://", "")}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
