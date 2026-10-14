// src/data/paintings.ts
//
// The paintings the homepage is made of (src/components/PaintingField.astro),
// in the order they are shown. The first is also the last picture of the
// opening sequence, which is how the one runs into the other.
//
// There are two sets. PAINTINGS, which are wider than they are tall, is shown
// on a screen of that shape. A phone held upright would see only a narrow
// strip down the middle of them, so it is shown PAINTINGS_TALL instead:
// famous pictures painted upright, each with one clear subject in strong
// tones (a pale picture is lost in dots on the cream page), and a `focus` on
// that subject so it stays in the middle of the phone's screen.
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
import cafeTerrace from '../assets/paintings/tall/cafe-terrace-at-night.jpg';
import pearlEarring from '../assets/paintings/tall/girl-with-a-pearl-earring.jpg';
import scream from '../assets/paintings/tall/the-scream.jpg';
import wanderer from '../assets/paintings/tall/wanderer-above-the-sea-of-fog.jpg';
import monaLisa from '../assets/paintings/tall/mona-lisa.jpg';
import selfPortrait from '../assets/paintings/tall/van-gogh-self-portrait.jpg';

export interface Painting {
	image: ImageMetadata;
	by: string;
	title: string;
	date: string;
	// Which part to keep when the picture has to be cut to the shape of the
	// screen, as CSS object-position has it: 0 the left or top, 1 the right or
	// bottom.
	position: [number, number];
	// Or a point of the picture (0 to 1 across and down) to keep in the
	// middle of the screen, however much has to be cut away round it.
	focus?: [number, number];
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
// Van Gogh painted at night under the stars, so the opening sequence ends in
// the same key on either kind of screen.
export const PAINTINGS_TALL: Painting[] = [
	{
		image: cafeTerrace,
		by: 'Vincent van Gogh',
		title: 'Café Terrace at Night',
		date: '1888',
		position: [0.45, 0.5],
		focus: [0.45, 0.5],
		sense: { around: [0.3, 0.3], turn: 1 },
	},
	{
		image: pearlEarring,
		by: 'Johannes Vermeer',
		title: 'Girl with a Pearl Earring',
		date: 'about 1665',
		position: [0.46, 0.5],
		focus: [0.46, 0.5],
		sense: { around: [0.48, 0.42], turn: -1 },
	},
	{
		image: scream,
		by: 'Edvard Munch',
		title: 'The Scream',
		date: '1893',
		position: [0.52, 0.5],
		focus: [0.52, 0.5],
		sense: { along: [1, -0.12] },
	},
	{
		image: wanderer,
		by: 'Caspar David Friedrich',
		title: 'Wanderer above the Sea of Fog',
		date: 'about 1818',
		position: [0.5, 0.5],
		focus: [0.5, 0.5],
		sense: { along: [1, 0.05] },
	},
	{
		image: monaLisa,
		by: 'Leonardo da Vinci',
		title: 'Mona Lisa',
		date: 'about 1503 to 1519',
		position: [0.5, 0.5],
		focus: [0.5, 0.5],
		sense: { around: [0.5, 0.3], turn: -1 },
	},
	{
		image: selfPortrait,
		by: 'Vincent van Gogh',
		title: 'Self-Portrait',
		date: '1889',
		position: [0.47, 0.5],
		focus: [0.47, 0.5],
		sense: { around: [0.48, 0.38], turn: 1 },
	},
];
