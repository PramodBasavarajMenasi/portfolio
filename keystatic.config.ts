// The editor at /keystatic (also /admin). It edits the files in content/ and the uploads in public/.
//   npm run dev   -> "local" mode: saves straight to the files on this computer, no login.
//   on Vercel     -> "github" mode: log in with GitHub; saving makes a commit to the repo and Vercel
//                    redeploys. Only GitHub accounts with write access to the repo can save.
// Each JSON file's shape must match lib/content-schema.ts (the build checks it). Every field in a
// file has to be listed here, or the editor drops it when it saves.
import { collection, config, fields, singleton } from "@keystatic/core";

const REPO = { owner: "PramodBasavarajMenasi", name: "portfolio" } as const;

const text = (label: string, opts: { multiline?: boolean; description?: string } = {}) => fields.text({ label, ...opts });
const list = (label: string, itemLabel = "Item") =>
  fields.array(fields.text({ label: itemLabel }), { label, itemLabel: (p) => p.value || itemLabel });
const links = (label = "Links") =>
  fields.array(fields.object({ label: text("Label"), href: fields.text({ label: "URL" }) }), {
    label,
    itemLabel: (p) => p.fields.label.value || "Link",
  });

export default config({
  storage: process.env.NODE_ENV === "development" ? { kind: "local" } : { kind: "github", repo: REPO },
  ui: {
    brand: { name: "Pramod's site" },
    navigation: {
      Writing: ["posts", "externalPosts", "devto", "youtube"],
      Profile: ["profile", "resume", "achievements", "experience", "projects"],
    },
  },

  collections: {
    // content/blog/<slug>.mdx: the file name is the URL, /blog/<slug>
    posts: collection({
      label: "Blog posts",
      slugField: "title",
      path: "content/blog/*",
      format: { contentField: "body" },
      entryLayout: "content",
      columns: ["title", "date"],
      schema: {
        title: fields.slug({ name: { label: "Title" } }),
        date: fields.date({ label: "Date", validation: { isRequired: true } }),
        summary: text("Summary", { multiline: true, description: "One or two sentences for the post card." }),
        tags: list("Tags", "Tag"),
        cover: fields.image({
          label: "Cover image",
          description: "Optional. About 1000x420. No cover = a text-only card.",
          directory: "public/blog-covers",
          publicPath: "/blog-covers/",
        }),
        draft: fields.checkbox({ label: "Draft", description: "Drafts show in npm run dev only.", defaultValue: false }),
        body: fields.mdx({
          label: "Body",
          options: { image: { directory: "public/blog-images", publicPath: "/blog-images/" } },
        }),
      },
    }),
  },

  singletons: {
    externalPosts: singleton({
      label: "External posts (Medium etc.)",
      path: "content/external-posts",
      format: { data: "json" },
      schema: {
        posts: fields.array(
          fields.object({
            title: text("Title"),
            url: fields.url({ label: "URL", validation: { isRequired: true } }),
            date: fields.date({ label: "Date", validation: { isRequired: true } }),
            summary: text("Summary", { multiline: true }),
            tags: list("Tags", "Tag"),
            cover: text("Cover image", { description: "Optional: a full https:// image URL or /blog-covers/x.png" }),
            source: text("Source", { description: 'Shown on the card, e.g. "Medium"' }),
          }),
          { label: "Posts", itemLabel: (p) => p.fields.title.value || "Post" },
        ),
      },
    }),

    devto: singleton({
      label: "dev.to: hide / pin",
      path: "content/devto",
      format: { data: "json" },
      schema: {
        hide: list("Hide these posts (dev.to URL or article id)", "Post"),
        pin: list("Pin these posts to the top (dev.to URL or article id)", "Post"),
      },
    }),

    youtube: singleton({
      label: "YouTube",
      path: "content/youtube",
      format: { data: "json" },
      schema: {
        auto: fields.checkbox({
          label: "Show the latest videos from the channel automatically",
          description: "Off = show only the videos listed below.",
          defaultValue: true,
        }),
        hide: list("Hide these videos (video id, e.g. 8BHgAHwtghM)", "Video id"),
        pin: list("Pin these videos first (video id)", "Video id"),
        videos: fields.array(
          fields.object({
            id: text("Video id", { description: "The part after watch?v= in the URL" }),
            title: text("Title (optional, overrides YouTube's)"),
            short: fields.checkbox({ label: "This is a Short", defaultValue: false }),
            date: fields.date({ label: "Date (optional)" }),
          }),
          { label: "Extra videos", itemLabel: (p) => p.fields.title.value || p.fields.id.value || "Video" },
        ),
      },
    }),

    profile: singleton({
      label: "Intro, tags and photo",
      path: "content/profile",
      format: { data: "json" },
      schema: {
        intro: text("Intro paragraph", { multiline: true }),
        roleTags: list("Role tags", "Tag"),
        // Field key "me" makes the upload public/photo/me.<ext>
        me: fields.image({ label: "Hero photo", description: "A square photo, 800px or larger, looks sharpest.", directory: "public/photo", publicPath: "/photo/" }),
      },
    }),

    resume: singleton({
      label: "Resume",
      path: "content/resume",
      format: { data: "json" },
      schema: {
        // Field key = file name: uploads are saved as public/resume/Pramod-Menasi-Resume.pdf
        "Pramod-Menasi-Resume": fields.file({
          label: "Resume PDF",
          description: "Upload a new PDF to replace the old one.",
          directory: "public/resume",
          publicPath: "/resume/",
          validation: { isRequired: true },
        }),
        updated: fields.date({ label: "Updated on", description: "Shown on /resume. Leave empty to use the file's date." }),
      },
    }),

    achievements: singleton({
      label: "Hero stat tiles",
      path: "content/achievements",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            value: text("Value", { description: 'The first number counts up, e.g. "17 / 200+"' }),
            label: text("Label"),
            icon: text("Kind", { description: '"download" shows the live Hugging Face total instead of Value' }),
            href: text("Links to", { description: "A section, e.g. #recognition" }),
            project: text("Highlight", { description: '"siftwise" makes this the green tile; otherwise leave empty' }),
          }),
          { label: "Tiles", itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`.trim() || "Tile" },
        ),
      },
    }),

    experience: singleton({
      label: "Experience",
      path: "content/experience",
      format: { data: "json" },
      schema: {
        jobs: fields.array(
          fields.object({
            org: text("Organisation"),
            monogram: text("Monogram (2 letters)"),
            accent: text("Colour", { description: "Like #7048e8" }),
            role: text("Role"),
            dates: text("Dates", { description: "e.g. Feb 2026 – Aug 2026" }),
            location: text("Location (optional)"),
            points: list("Bullet points", "Point"),
            skills: list("Skills (first 4 show)", "Skill"),
            links: links(),
          }),
          { label: "Jobs (most recent first)", itemLabel: (p) => `${p.fields.role.value} · ${p.fields.org.value}` },
        ),
      },
    }),

    projects: singleton({
      label: "Projects",
      path: "content/projects",
      format: { data: "json" },
      schema: {
        projects: fields.array(
          fields.object({
            id: text("Id", { description: "lowercase-with-dashes, unique" }),
            short: text("Short name (dock label)"),
            name: text("Name"),
            year: text("Year"),
            tagline: text("Tagline (dock window)"),
            summary: text("Summary (project card)", { multiline: true }),
            stack: list("Stack (first 4 show)", "Tech"),
            uses: list("Uses", "Skill"),
            points: list("Details (drawer bullet points)", "Point"),
            links: links(),
            status: text("Status (optional)", { description: 'e.g. "In progress"' }),
            accent: text("Colour", { description: "Like #e8590c" }),
            group: fields.select({
              label: "Group",
              options: [
                { label: "Featured", value: "featured" },
                { label: "AI & ML", value: "ai" },
                { label: "Agents & RL", value: "agents" },
                { label: "Hardware & embedded", value: "hardware" },
              ],
              defaultValue: "ai",
            }),
            repo: text("GitHub repo name (for stars)", { description: "Optional" }),
          }),
          { label: "Projects (dock order)", itemLabel: (p) => p.fields.name.value || "Project" },
        ),
      },
    }),
  },
});
