// src/scripts/dotShape.ts
//
// A picture turned into dots. A shape is a place, a colour and a direction of
// drift for every dot: an even scatter over the screen, each dot the colour of
// the paint beneath it and drifting the way the brush went. dotField.ts draws
// shapes, and dotMatch.ts pairs the dots of one with the dots of the next.
//
// Nothing here touches the page, so it can run in a worker (dotWorker.ts),
// which is where the homepage runs it: laying out half a million dots takes
// long enough to make anything else on the page stutter.
// British English throughout. No em-dashes.

const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));

// A decoded picture, or a canvas something has been drawn on. Canvases are the
// kind that need no page behind them.
type Picture = ImageBitmap | OffscreenCanvas;

// The pixels of a picture scaled to w by h.
function sample(picture: Picture, w: number, h: number): ImageData {
	const canvas = new OffscreenCanvas(w, h);
	const context = canvas.getContext('2d', { willReadFrequently: true })!;
	context.imageSmoothingQuality = 'high';
	context.drawImage(picture, 0, 0, w, h);
	return context.getImageData(0, 0, w, h);
}

export interface Shape {
	count: number;
	// x, y for each dot, as shares of the stage: -32767 to 32767 runs from its
	// left edge to its right, and from its bottom to its top.
	positions: Int16Array;
	colours: Uint8Array; // red, green, blue and a spare byte for each dot
	// x, y for each dot: the way it drifts, shorter where the brushwork has
	// no clear direction. Zero for a dot that stays put.
	flows: Int8Array;
	gap: number; // the distance between neighbouring dots; the stage is 2 high
}

// Which of its two senses the brushwork is taken to run in: round a point (as
// shares of the picture, turning clockwise for 1 and anticlockwise for -1), or
// along a line.
export type Sense = { around: [number, number]; turn: 1 | -1 } | { along: [number, number] };

// A steady supply of random numbers, the same on every visit.
const supply = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// Puts the dots of a shape in a random order, so that on the way from one
// shape to another every dot has somewhere different to go.
function shuffled(count: number, random: () => number): Uint32Array {
	const order = new Uint32Array(count);
	for (let i = 0; i < count; i++) order[i] = i;
	for (let i = count - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		const held = order[i];
		order[i] = order[j];
		order[j] = held;
	}
	return order;
}

