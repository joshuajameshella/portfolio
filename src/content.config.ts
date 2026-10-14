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
	// entry id is the filename without its extension, so tidal.md becomes the
	// slug "tidal" and the route /projects/tidal.
	loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),

	// image() resolves a path in frontmatter (relative to the Markdown file)
	// into an optimised ImageMetadata object, keeping the build-time image
	// handling we had with the old import.meta.glob approach.
	schema: ({ image }) =>
		z.object({
			index: z.string(), // number shown in the pill, example "03"
			year: z.string(), // example "2025"
			tags: z.array(z.string()), // example ["Coastal", "Web App"]
			title: z.string(),
			description: z.string(), // short summary shown on the card
			image: image().optional(), // cover art; falls back to the placeholder
			imageAlt: z.string().default(''),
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
		}),
});

const writing = defineCollection({
	// Each Markdown file in src/content/writing becomes an article. The filename
	// is the slug, so reading-the-tide.md is served at /writing/reading-the-tide.
	// The shape mirrors the projects collection so both can use the same Card.
	loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),

	schema: ({ image }) =>
		z.object({
			index: z.string(), // number shown in the pill, example "03"
			year: z.string(), // example "2025"
			tags: z.array(z.string()), // example ["Design", "Interfaces"]
			title: z.string(),
			description: z.string(), // short summary shown on the card
			image: image().optional(), // cover art; falls back to the placeholder
			imageAlt: z.string().default(''),
			publishDate: z.coerce.date().optional(), // used for ordering
			draft: z.boolean().default(false), // hidden from the index when true
			// Marks a page whose words are stand-ins, yet to be written: the page
			// says so to visitors. Remove it once the real text is in.
			placeholder: z.boolean().default(false),
		}),
});

export const collections = { projects, writing };
