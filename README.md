# Collaborative Modeling Manifesto

Source of the discussion page at <https://collaborative-modeling-manifesto.org>. The page is built with [Eleventy](https://www.11ty.dev/) and hosted on Cloudflare Pages.

## What is where

| File | Content |
| --- | --- |
| `src/_data/manifesto.yaml` | The manifesto: version, status, last-update date, preamble and principles |
| `CHANGELOG.md` | One entry per manifesto version |
| `src/impressions/` | Impressions from conferences, one Markdown file each |
| `src/index.liquid` | The page and its sections |
| `src/_includes/default.liquid`, `src/assets/manifesto.css` | Page frame and styling |
| `src/_data/site.json` | Title, domain and GitHub repository |

## Preview locally

You need Node.js 22 or newer.

```sh
npm install
npm start
```

Then open <http://localhost:8080>. The page reloads when you save a file. Stop it with Ctrl+C.

## Change the manifesto

1. Edit the text in `src/_data/manifesto.yaml`.
2. Raise `version` and set `last_updated` to today.
3. Add an entry to `CHANGELOG.md`.

## Add a conference impression

Create a file such as `src/impressions/2027-03-15-kandddinsky.md`:

```markdown
---
title: "Facilitators asked for a principle on remote sessions"
conference: KanDDDinsky
location: Berlin
date: 2027-03-15
link: https://example.org/conference
author: Your Name
image: /assets/impressions/kandddinsky-2027.jpg   # optional
image_alt: Group around an EventStorming wall      # optional
---

A few sentences on what you saw and heard, and what it means for the manifesto.
```

Put images in `src/assets/impressions/`. The newest impression appears first. Text in impressions is plain Markdown: raw HTML is shown as text, and `link` must start with `https://`.

## Security checks

`npm run build` also runs `scripts/security-check.mjs`. It builds a copy of the site with hostile content to make sure nothing executable reaches the page. It also checks the security headers in `src/_headers` and some repository hygiene. If a check fails, the build fails, and so does the Cloudflare deploy. The last review is in `reviews/manifesto-page-security.md`.

## Deploy on Cloudflare Pages

1. Push this repository to GitHub.
2. In the Cloudflare dashboard, open Workers & Pages → Create → Pages → Connect to Git, and pick this repository.
3. Build settings: framework preset **Eleventy**, build command `npm run build`, output directory `_site`.
4. After the first deploy, open the project's **Custom domains** tab and add `collaborative-modeling-manifesto.org` (and `www`). Cloudflare creates the DNS records itself, because the domain is in the same account.

Every push to `main` then updates the page. Pull requests get their own preview URL.