// A picture as dots that fill the stage: an even scatter over it, each dot the
// colour of the paint beneath and drifting the way the brush went (or staying
// put, if no sense is given). The picture covers the stage, so on a stage of
// a different shape some of it is cut off: position says which part is kept,
// in the way CSS object-position does (0 keeps the left or top, 1 the right or
// bottom), so that an <img> with object-fit: cover and the same position shows
// exactly the same part. Or focus, if given, names a point of the picture
// (0 to 1 across and down) to put as near the middle of the stage as the
// picture allows, whatever the stage's shape.
export function pictureShape(
	picture: Picture,
	count: number,
	aspect: number,
	sense: Sense | null,
	position: [number, number],
	focus?: [number, number]
): Shape {
	const random = supply(1889);
	const pw = picture.width;
	const ph = picture.height;
	const cw = pw / ph > aspect ? ph * aspect : pw;
	const ch = pw / ph > aspect ? ph : pw / aspect;
	const left = focus
		? Math.min(Math.max(focus[0] * pw - cw / 2, 0), pw - cw)
		: (pw - cw) * clamp(position[0]);
	const top = focus
		? Math.min(Math.max(focus[1] * ph - ch / 2, 0), ph - ch)
		: (ph - ch) * clamp(position[1]);
	const view = new OffscreenCanvas(Math.round(cw), Math.round(ch));
	view.getContext('2d')!.drawImage(picture, left, top, cw, ch, 0, 0, view.width, view.height);

	// One dot to each cell of a grid, nudged off centre, and the few left over
	// dropped in anywhere.
	const cols = Math.max(1, Math.round(Math.sqrt(count * aspect)));
	const rows = Math.max(1, Math.floor(count / cols));
	const paint = sample(view, cols, rows).data;

	// The direction of the brushwork, read from a small copy of the picture.
	// Paint changes least along a stroke, so the stroke runs across the
	// direction of steepest change; averaging the squared gradient over a
	// neighbourhood gives a direction that holds steady from dot to dot.
	const gw = aspect >= 1 ? 240 : Math.max(8, Math.round(240 * aspect));
	const gh = Math.max(8, Math.round(gw / aspect));
	const small = sample(view, gw, gh).data;
	const grey = new Float32Array(gw * gh);
	for (let i = 0; i < gw * gh; i++) grey[i] = 0.2126 * small[i * 4] + 0.7152 * small[i * 4 + 1] + 0.0722 * small[i * 4 + 2];
	let xx = new Float32Array(gw * gh);
	let xy = new Float32Array(gw * gh);
	let yy = new Float32Array(gw * gh);
	for (let y = 1; y < gh - 1; y++) {
		for (let x = 1; x < gw - 1; x++) {
			const i = y * gw + x;
			const gx = grey[i + 1] - grey[i - 1];
			const gy = grey[i + gw] - grey[i - gw];
			xx[i] = gx * gx;
			xy[i] = gx * gy;
			yy[i] = gy * gy;
		}
	}
	const blur = (from: Float32Array) => {
		const R = 3;
		const across = new Float32Array(gw * gh);
		const out = new Float32Array(gw * gh);
		for (let y = 0; y < gh; y++) {
			for (let x = 0; x < gw; x++) {
				let sum = 0;
				for (let k = -R; k <= R; k++) sum += from[y * gw + clamp(x + k, 0, gw - 1)];
				across[y * gw + x] = sum;
			}
		}
		for (let y = 0; y < gh; y++) {
			for (let x = 0; x < gw; x++) {
				let sum = 0;
				for (let k = -R; k <= R; k++) sum += across[clamp(y + k, 0, gh - 1) * gw + x];
				out[y * gw + x] = sum;
			}
		}
		return out;
	};
	xx = blur(xx);
	xy = blur(xy);
	yy = blur(yy);

	// The point the brushwork turns about, within the part of the picture in use.
	const pivot = sense && 'around' in sense ? [(sense.around[0] * pw - left) / cw, (sense.around[1] * ph - top) / ch] : [0, 0];

	const order = shuffled(count, random);
	const positions = new Int16Array(count * 2);
	const colours = new Uint8Array(count * 4);
	const flows = new Int8Array(count * 2);
	for (let i = 0; i < count; i++) {
		const gridded = i < cols * rows;
		const col = gridded ? i % cols : Math.floor(random() * cols);
		const row = gridded ? Math.floor(i / cols) : Math.floor(random() * rows);
		const u = (col + 0.5 + (random() - 0.5) * 0.7) / cols;
		const v = (row + 0.5 + (random() - 0.5) * 0.7) / rows;

		const g = clamp(Math.floor(v * gh), 0, gh - 1) * gw + clamp(Math.floor(u * gw), 0, gw - 1);
		// The angle of steepest change, turned a quarter to run along the stroke.
		const angle = 0.5 * Math.atan2(2 * xy[g], xx[g] - yy[g]) + Math.PI / 2;
		let dx = Math.cos(angle);
		let dy = Math.sin(angle); // down the picture
		const sum = xx[g] + yy[g];
		const sure = sum > 1 ? Math.hypot(xx[g] - yy[g], 2 * xy[g]) / sum : 0;
		let strength = 0;
		if (sense) {
			const wantX = 'around' in sense ? -(v - pivot[1]) * sense.turn : sense.along[0];
			const wantY = 'around' in sense ? (u - pivot[0]) * aspect * sense.turn : sense.along[1];
			if (dx * wantX + dy * wantY < 0) {
				dx = -dx;
				dy = -dy;
			}
			strength = 0.35 + 0.65 * sure;
		}

		const at = order[i];
		positions[at * 2] = Math.round((u * 2 - 1) * 32767);
		positions[at * 2 + 1] = Math.round((1 - v * 2) * 32767);
		const p = (row * cols + col) * 4;
		colours[at * 4] = paint[p];
		colours[at * 4 + 1] = paint[p + 1];
		colours[at * 4 + 2] = paint[p + 2];
		colours[at * 4 + 3] = 255;
		flows[at * 2] = Math.round(dx * strength * 127);
		flows[at * 2 + 1] = Math.round(-dy * strength * 127);
	}
	return { count, positions, colours, flows, gap: Math.sqrt((4 * aspect) / count) };
}
