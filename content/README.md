# content/

These files hold the things you change often. Edit them by hand, or at **/admin** on the live site
(it opens the editor at /keystatic). Every build checks them. If something is wrong, the build stops
and tells you the file and the field, for example:

```
content/youtube.json → pin.0: must be an 11-character YouTube video id, e.g. 8BHgAHwtghM
```

Dates are always `YYYY-MM-DD`. Paths that start with `/` point into the `public/` folder
(`/photo/me.jpeg` is `public/photo/me.jpeg`).

---

## blog/*.mdx — your own posts

One file per post. The file name is the URL: `blog/my-first-post.mdx` → `/blog/my-first-post`.

```mdx
---
title: My first post
date: 2026-12-20
summary: One or two sentences for the card.
tags: [testing, ci]
cover: /blog-covers/my-first-post.png
draft: false
---

Write the post here in Markdown. ## Headings become the table of contents.
```

- `cover` is optional. No cover = a text-only card. Put the image in `public/blog-covers/`.
- `draft: true` shows the post only in `npm run dev`.

## external-posts.json — posts on other sites (Medium, the siftwise blog...)

They appear on the home page, on /blog and in the RSS feed, next to your own and dev.to posts.

```json
{
  "posts": [
    {
      "title": "How siftwise picks tests",
      "url": "https://medium.com/@you/how-siftwise-picks-tests",
      "date": "2026-12-20",
      "summary": "A short description.",
      "tags": ["testing"],
      "cover": "https://miro.medium.com/v2/cover.png",
      "source": "Medium"
    }
  ]
}
```

- The list sits inside `"posts"` (the editor needs a named list).
- `cover` can be a full `https://` URL, a path like `/blog-covers/x.png`, or `""` for no image.
- `source` is the small label on the card.

## devto.json — control the dev.to posts

dev.to posts still load by themselves. Use this file to hide some or pin some to the top.

```json
{
  "hide": ["https://dev.to/pm_22/an-old-post-1a2b"],
  "pin": ["https://dev.to/pm_22/siftwise-v04-the-final-release-a-dashboard-for-every-ci-run-kotlin-an-mcp-tool-for-untested-57g9"]
}
```

You can use the post's URL (easiest) or its dev.to article id, written in quotes.

## youtube.json — the YouTube block

```json
{
  "auto": true,
  "hide": ["ROepeVWuEb8"],
  "pin": ["8BHgAHwtghM"],
  "videos": [{ "id": "n1iTlU39Aeo", "title": "Optional new title", "short": false }]
}
```

- `auto: true` shows the newest videos from the channel **plus** the ones in `videos`.
  `auto: false` shows **only** the ones in `videos`.
- `hide`: never show these. `pin`: show these first, in this order.
- A video id is the 11 letters after `watch?v=` in the URL.
- In `videos`, `title`, `short` and `date` (`YYYY-MM-DD`) are optional.
- Kids / moral-story videos from the channel are always left out.

## resume.json — the resume

```json
{
  "Pramod-Menasi-Resume": "/resume/Pramod-Menasi-Resume.pdf",
  "updated": "2026-12-16"
}
```

To update: replace `public/resume/Pramod-Menasi-Resume.pdf` with the new PDF (same name) and change
`updated`. If `updated` is empty, /resume shows the PDF's file date. (The odd key name is on purpose:
the editor names an uploaded file after its field, so this keeps the file name.)

## profile.json — intro, role tags, hero photo

```json
{
  "intro": "Final-year Electronics & Communication student...",
  "roleTags": ["AI Engineer", "Machine Learning"],
  "me": "/photo/me.jpeg"
}
```

To change the photo, replace `public/photo/me.jpeg` (square, 800px or larger looks sharpest).
Remove `"me"` to hide the photo.

## achievements.json — the stat tiles under the hero

```json
{
  "items": [
    { "value": "17 / 200+", "label": "Google Summer of Code 2026, interview stage", "icon": "code", "href": "#recognition", "project": "" }
  ]
}
```

The first number in `value` counts up. `"icon": "download"` shows the live Hugging Face total
instead of `value`. `"project": "siftwise"` makes the tile green.

## experience.json — the experience timeline (most recent first)

```json
{
  "jobs": [
    {
      "org": "Innerverse Tech", "monogram": "IV", "accent": "#7048e8",
      "role": "AI Product Intern", "dates": "Feb 2026 – Aug 2026", "location": "",
      "points": ["Debugged and validated PySpark pipelines over 100 GB+ of data."],
      "skills": ["PySpark", "Testing"],
      "links": []
    }
  ]
}
```

## projects.json — every project (the dock order is the list order)

```json
{
  "projects": [
    {
      "id": "bpe", "short": "BPE", "name": "BPE tokenizer from scratch", "year": "2025",
      "tagline": "Line for the dock window.", "summary": "Longer line for the project card.",
      "stack": ["Python"], "uses": [], "points": ["Bullet in the details drawer."],
      "links": [{ "label": "Source", "href": "https://github.com/PramodBasavarajMenasi/BPE_Tokenization" }],
      "status": "", "accent": "#e67700", "group": "ai", "repo": "BPE_Tokenization"
    }
  ]
}
```

- `id`: lowercase-with-dashes, unique. It also picks the dock icon (see `components/ProjectIcon.tsx`).
- `group`: `featured`, `ai`, `agents` or `hardware`.
- `repo`: the GitHub repo name, for the live star count (or `""`).
- `accent`: the project colour, like `#e67700`.
