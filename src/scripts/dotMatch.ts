// src/scripts/dotMatch.ts
//
// Decides where each dot of one picture goes in the next. Both pictures are
// the same number of dots; the task is to pair them off so that the dots have
// a short way to travel and keep roughly their own tone, which makes the dark
// dots of one picture gather into the dark parts of the next, and the light
// into the light. Structures in the first picture flow into structures in the
// second, as sand on a vibrating plate runs from one figure to another.
//
// The pairing is made by cutting both sets of dots in half, again and again,
// always across whichever spreads furthest: the width of the group, its
// height, or its range of tone. Each half of one set is paired with the same
// half of the other. Where either picture is flat, tone has no say and the
// dots simply stay where they are.
//
// With half a million dots this takes a second or so, so it is done a little
// at a time: whoever asks for it (dotWorker.ts) can stop part way to see
// whether it is still wanted.
// British English throughout. No em-dashes.

import type { Shape } from './dotShape';

// Puts the item that belongs at place k (were the range sorted by key) at k,
// with nothing larger before it and nothing smaller after.
function select(order: Uint32Array, key: Float32Array, low: number, high: number, k: number): void {
	let left = low;
	let right = high - 1;
	while (right > left) {
		const a = key[order[left]];
		const b = key[order[(left + right) >> 1]];
		const c = key[order[right]];
		// The middle of three, to cut about in half.
		const pivot = a < b ? (b < c ? b : a < c ? c : a) : a < c ? a : b < c ? c : b;
		let i = left;
		let j = right;
		while (i <= j) {
			while (key[order[i]] < pivot) i++;
			while (key[order[j]] > pivot) j--;
			if (i <= j) {
				const held = order[i];
				order[i] = order[j];
				order[j] = held;
				i++;
				j--;
			}
		}
		if (k <= j) right = j;
		else if (k >= i) left = i;
		else return;
	}
}

interface Keys {
	x: Float32Array;
	y: Float32Array;
	tone: Float32Array;
}

// Where each dot is, in units (the stage is 2 high), and how light it is.
function keysOf(shape: Shape, count: number, aspect: number): Keys {
	const keys = { x: new Float32Array(count), y: new Float32Array(count), tone: new Float32Array(count) };
	for (let i = 0; i < count; i++) {
		keys.x[i] = (shape.positions[i * 2] / 32767) * aspect;
		keys.y[i] = shape.positions[i * 2 + 1] / 32767;
		keys.tone[i] =
			(0.2126 * shape.colours[i * 4] + 0.7152 * shape.colours[i * 4 + 1] + 0.0722 * shape.colours[i * 4 + 2]) / 255;
	}
	return keys;
}

export class Matching {
	private count: number;
	private from: Keys;
	private to: Keys;
	private fromOrder: Uint32Array;
	private toOrder: Uint32Array;
	private waiting: number[]; // the ranges still to be cut: low, high, low, high...

	// reach: how far, in units, a dot will go to keep its tone when the choice
	// is between the lightest and the darkest.
	constructor(
		from: Shape,
		private target: Shape,
		aspect: number,
		private reach: number
	) {
		this.count = Math.min(from.count, target.count);
		this.from = keysOf(from, this.count, aspect);
		this.to = keysOf(target, this.count, aspect);
		this.fromOrder = new Uint32Array(this.count);
		this.toOrder = new Uint32Array(this.count);
		for (let i = 0; i < this.count; i++) this.fromOrder[i] = this.toOrder[i] = i;
		this.waiting = [0, this.count];
	}

	// Works for about the given number of milliseconds. Returns true once the
	// pairing is complete.
	step(budget: number): boolean {
		const { from, to, fromOrder, toOrder, waiting, reach } = this;
		const until = performance.now() + budget;
		let since = 0;
		while (waiting.length) {
			const high = waiting.pop()!;
			const low = waiting.pop()!;
			const size = high - low;
			if (size < 2) continue;

			// How far the group spreads each way, in each picture.
			let ax0 = Infinity, ax1 = -Infinity, ay0 = Infinity, ay1 = -Infinity, at0 = Infinity, at1 = -Infinity;
			let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity, bt0 = Infinity, bt1 = -Infinity;
			for (let p = low; p < high; p++) {
				const i = fromOrder[p];
				const j = toOrder[p];
				const ax = from.x[i], ay = from.y[i], at = from.tone[i];
				const bx = to.x[j], by = to.y[j], bt = to.tone[j];
				if (ax < ax0) ax0 = ax;
				if (ax > ax1) ax1 = ax;
				if (ay < ay0) ay0 = ay;
				if (ay > ay1) ay1 = ay;
				if (at < at0) at0 = at;
				if (at > at1) at1 = at;
				if (bx < bx0) bx0 = bx;
				if (bx > bx1) bx1 = bx;
				if (by < by0) by0 = by;
				if (by > by1) by1 = by;
				if (bt < bt0) bt0 = bt;
				if (bt > bt1) bt1 = bt;
			}
			const wide = Math.max(ax1 - ax0, bx1 - bx0);
			const tall = Math.max(ay1 - ay0, by1 - by0);
			// Tone only counts where both pictures have some to tell apart.
			const tonal = Math.min(at1 - at0, bt1 - bt0) * reach;
			if (wide <= 0 && tall <= 0 && tonal <= 0) continue;

			const middle = (low + high) >> 1;
			if (tonal > wide && tonal > tall) {
				select(fromOrder, from.tone, low, high, middle);
				select(toOrder, to.tone, low, high, middle);
			} else if (wide >= tall) {
				select(fromOrder, from.x, low, high, middle);
				select(toOrder, to.x, low, high, middle);
			} else {
				select(fromOrder, from.y, low, high, middle);
				select(toOrder, to.y, low, high, middle);
			}
			waiting.push(middle, high, low, middle);

			// Look at the clock after every large group, and every so often among small ones.
			since += size + 64;
			if (since > 20000) {
				since = 0;
				if (performance.now() > until) return false;
			}
		}
		return true;
	}

	// The target picture with its dots renumbered, so that each has the number
	// of the dot it is paired with.
	result(): Shape {
		const { count, fromOrder, toOrder, target } = this;
		const positions = new Int16Array(count * 2);
		const colours = new Uint8Array(count * 4);
		const flows = new Int8Array(count * 2);
		for (let p = 0; p < count; p++) {
			const i = fromOrder[p];
			const j = toOrder[p];
			positions[i * 2] = target.positions[j * 2];
			positions[i * 2 + 1] = target.positions[j * 2 + 1];
			colours[i * 4] = target.colours[j * 4];
			colours[i * 4 + 1] = target.colours[j * 4 + 1];
			colours[i * 4 + 2] = target.colours[j * 4 + 2];
			colours[i * 4 + 3] = 255;
			flows[i * 2] = target.flows[j * 2];
			flows[i * 2 + 1] = target.flows[j * 2 + 1];
		}
		return { count, positions, colours, flows, gap: target.gap };
	}
}
