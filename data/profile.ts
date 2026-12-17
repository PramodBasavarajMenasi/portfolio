// Profile data that rarely changes lives here (name, links, education, featured project...).
// Things you edit often live in content/*.json and can also be edited at /keystatic:
//   content/profile.json      intro, role tags, hero photo
//   content/resume.json       resume file and "updated" date
//   content/achievements.json the hero stat tiles
//   content/experience.json   the experience timeline
//   content/projects.json     every project (dock, project cards)
// The build checks those files (lib/content-schema.ts) and stops with a clear message on a typo.
// Leave a link as "" to hide it.
import profileContent from "../content/profile.json";
import resumeContent from "../content/resume.json";
import achievementsContent from "../content/achievements.json";
import experienceContent from "../content/experience.json";
import projectsContent from "../content/projects.json";
import type { Achievement, Job, ProfileContent, Project, ResumeContent } from "../lib/content-schema";

export type { Achievement, Job, Project };

export const profile = {
  name: "Pramod Basavaraj Menasi",
  shortName: "Pramod Menasi",
  role: "AI & software engineer",
  location: "Bengaluru, India",
  email: "pramodmenasi@gmail.com",
  // Used for metadataBase, sitemap, RSS and share images. Change if the domain changes.
  siteUrl: "https://portfolio-pramod-nine.vercel.app",
  intro: (profileContent as ProfileContent).intro,
  roleTags: (profileContent as ProfileContent).roleTags,
  photo: (profileContent as ProfileContent).me ?? "", // "" hides the hero photo
  statement:
    "I build tools that decide what matters: which tests a code change can break, which features predict nerve damage, which equation fits the data.",
  education:
    "B.E. Electronics & Communication, M S Ramaiah Institute of Technology, 2023–2027. CGPA 9.01.",
  // One place for the resume: every link reads resume.file. Replace the PDF, keep the name.
  resume: {
    file: (resumeContent as ResumeContent)["Pramod-Menasi-Resume"],
    updated: (resumeContent as ResumeContent).updated ?? "", // "" uses the PDF's file date
  },
  links: {
    github: "https://github.com/PramodBasavarajMenasi",
    linkedin: "https://www.linkedin.com/in/pramod-basavaraj-menasi-77469b293/",
    huggingface: "https://huggingface.co/menasi11",
    devto: "https://dev.to/pm_22",
    youtube: "https://www.youtube.com/@buildwithpm22",
    kaggle: "", // add your Kaggle URL
    leetcode: "", // add your LeetCode URL
  },
  // Usernames used to pull live data at build time
  devtoUser: "pm_22",
  githubUser: "PramodBasavarajMenasi",
  hfUser: "menasi11",
  // YouTube channel. channelId was resolved once from the @handle; the RSS feed needs it.
  youtube: {
    channelId: "UC0pKTy0o51g-pBvoaiYzCnA",
    name: "Build with PM",
    handle: "@buildwithpm22",
    avatar: "/youtube-avatar.jpg", // saved locally: the YouTube image host refuses hotlinked requests
    // Hide, pin and add videos in content/youtube.json.
    // Videos from the channel feed whose title or description matches this are always left out
    // (keeps the kids / moral-story shorts off the site).
    skipIf: /\bkids?\b|moral story/i,
  },
};

// GitHub star counts are shown only from this number up (★1 and ★2 are hidden).
export const MIN_STARS = 3;

// Skill "pads" in the hero circuit. Keep this list short (6–10).
export const skills = [
  "Python",
  "PyTorch",
  "FastAPI",
  "PostgreSQL",
  "Docker",
  "CI/CD",
  "LLMs",
  "MCP",
  "Verilog",
] as const;

export type Skill = (typeof skills)[number];

