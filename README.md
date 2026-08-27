# joshuajameshell.co.uk

Personal portfolio and writing site for Josh Hellawell. A software builder who writes about quantitative and investment topics: "I write software and talk about numbers."

Live at [joshuajameshell.co.uk](https://joshuajameshell.co.uk).

## Stack

- [Astro](https://astro.build) 7 with TypeScript
- Content collections for projects and writing (Markdown with validated frontmatter)
- `@astrojs/sitemap` for the sitemap
- No UI framework, no Tailwind: scoped `<style>` blocks in each component and page
- Deployed on Vercel

Requires Node 22.12 or later. The package manager is npm (`package-lock.json` is checked in).

## Commands

Run from the repository root.

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npx astro dev --background` | Start the dev server as a background process (`astro dev stop`, `astro dev status` and `astro dev logs` manage it) |
| `npm run build` | Type-check with `astro check`, then build to `./dist/` |
| `npm run preview` | Serve the production build locally |
| `npx astro check` | Type-check Astro and TypeScript on its own |

`npm run build` fails on type errors, so run `npx astro check` before treating a change as done.

## Project structure

```text
/
├── public/                 favicons, robots.txt
├── src/
│   ├── assets/             logos, cover images, photos (optimised at build time)
│   ├── components/
│   │   ├── Navbar.astro    floating frosted-glass pill, mobile menu
│   │   ├── Card.astro      project and article card used on the index pages
│   │   ├── ChladniBackground.astro   ambient particle canvas (home)
│   │   └── GalaxyBackground.astro    ambient particle canvas (404)
│   ├── content/
│   │   ├── projects/       one Markdown file per project
│   │   └── writing/        one Markdown file per article
│   ├── content.config.ts   collection schemas (the source of truth for frontmatter)
│   ├── pages/
│   │   ├── index.astro     home
│   │   ├── about.astro
│   │   ├── projects.astro  and projects/[slug].astro
│   │   ├── writing.astro   and writing/[slug].astro
│   │   └── 404.astro
│   └── scripts/            canvas animations behind the backgrounds
└── astro.config.mjs
```

## Adding content

Drop a Markdown file into `src/content/projects/` or `src/content/writing/`. The filename becomes the slug, so `tidal.md` is served at `/projects/tidal`. Both collections share the same frontmatter shape:

```yaml
---
index: "01"                       # number shown in the card pill
year: "2024"
tags: ["Writing", "Tooling"]
title: Driftwood
description: One or two sentences shown on the card.
image: ../../assets/image-04.png  # optional cover art, relative to the file
imageAlt: Cover artwork for Driftwood
publishDate: 2024-06-30           # optional, used for ordering
draft: false                      # true hides it from the index
---
```

The schema lives in `src/content.config.ts`. A missing or mistyped field fails the build rather than rendering a broken page.

## Design conventions

The look is understated editorial: a warm parchment canvas, near-black espresso type, generous whitespace and a single burnt-amber accent. Restraint is the point.

| Role | Hex |
| --- | --- |
| Background (parchment) | `#FAF9F5` |
| Primary text (espresso) | `#1F1B16` |
| Muted text (warm grey) | `#615A51` |
| Accent (burnt amber) | `#D98A2B` |
| Accent, darker (for contrast on parchment) | `#B26A1A` |

- Body and UI text is sans-serif (Geist, falling back to Inter and the system stack). Serif faces are reserved for headings and long-form article body copy.
- British English throughout. No em-dashes in copy, comments or commit messages: use commas, colons or parentheses.
- Sentence case for navigation and UI labels.
- Every icon-only link has an `aria-label`. Motion respects `prefers-reduced-motion`.
- Fix shared tokens rather than adding per-element overrides.

## Navigation

A single floating frosted-glass pill, centred near the top of every page. On desktop it holds the logo, the primary links (Projects, Writing, About) and icon links to GitHub, LinkedIn and email.

Below 768px the pill spans the viewport with the logo on the left and a menu button on the right. Opening it drops a panel directly beneath the pill at the same width, with full-width link rows (the current page marked by an amber dot) and labelled social links beneath a hairline. A scrim dims and blurs the page behind, tapping it or pressing Escape closes the menu, focus is kept inside the menu while open and returned to the button on close, and page scrolling is locked.
