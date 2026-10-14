// src/scripts/mosaicLayer.ts
//
// Lays a picture on a canvas as a mosaic, a stone at a time, for the projects
// page (src/components/MosaicStrip.astro). The stones are set onto the bare
// page, the outlines first, as mosaic makers set them, and the rest worked
// outwards from the outlines until the picture is filled. Each stone takes
// the colour of the picture under it, a little lighter or darker than its
// neighbours, as cut stone is. Between them the page shows through.
//
// The mosaic is never quite finished. Its edges are left ragged, as work in
// progress is: no row runs the full length, and here and there a patch has
// been set out beyond the rest.
//
// A click sends a ripple out from the point clicked, slowly, as a drop of
// water does on a still lake (see ripple()). The ripple is felt rather than
// seen as a line: each stone answers it in its own way, a little sooner or
// later than its neighbours, quicker or slower, about its own skewed axis.
// Near the point clicked most turn right over and land on their other face,
// the same colour; further out, as the ripple spends itself, more of them
// only rock up part way and fall back. Each stone is a small block, so its
// side shows as it turns, and it leaves a dark hollow in the floor beneath.
// British English throughout. No em-dashes.

export interface Picture {
	image: HTMLImageElement;
	focus: [number, number]; // the part kept when it is cut to the strip
	seed: number; // so that each picture is always laid the same way
}

interface Stone {
	corners: number[]; // four points, in CSS pixels
	x: number; // its middle
	y: number;
	colour: string;
	side: string; // its colour on the sides, which the light does not reach
	hollow: string; // the hollow it leaves in the floor when it lifts
	at: number; // seconds after laying began
	// How it answers the ripple, its own and no other stone's:
	lag: number; // how long after the ripple reaches it that it moves, in seconds
	turning: number; // how long it takes to turn, in seconds
	skew: number; // how far its axis is from square to the ripple, in radians
	vigour: number; // how hard it is moved, against its neighbours: about 1
}

const LAYING = 4.8; // seconds to set every stone
const DROP = 0.24; // for one stone to settle
const CLEAR = 0.6; // for the last mosaic to give way to the next
const FINE = 3; // colour samples per stone, each way
// The ragged edge: how deep, as a share of the strip's height and width, the
// unfinished margin may reach in from each side.
const RAGGED_DOWN = 0.2;
const RAGGED_ACROSS = 0.1;
// On a phone the strip is narrow and every stone counts, so the unfinished
// margin is shallower, by this much.
const RAGGED_NARROW = 0.5;
const NARROW = 700;
// How thick a stone is, against its width: tesserae are nearly cubes.
const THICK = 0.55;
// The ripple: how fast it spreads, in CSS pixels a second; how long, at most,
// a stone waits once it arrives; and the shortest and longest a stone takes
// to turn.
const SPEED = 560;
const STAGGER = 0.4;
const QUICKEST = 0.55;
const SLOWEST = 1.2;

// A steady supply of random numbers, the same on every visit.
const supply = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
	const canvas = document.createElement('canvas');
	canvas.width = Math.max(1, Math.round(w));
	canvas.height = Math.max(1, Math.round(h));
	return [canvas, canvas.getContext('2d', { willReadFrequently: true })!];
}

// Smooth noise from 0 to 1: random values on a grid, blended between.
function noise(cols: number, rows: number, cell: number, random: () => number) {
	const gw = Math.ceil(cols / cell) + 2;
	const gh = Math.ceil(rows / cell) + 2;
	const grid = Array.from({ length: gw * gh }, random);
	return (x: number, y: number) => {
		const fx = x / cell;
		const fy = y / cell;
		const ix = Math.floor(fx);
		const iy = Math.floor(fy);
		const tx = fx - ix;
		const ty = fy - iy;
		const sx = tx * tx * (3 - 2 * tx);
		const sy = ty * ty * (3 - 2 * ty);
		const at = (a: number, b: number) => grid[b * gw + a];
		const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * sx;
		const bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * sx;
		return top + (bottom - top) * sy;
	};
}

// The part of the picture that fills a box of this shape, about its focus.
function crop(image: HTMLImageElement, w: number, h: number, focus: [number, number]) {
	const iw = image.naturalWidth;
	const ih = image.naturalHeight;
	const scale = Math.max(w / iw, h / ih);
	const sw = w / scale;
	const sh = h / scale;
	return { sx: (iw - sw) * focus[0], sy: (ih - sh) * focus[1], sw, sh };
}

