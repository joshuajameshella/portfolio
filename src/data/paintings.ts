// src/data/paintings.ts
//
// The paintings the homepage is made of (src/components/PaintingField.astro),
// in the order they are shown. The first is also the last picture of the
// opening sequence, which is how the one runs into the other.
//
// There are two sets. PAINTINGS, which are wider than they are tall, is shown
// on a screen of that shape. A phone held upright would see only a narrow
// strip down the middle of them, so it is shown PAINTINGS_TALL instead:
// pictures painted upright.
//
// They are chosen for movement: brushwork or forms that already seem to turn,
// run or collide, since the dots they are drawn in keep moving. The files are
// in src/assets/paintings (the upright ones in its `tall` folder), with their
// sources in CREDITS.md there.
// British English throughout. No em-dashes.

import type { ImageMetadata } from 'astro';
import type { Sense } from '../scripts/dotShape';
import starryNight from '../assets/paintings/starry-night.jpg';
import greatWave from '../assets/paintings/great-wave.jpg';
import fightingForms from '../assets/paintings/fighting-forms.jpg';
import wheatfieldWithCrows from '../assets/paintings/wheatfield-with-crows.jpg';
import composition7 from '../assets/paintings/composition-7.jpg';
import oliveTrees from '../assets/paintings/olive-trees.jpg';
import composition8 from '../assets/paintings/composition-8.jpg';
import wheatFieldWithCypresses from '../assets/paintings/wheat-field-with-cypresses.jpg';
import cypresses from '../assets/paintings/tall/cypresses.jpg';
import suddenShower from '../assets/paintings/tall/sudden-shower.jpg';
import towerOfBlueHorses from '../assets/paintings/tall/tower-of-blue-horses.jpg';
import roadWithCypress from '../assets/paintings/tall/road-with-cypress-and-star.jpg';
import kirifuriWaterfall from '../assets/paintings/tall/kirifuri-waterfall.jpg';
import womanWithParasol from '../assets/paintings/tall/woman-with-a-parasol.jpg';

export interface Painting {
	image: ImageMetadata;
	by: string;
	title: string;
	date: string;
	// Which part to keep when the picture has to be cut to the shape of the
	// screen, as CSS object-position has it: 0 the left or top, 1 the right or
	// bottom.
	position: [number, number];
	// The way the brushwork is taken to run, which is the way the dots drift:
	// round a point of the picture, or along a line.
	sense: Sense;
}

export const PAINTINGS: Painting[] = [
	{
		image: starryNight,
		by: 'Vincent van Gogh',
		title: 'The Starry Night',
		date: '1889',
		position: [0.45, 0.4],
		sense: { around: [0.44, 0.42], turn: 1 },
	},
	{
		image: greatWave,
		by: 'Katsushika Hokusai',
		title: 'Under the Wave off Kanagawa',
		date: 'about 1831',
		position: [0.3, 0.5],
		sense: { around: [0.45, 0.55], turn: 1 },
	},
	{
		image: fightingForms,
		by: 'Franz Marc',
		title: 'Fighting Forms',
		date: '1914',
		position: [0.5, 0.5],
		sense: { around: [0.72, 0.55], turn: 1 },
	},
	{
		image: wheatfieldWithCrows,
		by: 'Vincent van Gogh',
		title: 'Wheatfield with Crows',
		date: '1890',
		position: [0.6, 0.5],
		sense: { along: [1, -0.1] },
	},
	{
		image: composition7,
		by: 'Wassily Kandinsky',
		title: 'Composition VII',
		date: '1913',
		position: [0.42, 0.5],
		sense: { around: [0.4, 0.55], turn: -1 },
	},
	{
		image: oliveTrees,
		by: 'Vincent van Gogh',
		title: 'Olive Trees with Yellow Sky and Sun',
		date: '1889',
		position: [0.5, 0.15],
		sense: { around: [0.55, 0.08], turn: 1 },
	},
	{
		image: composition8,
		by: 'Wassily Kandinsky',
		title: 'Composition 8',
		date: '1923',
		position: [0.4, 0.5],
		sense: { along: [1, -0.4] },
	},
	{
		image: wheatFieldWithCypresses,
		by: 'Vincent van Gogh',
		title: 'Wheat Field with Cypresses',
		date: '1889',
		position: [0.7, 0.45],
		sense: { along: [1, -0.15] },
	},
];

// For a screen taller than it is wide. The first, like The Starry Night, is a
// Van Gogh of the summer of 1889, so the opening sequence ends in the same key
// on either kind of screen.
export const PAINTINGS_TALL: Painting[] = [
	{
		image: cypresses,
		by: 'Vincent van Gogh',
		title: 'Cypresses',
		date: '1889',
		position: [0.45, 0.5],
		sense: { around: [0.78, 0.2], turn: 1 },
	},
	{
		image: suddenShower,
		by: 'Utagawa Hiroshige',
		title: 'Sudden Shower over Shin-Ōhashi Bridge and Atake',
		date: '1857',
		position: [0.5, 0.5],
		sense: { along: [-0.18, 1] },
	},
	{
		image: towerOfBlueHorses,
		by: 'Franz Marc',
		title: 'The Tower of Blue Horses',
		date: '1913',
		position: [0.6, 0.4],
		sense: { along: [0.2, -1] },
	},
	{
		image: roadWithCypress,
		by: 'Vincent van Gogh',
		title: 'Road with Cypress and Star',
		date: '1890',
		position: [0.5, 0.4],
		sense: { around: [0.24, 0.15], turn: 1 },
	},
	{
		image: kirifuriWaterfall,
		by: 'Katsushika Hokusai',
		title: 'Kirifuri Waterfall at Kurokami Mountain',
		date: 'about 1832',
		position: [0.45, 0.5],
		sense: { along: [0, 1] },
	},
	{
		image: womanWithParasol,
		by: 'Claude Monet',
		title: 'Woman with a Parasol',
		date: '1875',
		position: [0.55, 0.35],
		sense: { along: [1, -0.2] },
	},
];
