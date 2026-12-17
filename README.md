# Pramod Basavaraj Menasi, portfolio

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Motion + three.js, with a Keystatic editor.
Live: https://portfolio-pramod-nine.vercel.app

## Run it

```bash
npm install
npm run dev      # http://localhost:3000   (editor: http://localhost:3000/admin)
npm run build    # production build; also checks every file in content/
npm start        # serve the production build
```

## Where things live

| What | File |
|---|---|
| Name, email, social links, education, featured project, fallbacks | `data/profile.ts` |
| Intro, role tags, hero photo | `content/profile.json` + `public/photo/me.jpeg` |
| Resume | `content/resume.json` + `public/resume/Pramod-Menasi-Resume.pdf` |
| Hero stat tiles | `content/achievements.json` |
| Experience timeline | `content/experience.json` |
| Projects (dock + cards) | `content/projects.json` |
| Your blog posts | `content/blog/*.mdx` |
| Posts on other sites | `content/external-posts.json` |
| Hide / pin dev.to posts | `content/devto.json` |
| YouTube videos | `content/youtube.json` |

`content/README.md` shows every file with an example. The build stops with the file and field name
if a content file has a mistake.

## Common jobs

You can do each of these by editing the file, or at **/admin** (see "The editor" below).

**Add a blog post.** Create `content/blog/my-post.mdx`:

```mdx
---
title: My post
date: 2026-12-20
summary: One or two sentences.
tags: [testing]
draft: false
---

The post, in Markdown.
```

It appears at `/blog/my-post`, on the home page, in `/rss.xml` and in the sitemap.
Optional cover: put the image in `public/blog-covers/` and add `cover: /blog-covers/my-post.png`.

**Add a post from another site (Medium, siftwise blog...).** Add it to `content/external-posts.json`:

```json
{ "posts": [ { "title": "Post title", "url": "https://medium.com/...", "date": "2026-12-20",
  "summary": "", "tags": [], "cover": "", "source": "Medium" } ] }
```

**YouTube: add, hide or pin a video.** In `content/youtube.json`, use the 11-letter id after `watch?v=`:
- add: `"videos": [{ "id": "n1iTlU39Aeo" }]`
- hide: `"hide": ["ROepeVWuEb8"]`
- pin to the front: `"pin": ["8BHgAHwtghM"]`
- `"auto": false` shows only your `videos` list.

**Hide or pin a dev.to post.** Put its URL in `"hide"` or `"pin"` in `content/devto.json`.

**Update the resume.** Replace `public/resume/Pramod-Menasi-Resume.pdf` with the new PDF (keep the
name) and change `"updated"` in `content/resume.json`. Every resume link on the site goes to
`/resume`, which shows the date, a download button and the PDF.

**Change the photo.** Replace `public/photo/me.jpeg` (square, 800px or larger looks sharpest).

**Change the intro, tags, tiles, experience or projects.** Edit the matching file in `content/`.

**Change your name, email, links or education.** Edit `data/profile.ts`. Leave a link as `""` to hide it.
`siteUrl` there is used for the sitemap, RSS and share images.

Then commit and push. Vercel rebuilds the site.

## The editor (/admin)

`/admin` opens Keystatic at `/keystatic`. It edits the same files.

- **On your computer** (`npm run dev`): it saves straight to the files, no login. Commit them yourself.
- **On the live site**: log in with GitHub. Saving makes a commit to `PramodBasavarajMenasi/portfolio`
  and Vercel redeploys (about a minute). Only GitHub accounts with write access to the repo can save;
  everyone else gets nothing. Without the env vars below, `/keystatic` is a 404.

Search engines are kept out (`robots.txt` disallows `/admin`, `/keystatic` and `/api/`; the pages send
`noindex`).

### One-time setup for the live editor

1. Create a GitHub App: GitHub → your profile picture → **Settings → Developer settings →
   GitHub Apps → New GitHub App**.
   - Name: anything, e.g. `pramod-portfolio-editor`
   - Homepage URL: `https://portfolio-pramod-nine.vercel.app`
   - Callback URL: `https://portfolio-pramod-nine.vercel.app/api/keystatic/github/oauth/callback`
     (add `http://localhost:3000/api/keystatic/github/oauth/callback` too if you want to test GitHub mode locally)
   - Tick **Request user authorization (OAuth) during installation**.
   - Untick **Webhook → Active**.
   - Repository permissions: **Contents: Read and write**, **Metadata: Read-only**,
     **Pull requests: Read-only** (the same set Keystatic asks for).
   - "Where can this GitHub App be installed?": **Only on this account**.
   - Create it.
2. On the app's page: copy the **Client ID**, click **Generate a new client secret** and copy it.
   Note the app's **slug** (the last part of its public URL, `github.com/apps/<slug>`).
3. Click **Install App** and install it on the `portfolio` repo only.
4. Make a random secret for sessions: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
5. In Vercel → your project → **Settings → Environment Variables**, add (Production):
   - `KEYSTATIC_GITHUB_CLIENT_ID` = the Client ID
   - `KEYSTATIC_GITHUB_CLIENT_SECRET` = the client secret
   - `KEYSTATIC_SECRET` = the random secret from step 4
   - `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` = the app slug
6. Redeploy. Open https://portfolio-pramod-nine.vercel.app/admin and sign in with GitHub.

Never put these values in the code or commit an `.env` file (`.gitignore` blocks `.env*`).

## Structure

```
app/(site)/            public pages: home, /blog, /blog/[slug], /resume (+ 3D background, smooth scroll)
app/keystatic/         the editor UI          app/api/keystatic/  its login + save API
app/sitemap.ts, robots.ts, rss.xml/route.ts, opengraph-image.tsx
components/            sections and UI
content/               the files you edit (see content/README.md)
data/profile.ts        fixed profile data; reads content/*.json
keystatic.config.ts    what the editor can edit
lib/content-schema.ts  the shape of every content file (checked at build)
lib/fetchers.ts        dev.to, YouTube, Hugging Face, GitHub stars (refreshed daily, with fallbacks)
lib/blog.ts            merges your posts, dev.to and external posts
public/                photo/, resume/, blog-covers/, images
```

## Deploy

Push to GitHub; Vercel builds `main`. Data from dev.to, YouTube, Hugging Face and GitHub refreshes
once a day.