// The cropped picture's pixels at a given size.
function pixels(picture: Picture, box: { w: number; h: number }, w: number, h: number): ImageData {
	const [, g] = makeCanvas(w, h);
	const { sx, sy, sw, sh } = crop(picture.image, box.w, box.h, picture.focus);
	g.drawImage(picture.image, sx, sy, sw, sh, 0, 0, Math.round(w), Math.round(h));
	return g.getImageData(0, 0, Math.round(w), Math.round(h));
}

// How strongly the picture changes at each pixel: a Sobel filter over its
// brightness, from 0 to about 1.
function edges(data: ImageData): Float32Array {
	const { width: w, height: h } = data;
	const light = new Float32Array(w * h);
	for (let i = 0; i < w * h; i++) {
		light[i] = (0.299 * data.data[i * 4] + 0.587 * data.data[i * 4 + 1] + 0.114 * data.data[i * 4 + 2]) / 255;
	}
	const out = new Float32Array(w * h);
	for (let y = 1; y < h - 1; y++) {
		for (let x = 1; x < w - 1; x++) {
			const i = y * w + x;
			const gx = light[i - w + 1] + 2 * light[i + 1] + light[i + w + 1] - light[i - w - 1] - 2 * light[i - 1] - light[i + w - 1];
			const gy = light[i + w - 1] + 2 * light[i + w] + light[i + w + 1] - light[i - w - 1] - 2 * light[i - w] - light[i - w + 1];
			out[i] = Math.hypot(gx, gy) / 4;
		}
	}
	return out;
}

