// src/data/mosaics.ts
//
// The pictures the projects are shown as on the projects page
// (src/components/MosaicStrip.astro), each laid as a mosaic. A project is a
// long piece of work set down a piece at a time, as a mosaic is; the pictures
// are modern ones, of space and from space, set in that old craft. They are
// chosen to read at the size of a stone: big shapes and strong colour.
//
// A project takes a picture by naming one in its frontmatter (`mosaic:
// cosmic-cliffs`); those that name none are given them in the order below.
//
// The files are in src/assets/mosaics, with their sources in CREDITS.md
// there. All are NASA's and in the public domain.
// British English throughout. No em-dashes.

import type { ImageMetadata } from 'astro';
import bahamas from '../assets/mosaics/bahamas.jpg';
import boxwork from '../assets/mosaics/boxwork.jpg';
import cosmicCliffs from '../assets/mosaics/cosmic-cliffs.jpg';

export const MOSAIC_IDS = ['bahamas', 'boxwork', 'cosmic-cliffs'] as const;
export type MosaicId = (typeof MOSAIC_IDS)[number];

export interface Mosaic {
	id: MosaicId;
	image: ImageMetadata;
	// The part of the picture to keep when it is cut to the shape of the
	// strip, as CSS object-position has it: 0 to 1 across and down.
	focus: [number, number];
}

export const MOSAICS: Mosaic[] = [
	{
		// Tidal flats in the Bahamas, taken by Scott Kelly from the
		// International Space Station, 2015.
		id: 'bahamas',
		image: bahamas,
		focus: [0.5, 0.3],
	},
	{
		// Mount Sharp, Mars, from NASA's Curiosity rover, 2025.
		id: 'boxwork',
		image: boxwork,
		focus: [0.5, 0.9],
	},
	{
		// The Cosmic Cliffs of the Carina Nebula, from NASA's James Webb Space
		// Telescope, 2022.
		id: 'cosmic-cliffs',
		image: cosmicCliffs,
		focus: [0.5, 0.55],
	},
];
