// src/scripts/dotWorker.ts
//
// The slow half of the homepage's dots, done off the page's own thread so that
// nothing on the page waits for it: fetching each painting, laying it out as
// dots (dotShape.ts) and pairing those dots with the ones on show
// (dotMatch.ts). The page (PaintingField.astro) only draws what it is sent.
//
// The page says how the screen is laid out; the worker sends back the painting
// to show, and then the one after it, each of whose dots already knows which
// dot on show it takes over from. When the page says the dots have arrived, the
// worker gets the next one ready. Only the painting on show and the one after
// it are kept as dots, and the files are kept as they came (not decoded), which
// matters on a phone.
// British English throughout. No em-dashes.

import { Matching } from './dotMatch';
import { pictureShape, type Sense, type Shape } from './dotShape';

export interface Source {
	src: string;
	sense: Sense;
	position: [number, number];
	focus?: [number, number];
}

// What the page asks.
export type Ask =
	| {
			kind: 'lay';
			round: number; // goes up each time the screen is laid out again
			sources: Source[];
			at: number; // the painting on show
			count: number;
			aspect: number;
			reach: number;
			travel: boolean; // false where the dots do not travel, so need no pairing
	  }
	| { kind: 'arrived'; round: number };

// What the worker tells it.
export type Tell =
	| { kind: 'show'; round: number; index: number; shape: Shape }
	| { kind: 'next'; round: number; index: number; shape: Shape }
	| { kind: 'failed'; round: number };

// The worker's end of the line, described by hand: the project is checked
// against the types of a page, not of a worker.
const line = self as unknown as {
	onmessage: ((event: MessageEvent<Ask>) => void) | null;
	postMessage(message: Tell, transfer: Transferable[]): void;
};

type Lay = Extract<Ask, { kind: 'lay' }>;

let job: Lay | undefined;
let at = 0;
let current: Shape | undefined; // the dots on show, numbered however they arrived
let pending: Shape | undefined; // the painting after, sent and waiting its turn
let waiting = -1; // which painting that is

const files = new Map<string, Promise<Blob>>();
const file = (src: string): Promise<Blob> => {
	let got = files.get(src);
	if (!got) {
		got = fetch(src).then((response) => {
			if (!response.ok) throw new Error(`${response.status} for ${src}`);
			return response.blob();
		});
		files.set(src, got);
		// A file that failed may be tried again another time.
		got.catch(() => files.delete(src));
	}
	return got;
};

const shapeOf = async (work: Lay, index: number): Promise<Shape> => {
	const source = work.sources[index];
	const picture = await createImageBitmap(await file(source.src));
	try {
		return pictureShape(picture, work.count, work.aspect, source.sense, source.position, source.focus);
	} finally {
		picture.close();
	}
};

// Lets a message from the page in, if one is waiting.
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

// The page gets a copy to keep; the worker needs its own to pair the next with.
const send = (kind: 'show' | 'next', round: number, index: number, shape: Shape) => {
	const copy: Shape = {
		...shape,
		positions: shape.positions.slice(),
		colours: shape.colours.slice(),
		flows: shape.flows.slice(),
	};
	line.postMessage({ kind, round, index, shape: copy }, [copy.positions.buffer, copy.colours.buffer, copy.flows.buffer]);
};

// Gets the painting after the one on show ready and sends it. One that cannot
// be had is passed over for the one after it.
const prepare = async (work: Lay) => {
	const total = work.sources.length;
	for (let ahead = 1; ahead < total; ahead++) {
		const index = (at + ahead) % total;
		let target: Shape;
		try {
			target = await shapeOf(work, index);
		} catch {
			continue;
		}
		if (work !== job || !current) return;
		let arrival = target;
		if (work.travel) {
			const matching = new Matching(current, target, work.aspect, work.reach);
			while (!matching.step(40)) {
				await pause();
				if (work !== job) return;
			}
			arrival = matching.result();
		}
		pending = arrival;
		waiting = index;
		send('next', work.round, index, arrival);
		return;
	}
};

line.onmessage = ({ data }) => {
	if (data.kind === 'lay') {
		// Whatever was being made for the old layout is abandoned where it stands.
		const work = (job = data);
		at = data.at;
		current = pending = undefined;
		shapeOf(work, at)
			.then((shape) => {
				if (work !== job) return;
				current = shape;
				send('show', work.round, at, shape);
				return prepare(work);
			})
			.catch(() => {
				if (work === job && !current) line.postMessage({ kind: 'failed', round: work.round }, []);
			});
	} else if (job && data.round === job.round && pending) {
		at = waiting;
		current = pending;
		pending = undefined;
		prepare(job).catch(() => undefined);
	}
};