// The featured project gets its own section.
export const featured = {
  id: "siftwise",
  name: "siftwise",
  tagline: "Run only the tests your change can break.",
  description:
    "An open-source, self-hosted test impact analysis tool for CI. It reads a pull request, works out which tests the change can affect from import graphs, path mapping and co-change history, runs the riskiest first, and falls back to the full suite whenever it isn't sure. It never silently skips a test it can't rule out.",
  results: [
    { value: "2,049 / 2,050", label: "failing tests caught on rdflib", icon: "check" },
    { value: "74 / 74", label: "failing tests caught on dropwizard, 42 Maven modules", icon: "layers" },
    { value: "37.9%", label: "of test time skipped across 132 merged PRs on Cirq", icon: "clock" },
    { value: "172 / 172", label: "injected bugs caught in mutation tests on 5 repos", icon: "bug" },
    { value: "319 / 319", label: "labelled regressions triaged correctly", icon: "list" },
  ],
  facts: [
    "Python, Go, Jest and Java/Kotlin (Maven, Gradle) repos",
    "GitHub Actions, GitLab CI, a results dashboard and an MCP server tested with 5 coding agents",
    "1,600+ automated tests, multi-arch Docker images, dogfooded on its own CI",
    "Published on PyPI and GHCR; merged PRs from outside contributors",
  ],
  stack: ["Python", "FastAPI", "PostgreSQL", "Docker", "GitHub Actions", "GitLab CI", "MCP"],
  // Demo video on YouTube, embedded with a click-to-load facade
  video: { id: "8BHgAHwtghM", title: "siftwise explained in 5 minutes: run only the tests your change can affect" },
  // "How it works" strip
  steps: [
    { title: "PR comes in", text: "siftwise reads the diff of the pull request.", icon: "pr" },
    { title: "Build the import graph", text: "Maps changed files to tests through imports, path rules and co-change history.", icon: "graph" },
    { title: "Pick affected tests", text: "Runs only the tests the change can reach, riskiest first.", icon: "target" },
    { title: "Fall back if unsure", text: "If it can't rule a test out, it runs the full suite. Nothing is skipped silently.", icon: "shield" },
  ],
  links: [
    { label: "Source on GitHub", href: "https://github.com/PramodBasavarajMenasi/siftwise" },
    { label: "Project site", href: "https://pramodbasavarajmenasi.github.io/siftwise-site/" },
    { label: "PyPI", href: "https://pypi.org/project/siftwise/" },
    { label: "Launch post", href: "https://dev.to/pm_22/i-built-siftwise-run-only-the-tests-your-change-needs-open-source-self-hosted-51jf" },
  ],
};

// Order in content/projects.json is the order in the dock. `group` decides where a project is listed.
export const projects: Project[] = (projectsContent as { projects: Project[] }).projects;

export const contributions = [
  {
    project: "HOL Guard",
    href: "https://github.com/hashgraph-online/hol-guard",
    what: "Added siftwise to the HOL Guard MCP extensions directory, then updated its Go support note for siftwise 0.3.0.",
    links: [
      { label: "PR #7274", href: "https://github.com/hashgraph-online/hol-guard/pull/7274" },
      { label: "PR #7510", href: "https://github.com/hashgraph-online/hol-guard/pull/7510" },
    ],
  },
];

// Star counts shown if the GitHub API can't be reached at build time (snapshot, Dec 2026).
export const fallbackStars: Record<string, number> = {
  siftwise: 6,
  verdictwise: 1,
  "Advance-Encryption-Standard": 2,
};

// Achievements strip in the hero (content/achievements.json). `value` counts up from 0: the first
// number in it animates. `href` is the section a tile scrolls to.
export const achievements: Achievement[] = (achievementsContent as { items: Achievement[] }).items;

// Experience timeline, most recent first (content/experience.json).
export const experience: Job[] = (experienceContent as { jobs: Job[] }).jobs;

// Education card at the bottom of the experience timeline.
export const education = {
  school: "M S Ramaiah Institute of Technology",
  short: "MSRIT",
  degree: "B.E. Electronics & Communication",
  dates: "2023 – 2027",
  location: "Bengaluru",
  cgpa: "9.01",
};

