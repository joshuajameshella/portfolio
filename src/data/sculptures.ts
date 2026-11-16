// src/data/sculptures.ts
//
// The statues the projects are shown as on the projects page
// (src/components/SculptureCarousel.astro). A project is a long piece of work,
// carved a little at a time, so each one is a famous statue still coming out
// of its block of marble: how far it has come out is how far the project has
// come (its `progress` frontmatter).
//
// A project takes a statue by naming one in its frontmatter (`sculpture:
// thinker`); those that name none are given them in the order below.
//
// The models are 3D scans from Wikimedia Commons, each reduced to 130,000
// triangles and compressed with meshopt, in public/models. Two are under
// CC BY-SA 4.0 and one under CC BY 4.0, and those three must be credited
// wherever they are shown (`credit` and `licence` below); the projects page
// no longer shows a credit.
// British English throughout. No em-dashes.

export const SCULPTURE_IDS = ['david', 'thinker', 'venus', 'discobolus', 'demeter', 'victory'] as const;
export type SculptureId = (typeof SCULPTURE_IDS)[number];

export interface Sculpture {
	id: SculptureId;
	title: string; // the work, as the caption names it
	artist: string;
	model: string; // URL of the GLB in public/models
	height: number; // of the finished figure, in metres, as shown
	credit: string; // who made the scan, and under what licence
	licence?: string; // link to the licence, where one must be given
}

export const SCULPTURES: Sculpture[] = [
	{
		// Michelangelo, David, 1501 to 1504. Scan the World.
		id: 'david',
		title: 'David',
		artist: 'Michelangelo',
		model: '/models/michelangelo-david.glb',
		height: 1.3,
		credit: 'Scan the World, CC BY-SA 4.0',
		licence: 'https://creativecommons.org/licenses/by-sa/4.0/',
	},
	{
		// Auguste Rodin, The Thinker, 1904. Scan the World.
		id: 'thinker',
		title: 'The Thinker',
		artist: 'Auguste Rodin',
		model: '/models/rodin-thinker.glb',
		height: 0.9,
		credit: 'Scan the World, CC BY-SA 4.0',
		licence: 'https://creativecommons.org/licenses/by-sa/4.0/',
	},
	{
		// Venus de Milo, about 150 to 125 BC. The Statens Museum for Kunst's
		// scan of its cast (KAS434), public domain.
		id: 'venus',
		title: 'Venus de Milo',
		artist: 'Alexandros of Antioch',
		model: '/models/venus-de-milo.glb',
		height: 1.1,
		credit: 'Statens Museum for Kunst, public domain',
	},
	{
		// Discobolus, a Roman copy after Myron. The Statens Museum for Kunst's
		// scan of its cast (KAS1549), CC0.
		id: 'discobolus',
		title: 'Discobolus',
		artist: 'after Myron',
		model: '/models/discobolus.glb',
		height: 0.95,
		credit: 'Statens Museum for Kunst, CC0',
	},
	{
		// Demeter of Knidos, about 350 BC, the goddess of grain and the harvest
		// (the Roman Ceres, who gave us "cereal"). The Statens Museum for Kunst's
		// scan of its cast (KAS128) of the British Museum's statue, public domain.
		id: 'demeter',
		title: 'Demeter of Knidos',
		artist: 'unknown Greek sculptor',
		model: '/models/demeter-of-knidos.glb',
		height: 1.0,
		credit: 'Statens Museum for Kunst, public domain',
	},
	{
		// The Winged Victory of Samothrace, about 190 BC: Nike, the goddess of
		// victory, landing on the prow of a ship. She stands at the top of the
		// Daru staircase in the Louvre. Scan by p_moraiti on Sketchfab, under
		// CC BY 4.0, so she must be credited wherever she is shown. The scan is
		// softer and noisier than the others, so it was smoothed (60 Taubin
		// passes, which lift noise without shrinking the figure) before being
		// reduced: more than that and the wing feathers melt.
		id: 'victory',
		title: 'Winged Victory of Samothrace',
		artist: 'unknown Greek sculptor',
		model: '/models/winged-victory-of-samothrace.glb',
		height: 1.3,
		credit: 'p_moraiti on Sketchfab, CC BY 4.0',
		licence: 'https://creativecommons.org/licenses/by/4.0/',
	},
];