export class MosaicLayer {
	private canvas: HTMLCanvasElement;
	private g: CanvasRenderingContext2D;
	private width = 0;
	private height = 0;
	private dpr = 1;
	private size = 8; // one stone, with its share of the gap between
	private stones: Stone[] = [];
	private set = 0; // how many stones are in the finished layer
	private layer: [HTMLCanvasElement, CanvasRenderingContext2D] | null = null; // the stones set so far
	private last: HTMLCanvasElement | null = null; // the mosaic giving way
	private begun = 0;
	private cleared = 0; // when the last mosaic began to give way
	private shock: { x: number; y: number; from: number; done: () => void } | null = null;

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		this.g = canvas.getContext('2d')!;
	}

	// Matches the canvas's bitmap to its box. Returns true if it changed.
	resize(): boolean {
		const rect = this.canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = Math.round(rect.width * dpr);
		const h = Math.round(rect.height * dpr);
		this.width = rect.width;
		this.height = rect.height;
		this.dpr = dpr;
		if (this.canvas.width === w && this.canvas.height === h) return false;
		this.canvas.width = w;
		this.canvas.height = h;
		return true;
	}

	// Starts laying a picture. Unless `slowly`, every stone is set at once.
	lay(picture: Picture, slowly: boolean): void {
		const now = performance.now() / 1000;
		this.last = slowly && this.layer && this.set ? this.layer[0] : null;
		this.cleared = now;
		this.plan(picture);
		this.begun = slowly ? now + (this.last ? CLEAR * 0.7 : 0.35) : -1e6;
	}

	// Sends a wave out through the stones from a point, in CSS pixels from
	// the canvas's top left. Resolves once the last stone has turned over.
	ripple(x: number, y: number): Promise<void> {
		this.shock?.done();
		return new Promise((done) => {
			this.shock = { x, y, from: performance.now() / 1000, done };
		});
	}

	private plan(picture: Picture): void {
		const { width: w, height: h, dpr } = this;
		const random = supply(picture.seed);
		const size = clamp(w / 190, 6, 9);
		this.size = size;
		const cols = Math.round(w / size);
		const rows = Math.round(h / size);
		const cw = w / cols;
		const ch = h / rows;
		const box = { w, h };
		const colours = pixels(picture, box, cols * FINE, rows * FINE);
		const edge = edges(pixels(picture, box, cols, rows));

		// Each row is slid along a little, so that the joints do not line up
		// from one row to the next.
		const slide = Array.from({ length: rows }, () => random() * 0.6 - 0.3);

		// The unfinished margin. How far in from the nearest side each stone
		// lies, as a share of the margin's depth, is set against a wavering
		// line: broad bays and headlands, roughened stone by stone, so that
		// whole patches stand out beyond the rest and no row is ever complete.
		const broad = noise(cols, rows, 9, random);
		const rough = noise(cols, rows, 2.5, random);
		const ragged = w < NARROW ? RAGGED_NARROW : 1;
		const depthX = Math.max(2, (w * RAGGED_ACROSS * ragged) / cw);
		const depthY = Math.max(2, (h * RAGGED_DOWN * ragged) / ch);
		// How far in from the nearest side, as a share of the margin there.
		const inward = (x: number, y: number) => Math.min(Math.min(x, cols - 1 - x) / depthX, Math.min(y, rows - 1 - y) / depthY);
		const line = (x: number, y: number) => 0.12 + 0.72 * broad(x, y) + 0.22 * (rough(x, y) - 0.5);
		const present = new Uint8Array(cols * rows);
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) present[y * cols + x] = inward(x, y) > line(x, y) ? 1 : 0;
		}

		// Outlines first: the stones where the picture changes most.
		const strong = [...edge].sort((a, b) => b - a)[Math.floor(edge.length * 0.16)];
		const rank = new Float32Array(cols * rows).fill(Infinity);
		const queue: number[] = [];
		for (let i = 0; i < edge.length; i++) {
			if (edge[i] >= strong) {
				rank[i] = random() * 0.9;
				queue.push(i);
			}
		}
		// Then outwards from them, a ring at a time.
		for (let head = 0; head < queue.length; head++) {
			const i = queue[head];
			const x = i % cols;
			const y = (i - x) / cols;
			for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
				const nx = x + dx;
				const ny = y + dy;
				if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
				const n = ny * cols + nx;
				if (rank[n] !== Infinity) continue;
				rank[n] = Math.floor(rank[i]) + 1 + random() * 0.9;
				queue.push(n);
			}
		}
		const order = [...rank.keys()].filter((i) => present[i]).sort((a, b) => rank[a] - rank[b]);

		const gap = Math.max(0.9, size * 0.13);
		const jitter = size * 0.16;
		this.stones = order.map((i, n) => {
			const x = i % cols;
			const y = (i - x) / cols;
			const along = x + slide[y];
			const x0 = along * cw + gap / 2;
			const y0 = y * ch + gap / 2;
			const x1 = (along + 1) * cw - gap / 2;
			const y1 = (y + 1) * ch - gap / 2;
			const j = () => (random() - 0.5) * jitter;
			const shade = 1 + (random() - 0.5) * 0.16;
			const fx = clamp(Math.floor((along + 0.5) * FINE), 0, cols * FINE - 1);
			const fy = Math.floor((y + 0.5) * FINE);
			const at = (fy * cols * FINE + fx) * 4;
			const c = (k: number, by = 1) => Math.round(clamp(colours.data[at + k] * shade * by, 0, 255));
			return {
				corners: [x0 + j(), y0 + j(), x1 + j(), y0 + j(), x1 + j(), y1 + j(), x0 + j(), y1 + j()],
				x: (x0 + x1) / 2,
				y: (y0 + y1) / 2,
				colour: `rgb(${c(0)},${c(1)},${c(2)})`,
				side: `rgb(${c(0, 0.62)},${c(1, 0.62)},${c(2, 0.62)})`,
				hollow: `rgb(${c(0, 0.3) + 14},${c(1, 0.3) + 11},${c(2, 0.3) + 8})`,
				// Quick at first and slower at the end, as the last gaps are found.
				at: Math.pow(n / order.length, 1.25) * LAYING,
				lag: Math.pow(random(), 1.6) * STAGGER,
				turning: QUICKEST + random() * (SLOWEST - QUICKEST),
				skew: (random() - 0.5) * 1.4,
				vigour: 0.6 + random() * 0.8,
			};
		});

		const layer = makeCanvas(w * dpr, h * dpr);
		layer[1].scale(dpr, dpr);
		this.layer = layer;
		this.set = 0;
	}

	// Draws a stone, grown by `scale` about its middle, in its own colour or
	// another.
	private stone(target: CanvasRenderingContext2D, s: Stone, scale = 1, colour = s.colour): void {
		const [ax, ay, bx, by, cx, cy, ex, ey] = s.corners;
		const p = (x: number, y: number): [number, number] => [s.x + (x - s.x) * scale, s.y + (y - s.y) * scale];
		target.fillStyle = colour;
		target.beginPath();
		target.moveTo(...p(ax, ay));
		target.lineTo(...p(bx, by));
		target.lineTo(...p(cx, cy));
		target.lineTo(...p(ex, ey));
		target.closePath();
		target.fill();
	}

	// Draws a stone part way through turning over, by `angle` (0 to half a
	// turn), about the line through its middle at right angles to (ux, uy),
	// which must be of length 1. The stone is a block, not a sheet: seen from
	// above as it turns, its face narrows along (ux, uy) and slides off to
	// one side, and its side comes into view, darker, until it lands on its
	// other face. It rises a little off the floor while it turns.
	private flip(target: CanvasRenderingContext2D, s: Stone, angle: number, ux: number, uy: number): void {
		const along = Math.cos(angle);
		const raised = Math.sin(angle);
		const thick = this.size * THICK;
		const lift = raised * this.size * 0.3;
		const [ax, ay, bx, by, cx, cy, ex, ey] = s.corners;
		// The face at height z through the block (z = 0 is its middle).
		const face = (z: number) => {
			const shift = -z * raised;
			const p = (x: number, y: number): [number, number] => {
				const rx = x - s.x;
				const ry = y - s.y;
				const a = (rx * ux + ry * uy) * along + shift;
				const b = -rx * uy + ry * ux;
				return [s.x + a * ux - b * uy, s.y + a * uy + b * ux - lift];
			};
			target.beginPath();
			target.moveTo(...p(ax, ay));
			target.lineTo(...p(bx, by));
			target.lineTo(...p(cx, cy));
			target.lineTo(...p(ex, ey));
			target.closePath();
		};
		// The side: the face swept through the block's thickness.
		if (raised > 0.05) {
			target.fillStyle = s.side;
			for (let k = 0; k <= 3; k++) {
				face(thick * (k / 3 - 0.5));
				target.fill();
			}
		}
		// The face that looks up: the top one until it is over half way,
		// then the one that was underneath, the same colour.
		face(along >= 0 ? thick / 2 : -thick / 2);
		target.fillStyle = s.colour;
		target.fill();
		target.fillStyle = `rgba(20, 14, 8, ${0.12 * raised})`;
		target.fill();
	}

	// Draws a frame; returns true while there is more to come.
	frame(time: number): boolean {
		const { g, stones, width, height, dpr } = this;
		if (!this.layer) return false;
		const [layer, lg] = this.layer;
		const now = time / 1000;
		const t = now - this.begun;

		g.setTransform(1, 0, 0, 1, 0, 0);
		g.clearRect(0, 0, this.canvas.width, this.canvas.height);

		// The ripple. It spreads at a steady pace and each stone that has
		// been set answers it once, in its own time: right over if moved hard
		// enough, or else up part way and back. Those moving are drawn last,
		// over their neighbours.
		if (this.shock) {
			const into = now - this.shock.from;
			const { x, y } = this.shock;
			const far = Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y));
			if (into < far / SPEED + STAGGER + SLOWEST) {
				g.setTransform(dpr, 0, 0, dpr, 0, 0);
				const moving: [Stone, number, number, number, number][] = [];
				for (let n = 0; n < stones.length && stones[n].at + DROP <= t; n++) {
					const s = stones[n];
					const ox = s.x - x;
					const oy = s.y - y;
					const r = Math.hypot(ox, oy);
					const since = (into - r / SPEED - s.lag) / s.turning;
					if (since <= 0 || since >= 1) {
						this.stone(g, s);
						continue;
					}
					// The ripple spends itself as it goes.
					const push = s.vigour * Math.pow(1 - (0.75 * r) / far, 1.5);
					const along = Math.atan2(oy, ox) + s.skew;
					moving.push([s, since, push, Math.cos(along), Math.sin(along)]);
				}
				// The hollows the moving stones have left, dark in the floor.
				for (const [s] of moving) this.stone(g, s, 0.94, s.hollow);
				for (const [s, since, push, ux, uy] of moving) {
					const eased = (1 - Math.cos(since * Math.PI)) / 2;
					// Right over, or up part way and back down.
					const angle = push > 0.62 ? eased * Math.PI : Math.sin(since * Math.PI) * push * Math.PI * 0.55;
					this.flip(g, s, angle, ux, uy);
				}
				return true;
			}
			const { done } = this.shock;
			this.shock = null;
			done();
		}

		// Stones that have settled go into the finished layer for good.
		while (this.set < stones.length && stones[this.set].at + DROP <= t) this.stone(lg, stones[this.set++]);

		g.drawImage(layer, 0, 0);
		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		// Those still settling, falling into place.
		for (let n = this.set; n < stones.length && stones[n].at <= t; n++) {
			const f = ease((t - stones[n].at) / DROP);
			g.globalAlpha = f;
			this.stone(g, stones[n], 1 + (1 - f) * 0.9);
		}
		g.globalAlpha = 1;

		// The last mosaic, giving way to the next.
		let clearing = false;
		if (this.last) {
			const f = clamp((now - this.cleared) / CLEAR);
			if (f >= 1) this.last = null;
			else {
				g.globalAlpha = 1 - ease(f);
				g.drawImage(this.last, 0, 0, width, height);
				g.globalAlpha = 1;
				clearing = true;
			}
		}
		return clearing || this.set < stones.length;
	}
}
