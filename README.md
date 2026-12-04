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
├── public/                 favicons (see Favicon below), robots.txt, the resume PDF, and models/ (the statues on the projects page)
├── scripts/                resume-pdf.mjs, which makes that PDF
├── src/
│   ├── assets/             logos, cover images, photos (optimised at build time)
│   │   ├── intro/          paintings that flick through the homepage intro, with credits
│   │   └── paintings/      the paintings the homepage is drawn from, with credits
│   ├── components/
│   │   ├── Navbar.astro    floating pill with the wordmark and a drop-down menu
│   │   ├── Intro.astro     opening sequence on the homepage
│   │   ├── PaintingField.astro   the homepage: paintings drawn in moving dots
│   │   ├── SculptureCarousel.astro   the projects index: a statue for each project
│   │   ├── Bookshelf.astro the writing index: a book for each article
│   │   └── GalaxyBackground.astro    ambient particle canvas (404)
│   ├── content/
│   │   ├── projects/       one Markdown file per project
│   │   └── writing/        one Markdown file per article
│   ├── content.config.ts   collection schemas (the source of truth for frontmatter)
│   ├── data/
│   │   ├── paintings.ts    which paintings the homepage shows, and in what order
│   │   ├── sculptures.ts   the statues the projects are shown as, with their scans' credits
│   │   ├── life.ts         the timeline on the about page
│   │   └── resume.ts       everything the resume says
│   ├── pages/
│   │   ├── index.astro     home
│   │   ├── about.astro
│   │   ├── print/resume.astro   the A4 sheet the resume PDF is printed from
│   │   ├── projects.astro  and projects/[slug].astro
│   │   ├── writing.astro   and writing/[slug].astro
│   │   └── 404.astro
│   └── scripts/            canvas animations: the backgrounds, the homepage's dots (dotField, dotShape, dotMatch, dotWorker) and the projects' statues (sculptureStage, in three.js)
└── astro.config.mjs
```

## Editing text in the browser

On the dev server, any page built from Markdown (articles and project chapters) has an "Edit text" button in the bottom-left corner. Turn it on, click a paragraph, heading, list item or quote, and type. Clicking away saves the change straight into the Markdown file. Enter starts a new paragraph (or list item) at the cursor, Backspace at the start of a new one joins it back, and Escape undoes everything since you clicked in. Italics, bold and links are kept, and straight quotes become curly ones. Images, the frontmatter and anything with nested blocks are edited in the file as usual.

It lives in `integrations/live-edit.mjs` and only runs under `astro dev`: none of it is in the built site.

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
sculpture: thinker                # projects only, optional: see Projects below
progress: 0.6                     # projects only, 0 to 1, default 0.5: see Projects below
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

- **Phones**: a phone held upright would see only a strip down the middle of a wide painting, so it is shown a second set, of upright paintings (`PAINTINGS_TALL` in `src/data/paintings.ts`, files in `src/assets/paintings/tall/`). These are famous paintings with one clear subject in strong tones (pale pictures are lost as dots on the cream page), each with a `focus` on its subject that is kept in the middle of the screen, whatever its shape. The set is chosen by the shape of the screen, and changes if the phone is turned.
- **Which paintings**: `src/data/paintings.ts` lists them in order, with each one's title, the part to keep when it is cut to the shape of the screen, and the way its brushwork runs. The first is the one the opening sequence ends on.
- **The files**: `src/assets/paintings/`, with sources in `CREDITS.md` there. Keep to public-domain work, and trim any frame or bare canvas off the edges: it shows up as a border of dull dots.
- **Timing and detail**: `REST`, `CHANGE`, `AREA` and `MOST` at the top of the component's script set how long a painting is held, how long a change takes, and how many dots there are.
- **How it is drawn**: `src/scripts/dotField.ts` draws the dots on the graphics card (WebGL 2). The slow work is done off the page's thread by `src/scripts/dotWorker.ts`, so the opening sequence never stutters: `dotShape.ts` turns a painting into dots and `dotMatch.ts` decides where each dot goes in the next picture. Where the browser cannot do this (no WebGL 2, or no canvas in a worker) the first painting is shown as an ordinary image; under `prefers-reduced-motion` the dots stay still and a click swaps the picture.
- **Phones and slow devices**: the number of dots follows the area of the screen, so a phone draws about a quarter of what a desktop does, and from smaller files (`small` in `index.astro`, used up to `SMALL` dots). Only the painting on show and the next one are held in memory. If frames still average longer than `SLOW` milliseconds, the picture is drawn less sharply and then with fewer, larger dots (`STEPS`).

## Projects

`/projects` shows each project as a famous statue still coming out of its block of marble (`src/components/SculptureCarousel.astro`). A project is a long piece of work, carved a little at a time, so each statue stands as far out of its stone as the project has come, with its name, a line about it, how far it has come and a button beside it.

- **The stage**: the statues stand in a row, drawn in 3D with three.js by `src/scripts/sculptureStage.ts`, on the same cream as the writing page. One is in view at a time, framed to fill as much of the window's height as it can: the camera draws in or back for each, checking every corner of the statue and its block against the edges. On a wide screen it stands left of centre, with the words in a column on the right (number, title, a line about the project, how far it has come, the button and the arrows), set in Cormorant Garamond; on a narrow one the words go underneath. The one in view turns slowly back and forth on its stand so the lamp moves over the carving.
- **How far carved**: each project's `progress` (0 to 1, default 0.5) sets how much of its figure is carved free. Each statue stands in a solid, squared block, cut down to `1 - progress` of the figure's height: above the stone the figure is polished, with a band of claw marks just above where the carver is working down; below, it is still inside the block. A finished project (`progress: 1`) stands on a low plinth of stone. The progress on the current projects is a stand-in.
- **The pointer**: when a statue comes to rest, a thin line draws itself under the project's "XX% carved" and runs on to where that figure comes out of its block, ending in a dot. It follows the statue as it turns. On a narrow screen there is no line: the words sit right under the statue. Under `prefers-reduced-motion` it appears drawn.
- **The marble**: made in the shader, not from a photograph. Soft grey drifts and finer veins run through the whole volume of the stone, so they carry on unbroken from the block into the carving; each block has its own run of veins. The carved figures are honed rather than glassy (a matt finish with a fine grain); the blocks keep their rough point- and claw-worked surface. The polish, the point- and claw-chisel marks, and the light scattered inside the stone are all in `marble()` in the script. Leave the colour and texture as they are: they were tuned by eye.
- **Moving along**: the arrows under the words, the arrow keys or a sideways swipe on the stage. A tap on the statue itself opens the project. Under `prefers-reduced-motion` the camera moves straight to the next statue and nothing turns. Without WebGL the words and arrows still work, over an empty stage.
- **Which statue**: `src/data/sculptures.ts` lists them (Michelangelo's David, Rodin's The Thinker, the Venus de Milo and the Discobolus), each with its height as shown. Projects take them in that order; one that sets `sculpture:` in its frontmatter gets the one it names. With more projects than statues, they come round again.
- **The files**: `public/models/`, one GLB per statue. Each is a 3D scan from Wikimedia Commons, reduced to 130,000 triangles and compressed with meshopt (about 420 KB). David and The Thinker are Scan the World's, under CC BY-SA 4.0, which asks for a credit where they are shown (the page does not show one at present); the Venus de Milo and the Discobolus are the Statens Museum for Kunst's scans of its casts, in the public domain. The statue in view is fetched first, then the rest in turn.

## Writing

`/writing` is a bookshelf (`src/components/Bookshelf.astro`): each article is a book that slides out when pointed at and opens in place when clicked, with a link to the full piece. The books are bound as old library books are: plain bookcloth in deep colours (`CLOTHS` in the component), raised bands across the spine, titles tooled in gold in Libre Caslon, and clean white pages and page edges. An article's cover art appears only inside, as a frontispiece opposite its title page.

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
- **Making the PDF**: after changing the content, run `npm run resume:pdf` with the dev server running, and commit the PDF. The sheet prints the months each role began and ended and nothing worked out from today's date, so the PDF never goes stale on its own. The sheet is sized in millimetres and points to fill A4 exactly, so adding a role or a few points may need the type in that file nudged down to keep it to one page; the script reports how many pages it made. It needs Chrome installed (set `CHROME_PATH` if it is somewhere unusual).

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
