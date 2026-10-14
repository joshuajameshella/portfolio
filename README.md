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
├── public/                 favicons (see Favicon below), robots.txt, the resume PDF
├── scripts/                resume-pdf.mjs, which makes that PDF
├── src/
│   ├── assets/             logos, cover images, photos (optimised at build time)
│   │   ├── intro/          paintings that flick through the homepage intro, with credits
│   │   ├── paintings/      the paintings the homepage is drawn from, with credits
│   │   └── mosaics/        the pictures laid as mosaics on the projects page, with credits
│   ├── components/
│   │   ├── Navbar.astro    floating pill with the wordmark and a drop-down menu
│   │   ├── Intro.astro     opening sequence on the homepage
│   │   ├── PaintingField.astro   the homepage: paintings drawn in moving dots
│   │   ├── MosaicStrip.astro   the projects index: a mosaic for each project
│   │   ├── Bookshelf.astro the writing index: a book for each article
│   │   └── GalaxyBackground.astro    ambient particle canvas (404)
│   ├── content/
│   │   ├── projects/       one Markdown file per project
│   │   └── writing/        one Markdown file per article
│   ├── content.config.ts   collection schemas (the source of truth for frontmatter)
│   ├── data/
│   │   ├── paintings.ts    which paintings the homepage shows, and in what order
│   │   ├── mosaics.ts      the pictures the projects are laid as, and where each is cropped
│   │   ├── life.ts         the timeline on the about page
│   │   └── resume.ts       everything the resume says
│   ├── pages/
│   │   ├── index.astro     home
│   │   ├── about.astro
│   │   ├── print/resume.astro   the A4 sheet the resume PDF is printed from
│   │   ├── projects.astro  and projects/[slug].astro
│   │   ├── writing.astro   and writing/[slug].astro
│   │   └── 404.astro
│   └── scripts/            canvas animations: the backgrounds, the homepage's dots (dotField, dotShape, dotMatch, dotWorker) and the projects' mosaics (mosaicLayer)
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
placeholder: true                 # optional: tells visitors the text is a stand-in; remove once written
mosaic: cosmic-cliffs             # projects only, optional: see Projects below
---
```

The schema lives in `src/content.config.ts`. A missing or mistyped field fails the build rather than rendering a broken page.

## Homepage

The homepage (`src/pages/index.astro`) is one screen, which does not scroll: the opening sequence, then a field of several hundred thousand coloured dots that forms one painting after another.

### The opening sequence

`src/components/Intro.astro`. The wordmark splits in two, a star appears between the halves and opens into a picture frame, famous paintings flick through it, and they keep flicking as the frame opens out to the edges of the screen and the nav bar drops in. On the homepage the paintings do not fade: part way through the opening they cut straight to the page beneath (The Starry Night, already drawn in moving dots), as one painting cuts to the next, so the page is the last picture in the frame.

- It plays from the start on every load, including a refresh. It is skipped under `prefers-reduced-motion` and never shown without JavaScript.
- **Narrow screens**: the star opens between the two words of the wordmark, which are not the same length, so the lettering as a whole sits a little to one side of it. On a phone that shows, so there the lettering is centred instead and the frame slides to the middle as it opens.
- **Speed**: `FLICK` at the top of the component's script is how long each picture stays up, in milliseconds.
- **Pictures**: every image in `src/assets/intro/` takes part, in file name order. Add, remove or rename files to change the set. Sources are listed in `src/assets/intro/CREDITS.md`; keep to public-domain work.
- **Colour**: the intro covers the page in `--page`, the background colour set in `index.astro`, so the two always match.
- **The ending**: a page that is itself a picture passes the `handover` prop to get that cut. Without it, the pictures fade as the frame opens.

### The paintings

`src/components/PaintingField.astro`. Each painting is drawn in dots that drift along its brushwork. To change, every dot travels to a place of similar tone in the next painting, so the shapes of one picture run into the shapes of the next. It moves on by itself, or when the picture is clicked. The painting's name sits in a pill at the foot of the screen (it is a button, so the keyboard can move on too).

- **Phones**: a phone held upright would see only a strip down the middle of a wide painting, so it is shown a second set, of upright paintings (`PAINTINGS_TALL` in `src/data/paintings.ts`, files in `src/assets/paintings/tall/`). The set is chosen by the shape of the screen, and changes if the phone is turned.
- **Which paintings**: `src/data/paintings.ts` lists them in order, with each one's title, the part to keep when it is cut to the shape of the screen, and the way its brushwork runs. The first is the one the opening sequence ends on.
- **The files**: `src/assets/paintings/`, with sources in `CREDITS.md` there. Keep to public-domain work, and trim any frame or bare canvas off the edges: it shows up as a border of dull dots.
- **Timing and detail**: `REST`, `CHANGE`, `AREA` and `MOST` at the top of the component's script set how long a painting is held, how long a change takes, and how many dots there are.
- **How it is drawn**: `src/scripts/dotField.ts` draws the dots on the graphics card (WebGL 2). The slow work is done off the page's thread by `src/scripts/dotWorker.ts`, so the opening sequence never stutters: `dotShape.ts` turns a painting into dots and `dotMatch.ts` decides where each dot goes in the next picture. Where the browser cannot do this (no WebGL 2, or no canvas in a worker) the first painting is shown as an ordinary image; under `prefers-reduced-motion` the dots stay still and a click swaps the picture.
- **Phones and slow devices**: the number of dots follows the area of the screen, so a phone draws about a quarter of what a desktop does, and from smaller files (`small` in `index.astro`, used up to `SMALL` dots). Only the painting on show and the next one are held in memory. If frames still average longer than `SLOW` milliseconds, the picture is drawn less sharply and then with fewer, larger dots (`STEPS`).

## Projects

`/projects` lays each project as a mosaic (`src/components/MosaicStrip.astro`). A project is a long piece of work set down a piece at a time, as a mosaic is, so each one is a picture laid stone by stone, with its name, a line about it and a button underneath.

- **The strip**: the mosaic runs the full width of the window, and is never quite finished. Its edges are left ragged, as work in progress is: no row runs the full length, and here and there a patch has been set out beyond the rest. Between and around the stones there is only the page. `RAGGED_DOWN` and `RAGGED_ACROSS` in the script set how deep that unfinished margin reaches; on a phone it is shallower (`RAGGED_NARROW`) and the strip taller, so the stones fill more of the screen.
- **The laying**: the stones are set straight onto the page, with nothing showing before them, so the shape of the mosaic grows as it is laid. They go in outlines first, then worked outwards from the outlines, and each takes the colour of the picture under it, a little lighter or darker than its neighbours. `src/scripts/mosaicLayer.ts` does this; the constants at its top set the pace (`LAYING`, `DROP`). Stones are about 1/190 of the width of the window, between 6 and 9 pixels.
- **Moving along**: the arrows either side of the words, the arrow keys or a sideways swipe on the strip. The last mosaic fades away and the next is laid. A tap on the strip sends a ripple out from where it landed, slowly, as a drop of water does on a still lake. Each stone answers it in its own way, a little sooner or later than its neighbours, quicker or slower, about its own skewed axis: near the tap most turn right over and land on their other face (the same colour), and further out more only rock up part way and fall back. Each stone is a small block (`THICK`), so its darker side shows as it turns, and it leaves a dark hollow in the floor beneath. When the ripple has crossed the strip the project opens. `SPEED` sets how fast it spreads, `STAGGER` how much the stones' timing is scattered, and `QUICKEST` and `SLOWEST` the range of how long a stone takes to turn. Under `prefers-reduced-motion` each mosaic appears whole and a tap opens the project straight away.
- **Which picture**: `src/data/mosaics.ts` lists them (the Bahamas' tidal flats from the International Space Station, Mount Sharp on Mars from the Curiosity rover, the Cosmic Cliffs from the James Webb Space Telescope), each with the part to keep when it is cut to the strip (`focus`). Projects take them in that order; one that sets `mosaic:` in its frontmatter gets the one it names. With more projects than pictures, they come round again. Pictures need big shapes and strong colour to read at the size of a stone: a small subject on a plain ground is lost.
- **The files**: `src/assets/mosaics/`, with sources in `CREDITS.md` there. All are NASA's and in the public domain, so no credit is needed on the page.

## Writing

`/writing` is a bookshelf (`src/components/Bookshelf.astro`): each article is a book that slides out when pointed at and opens in place when clicked, with a link to the full piece. The books are bound as old library books are: plain bookcloth in deep colours (`CLOTHS` in the component), raised bands across the spine, titles tooled in gold in Libre Caslon, gilt top edges and yellowed pages. An article's cover art appears only inside, as a frontispiece opposite its title page.

Every project and article page whose frontmatter has `placeholder: true` shows a small notice that its words are stand-ins. Remove the line once the real text is written.

## About

`/about` (`src/pages/about.astro`), top to bottom:

- **The headline**, alone on the first screen, typed out letter by letter each time the page is opened (once the headline's font has arrived, so the lines cannot re-wrap mid-way). If the visitor stays at the top for a few seconds, a thin scroll mark appears at the foot of the screen. Under `prefers-reduced-motion` the headline is simply there and nothing fades in.
- **The photograph and the words**: the photograph fades in as it is scrolled to, beside everything the page says about me in one block of text, and the button for the resume PDF.
- **The timeline**, from 1996: a line that fills as the page is scrolled, with each moment arriving as the line reaches it. The moments take turns, words on one side of the line and photographs on the other; the photographs are white-bordered prints set down at an angle, as if dropped on a table. Short asides, in italics, sit on the line between some moments, with a print of their own if there is one. Each job carries its employer's logo (`src/assets/logos/`, drawn at the height given in the data, since a crest stands taller than a wordmark). Everything is in `src/data/life.ts`, written out by hand (the working years follow the resume in `src/data/resume.ts`, so keep the two in step), with the photographs in `src/assets/life/`.
- **The sign-off**, "Thanks for reading".

The photograph is `src/assets/about-portrait.jpg`; the resume PDF uses the same one.

## Favicon

The JH monogram, in three files in `public/`:

- `favicon.svg` follows the browser's theme: dark ink on a light tab bar, light ink on a dark one. This is the one Chrome, Edge and Firefox use.
- `favicon.ico` (dark ink on a light tile, so it shows on either) is for browsers that do not use SVG icons, Safari among them.
- `apple-touch-icon.png` is for a shortcut on an iPhone or iPad home screen.

Every page lists the `.ico` first with `sizes="32x32"` and the SVG after it. The order and the `sizes` matter: without them Chrome picks the `.ico`, which cannot change with the theme. All three were drawn from `src/assets/short-logo.png`.

## Resume

There is no resume page. The "Download resume" button on the about page serves `public/josh-hellawell-resume.pdf`: one sheet of A4, with a cream sidebar (a full-length photograph, contact, skills and education) and the career down the main column, newest first.

- **Content**: everything it says is in `src/data/resume.ts` (the about page reads its opening lines and email address from there too).
- **Layout**: `src/pages/print/resume.astro`, served at `/print/resume` only so that it can be printed. It is linked from nowhere and marked `noindex`. Open it in a browser to see the sheet as it will print.
- **Making the PDF**: after changing the content, run `npm run resume:pdf` with the dev server running. The sheet is sized in millimetres and points to fill A4 exactly, so adding a role or a few points may need the type in that file nudged down to keep it to one page; the script reports how many pages it made. It needs Chrome installed (set `CHROME_PATH` if it is somewhere unusual).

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

Every page, the homepage included, uses `Navbar`: a compact white pill centred near the top of the screen, holding the "joshuajameshell" wordmark (a link home) and a menu button.

The button opens a second pill beneath the first with the page links (Projects, Writing, About; the current page is shaded) and icon links to GitHub, LinkedIn and email. The two pills are drawn with an SVG "goo" filter, so the menu appears to pour out of the bar. On screens up to 640px wide the links and icons stack in two rows. Escape closes the menu and returns focus to the button; a click outside the bar or choosing a link closes it too.

The wordmark is `src/assets/long-logo.png`, cropped to its lettering in CSS. `MARK_HEIGHT` in `Navbar.astro` sets its size.