// Small row at the bottom of the Experience section. The GSoC and Flipkart hero tiles link here.
export const recognition = [
  { title: "Google Summer of Code 2026", detail: "DeepChem, interview stage, 17 of 200+", icon: "code", accent: "#2f9e44" },
  { title: "Flipkart GRiD 8.0", detail: "Semifinalist, top 2,000 of 165,000+", icon: "trophy", accent: "#1c7ed6" },
  { title: "IISc PCB design event", detail: "Hands-on circuit and board design", icon: "chip", accent: "#e67700" },
];

// Shown if the dev.to API can't be reached at build time.
export const fallbackPosts = [
  {
    title: "siftwise v0.4, the final release: a dashboard for every CI run",
    url: "https://dev.to/pm_22/siftwise-v04-the-final-release-a-dashboard-for-every-ci-run-kotlin-an-mcp-tool-for-untested-57g9",
    cover: "https://media2.dev.to/dynamic/image/width=1000,height=420,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fbg494m0xp4vyvhaky118.png",
    date: "2026-12-02",
    tags: ["opensource", "testing", "devops", "ci"],
  },
  {
    title: "siftwise v0.3: riskiest tests first, time budgets, Jest and Java selection",
    url: "https://dev.to/pm_22/siftwise-v03-riskiest-tests-first-time-budgets-jest-and-java-selection-and-live-dogfooding-2b0c",
    cover: "https://media2.dev.to/dynamic/image/width=1000,height=420,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fca9m1nqdb16gihir9gne.png",
    date: "2026-11-11",
    tags: ["opensource", "testing", "devops", "java"],
  },
  {
    title: "siftwise v0.2: run it on GitLab CI and with 5 coding agents",
    url: "https://dev.to/pm_22/siftwise-v02-run-it-on-gitlab-ci-and-with-5-coding-agents-full-setup-guide-o2f",
    cover: "https://media2.dev.to/dynamic/image/width=1000,height=420,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fj2qa3b8cq0wbp2tl9p0g.png",
    date: "2026-10-28",
    tags: ["opensource", "devops", "testing", "gitlab"],
  },
  {
    title: "I built siftwise: run only the tests your change needs",
    url: "https://dev.to/pm_22/i-built-siftwise-run-only-the-tests-your-change-needs-open-source-self-hosted-51jf",
    cover: "https://media2.dev.to/dynamic/image/width=1000,height=420,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Falgniogqptxjav77y6ye.png",
    date: "2026-10-21",
    tags: ["opensource", "python", "testing", "devops"],
  },
];

// Shown if the Hugging Face API can't be reached at build time.
// Shown if the Hugging Face API can't be reached at build time. Snapshot from 16 Dec 2026
// (all-time downloads, not the 30-day count).
// Shown if the Hugging Face API can't be reached at build time. Snapshot from 16 Dec 2026
// (all-time downloads, not the 30-day count).
export const fallbackHub = {
  models: [
    { id: "menasi11/Llama-3.2-11B-Vision-colorbar_range-mini", likes: 0, downloads: 119, task: "image-text-to-text" },
    { id: "menasi11/Bank_distil_bert_10K", likes: 0, downloads: 39, task: "text-classification" },
  ],
  datasets: [
    { id: "menasi11/fruit-classification", likes: 0, downloads: 4763, tasks: ["image-classification"], size: "1K–10K examples", modalities: ["image"] },
    { id: "menasi11/colorbar-range-dataset", likes: 0, downloads: 1229, tasks: ["image-text-to-text", "image-feature-extraction"], size: "under 1K examples", modalities: ["image", "text"] },
  ],
  spaces: [{ id: "menasi11/incidentops-env", title: "Incidentops Env Environment Server", likes: 1, sdk: "docker" }],
  modelCount: 17,
  totalDownloads: 6150,
};
