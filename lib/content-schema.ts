// Shapes of the hand-edited files in content/. The build checks every file against these and
// stops with a clear message (file + field) if something is wrong. The admin (/keystatic)
// writes the same shapes.
//
// Only types leave this file for the site's own code, so zod never reaches the browser bundle.
// Relative imports only: next.config.ts loads this file before path aliases exist.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use the format YYYY-MM-DD, e.g. 2026-12-16");
const optionalDate = z.union([z.literal(""), date]);
const url = z.string().url("must be a full URL starting with https://");
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "must be a colour like #2563eb");
const link = z.object({ label: z.string().min(1), href: z.string() });
// A site path (/photo/me.jpeg) or a full URL
const imageSrc = z.union([z.literal(""), z.string().startsWith("/", "must start with / or https://"), url]);

export const profileSchema = z.object({
  intro: z.string().min(1),
  roleTags: z.array(z.string().min(1)),
  // Hero photo. The key is "me" because the editor names an upload after its field: public/photo/me.jpeg
  me: imageSrc.optional(), // missing or "" hides the hero photo
});

// The PDF's key is its file name because the editor names an upload after its field.
export const resumeSchema = z.object({
  "Pramod-Menasi-Resume": z.string().startsWith("/", "must be a path like /resume/Pramod-Menasi-Resume.pdf").endsWith(".pdf", "must be a .pdf"),
  updated: optionalDate.nullable().optional(), // empty uses the PDF's file date
});

export const achievementsSchema = z.object({
  items: z.array(
    z.object({
      value: z.string().min(1),
      label: z.string().min(1),
      icon: z.string(), // "download" takes the live Hugging Face total
      href: z.string(),
      project: z.string(), // "siftwise" makes it the green highlight tile
    }),
  ),
});

export const experienceSchema = z.object({
  jobs: z.array(
    z.object({
      org: z.string().min(1),
      monogram: z.string(),
      accent: color,
      role: z.string().min(1),
      dates: z.string().min(1),
      location: z.string(),
      points: z.array(z.string().min(1)),
      skills: z.array(z.string().min(1)),
      links: z.array(link),
    }),
  ),
});

export const projectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and - only"),
  short: z.string().min(1),
  name: z.string().min(1),
  year: z.string(),
  tagline: z.string(),
  summary: z.string(),
  stack: z.array(z.string().min(1)),
  uses: z.array(z.string()).default([]),
  points: z.array(z.string().min(1)),
  links: z.array(link),
  status: z.string(),
  accent: color,
  group: z.enum(["featured", "ai", "agents", "hardware"]),
  repo: z.string(), // GitHub repo name for the live star count, or ""
});
export const projectsSchema = z.object({
  projects: z.array(projectSchema).superRefine((list, ctx) => {
    const seen = new Set<string>();
    list.forEach((p, i) => {
      if (seen.has(p.id)) ctx.addIssue({ code: "custom", path: [i, "id"], message: `"${p.id}" is used twice; ids must be unique` });
      seen.add(p.id);
    });
  }),
});

export const externalPostsSchema = z.object({
  posts: z.array(
    z.object({
      title: z.string().min(1),
      url,
      date,
      summary: z.string(),
      tags: z.array(z.string()),
      cover: imageSrc,
      source: z.string().min(1), // shown on the card, e.g. "Medium"
    }),
  ),
});

export const devtoSchema = z.object({
  hide: z.array(z.string().min(1)), // dev.to URL or article id
  pin: z.array(z.string().min(1)),
});

const videoId = z.string().regex(/^[A-Za-z0-9_-]{11}$/, "must be an 11-character YouTube video id, e.g. 8BHgAHwtghM");
export const youtubeSchema = z.object({
  auto: z.boolean(),
  hide: z.array(videoId),
  pin: z.array(videoId),
  videos: z.array(
    z.object({
      id: videoId,
      title: z.string().optional(), // overrides the YouTube title
      short: z.boolean().optional(),
      date: optionalDate.nullable().optional(), // only needed for videos the RSS feed doesn't list
    }),
  ),
});

export type ProfileContent = z.infer<typeof profileSchema>;
export type ResumeContent = z.infer<typeof resumeSchema>;
export type Achievement = z.infer<typeof achievementsSchema>["items"][number];
export type Job = z.infer<typeof experienceSchema>["jobs"][number];
export type Project = z.infer<typeof projectSchema>;
export type ExternalPost = z.infer<typeof externalPostsSchema>["posts"][number];
export type DevtoControls = z.infer<typeof devtoSchema>;
export type YoutubeControls = z.infer<typeof youtubeSchema>;

const FILES: [string, z.ZodType][] = [
  ["content/profile.json", profileSchema],
  ["content/resume.json", resumeSchema],
  ["content/achievements.json", achievementsSchema],
  ["content/experience.json", experienceSchema],
  ["content/projects.json", projectsSchema],
  ["content/external-posts.json", externalPostsSchema],
  ["content/devto.json", devtoSchema],
  ["content/youtube.json", youtubeSchema],
];

// Checks every content file. Returns a list of readable problems; empty means all good.
export function checkContent(root = process.cwd()): string[] {
  const problems: string[] = [];
  const read = (file: string) => {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    try {
      return JSON.parse(text);
    } catch (e) {
      problems.push(`${file}: not valid JSON (${(e as Error).message}). Check for a missing comma or quote.`);
      return undefined;
    }
  };
  const publicFile = (file: string, field: string, src: string) => {
    if (src.startsWith("/") && !fs.existsSync(path.join(root, "public", src)))
      problems.push(`${file} → ${field}: the file public${src} does not exist`);
  };

  for (const [file, schema] of FILES) {
    if (!fs.existsSync(path.join(root, file))) {
      problems.push(`${file}: file is missing`);
      continue;
    }
    const data = read(file);
    if (data === undefined) continue;
    const result = schema.safeParse(data);
    if (!result.success) {
      for (const issue of result.error.issues) problems.push(`${file} → ${issue.path.join(".") || "(top level)"}: ${issue.message}`);
      continue;
    }
    // Files the JSON points at must exist
    const v = result.data as Record<string, any>;
    if (file.endsWith("profile.json") && v.me) publicFile(file, "me", v.me);
    if (file.endsWith("resume.json")) publicFile(file, "Pramod-Menasi-Resume", v["Pramod-Menasi-Resume"]);
    if (file.endsWith("external-posts.json")) v.posts.forEach((p: ExternalPost, i: number) => p.cover && publicFile(file, `posts.${i}.cover`, p.cover));
  }
  return problems;
}

export function assertContent(root = process.cwd()) {
  const problems = checkContent(root);
  if (problems.length) {
    throw new Error(`\n\nThe content/ folder has ${problems.length} problem(s):\n  - ${problems.join("\n  - ")}\n\nFix them and run the build again (content/README.md shows the expected shapes).\n`);
  }
}
