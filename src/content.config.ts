// src/content.config.ts
//
// Content collections schema. This is the single source of truth for the shape
// of a project post: every Markdown file in src/content/projects is validated
// against it at build time, so a missing or mistyped field fails the build
// rather than rendering a broken page.
// British English throughout. No em-dashes.

import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { SCULPTURE_IDS } from './data/sculptures';

const projects = defineCollection({
	// The glob loader turns each Markdown file into a collection entry. The
	// entry id is the filename without its extension, so smallcap.md becomes the
	// slug "smallcap" and the route /projects/smallcap. Only the files at the
	// top: the folders beside them hold the projects' chapters (see below).
	loader: glob({ pattern: '*.md', base: './src/content/projects' }),

	// image() resolves a path in frontmatter (relative to the Markdown file)
	// into an optimised ImageMetadata object, keeping the build-time image
	// handling we had with the old import.meta.glob approach.
	schema: ({ image }) =>
		z.object({
			index: z.string(), // sets the order on the projects page, example "03"
			year: z.string(), // example "2025"
			tags: z.array(z.string()), // example ["Coastal", "Web App"]
			title: z.string(),
			description: z.string(), // short summary shown on the card
			image: image().optional(), // cover art; falls back to the placeholder
			imageAlt: z.string().default(''),
			// Which part of the cover art the post's wide frame keeps, as a CSS
			// background-position, example "center 64%".
			imagePosition: z.string().default('center'),
			// A line in small type under the post's cover art, naming it.
			imageCaption: z.string().optional(),
			// A second line under the caption, in italics, example "You are what
			// you eat!". Shown only with a caption.
			imageSubtext: z.string().optional(),
			// The project's own logo, shown before its title on the projects page
			// and the post, for a project that has one.
			logo: image().optional(),
			publishDate: z.coerce.date().optional(), // used for ordering
			draft: z.boolean().default(false), // hidden from the index when true
			// Marks a page whose words are stand-ins, yet to be written: the page
			// says so to visitors. Remove it once the real text is in.
			placeholder: z.boolean().default(false),
			// The statue the project is shown as on the projects page. Those that
			// name none are given one in turn (see src/data/sculptures.ts).
			sculpture: z.enum(SCULPTURE_IDS).optional(),
			// How far the project has come, 0 to 1: how much of its statue is
			// carved free of the block. 1 is finished.
			progress: z.number().min(0).max(1).default(0.5),
			// Where the project itself lives, out on the web: its website or its
			// App Store page. Given one, the projects page adds a "View" button.
			link: z.string().url().optional(),
		}),
});

const chapters = defineCollection({
	// A project's write-up grows a chapter at a time. Each chapter is a Markdown
	// file in a folder named after its project, beside the project's own file:
	// projects/smallcap/01-idea.md is the first chapter of /projects/smallcap.
	// Chapters run in filename order and are numbered by it. Sections within a
	// chapter are ### headings, under the chapter's own title.
	loader: glob({ pattern: '*/*.md', base: './src/content/projects' }),

	schema: z.object({
		title: z.string(), // example "Idea"
		date: z.coerce.date(), // when the chapter was written, shown with it
	}),
});

const writing = defineCollection({
	// Each Markdown file in src/content/writing becomes an article. The filename
	// is the slug, so 001.md is served at /writing/001.
	// The shape mirrors the projects collection so both can use the same Card.
	loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),

	schema: ({ image }) =>
		z.object({
			index: z.string(), // number shown in the pill, example "03"
			year: z.string(), // example "2025"
			tags: z.array(z.string()), // example ["Design", "Interfaces"]
			title: z.string(),
			// A line to go with the title: under it on the writing page, on the
			// article's book cover, and on the title page of its PDF.
			subtitle: z.string().optional(),
			description: z.string(), // short summary shown on the card
			image: image().optional(), // cover art; falls back to the placeholder
			imageAlt: z.string().default(''),
			// A line in small type under the article's cover art, naming it.
			imageCaption: z.string().optional(),
			// The article's book on the writing page: a printed dust jacket in
			// these colours, with this device, type and layout, lettered with
			// the article's title and subtitle. Left out, the book is given a binding at
			// random (see src/components/Bookshelf.astro).
			cover: z
				.object({
					palette: z
						.enum(['cream', 'teal', 'mustard', 'rust', 'navy', 'sage', 'ivory', 'charcoal'])
						.default('cream'),
					motif: z.enum(['sun', 'rings', 'stripes', 'diamond', 'stars', 'scale', 'bomb']).default('rings'),
					type: z.enum(['condensed', 'bodoni', 'caslon']).default('condensed'),
					layout: z.enum(['top', 'boxed', 'band']).default('top'),
				})
				.optional(),
			publishDate: z.coerce.date().optional(), // used for ordering, and shown as "December 2026"
			draft: z.boolean().default(false), // hidden from the index when true
			// Marks a page whose words are stand-ins, yet to be written: the page
			// says so to visitors. Remove it once the real text is in.
			placeholder: z.boolean().default(false),
		}),
});

export const collections = { projects, chapters, writing };
