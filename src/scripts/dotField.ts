// src/scripts/dotField.ts
//
// A field of coloured dots that can take the shape of a picture. A shape
// (dotShape.ts) is a place, a colour and a direction of drift for every dot;
// the field draws one shape, or the dots on their way from one to another. At
// rest each dot slides a short way along its direction, fades, and starts
// again, so a painting made of them appears to move along its own brushwork.
// On the way to another shape every dot travels smoothly from its place in the
// one to its place in the other, changing colour as it goes; which place that
// is, is decided by dotMatch.ts, so that the dark dots of one picture make the
// dark parts of the next. They leave a few at a time, so the stage stays
// covered throughout.
// British English throughout. No em-dashes.

import type { Shape } from './dotShape';

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec4 aColour;
layout(location = 2) in vec2 aFlow;
layout(location = 3) in vec2 aPosB;
layout(location = 4) in vec4 aColourB;
layout(location = 5) in vec2 aFlowB;
uniform float uAspect;  // the stage's width over its height
uniform float uPixels;  // device pixels per unit; the stage is 2 units high
uniform vec2 uGap;      // the gap between dots in each shape, in units
uniform float uMorph;   // 0 the first shape, 1 the second
uniform float uTime;
uniform float uDrift;
out vec3 vColour;
out float vAlpha;

float hash(float n) {
	return fract(sin(n * 12.9898) * 43758.5453);
}

void main() {
	float id = float(gl_VertexID);
	float seed = hash(id);
	float seed2 = hash(id + 3.7);
	vec2 stage = vec2(uAspect, 1.0);
	vec2 from = aPos * stage;
	vec2 to = aPosB * stage;

	// The dots do not all set off at once. Each leaves at a moment of its own
	// (a little sooner or later according to where it is, so the change passes
	// through the picture as a slow wave) and takes about a third of the change
	// to get there. At any instant most are at rest in one picture or the
	// other, so the screen stays covered while the rest cross it.
	float wave = 0.5 + 0.5 * sin(from.x * 1.7 + 0.6) * cos(from.y * 2.3 - 0.4);
	float m = clamp((uMorph - seed * 0.5 - wave * 0.12) / 0.38, 0.0, 1.0);
	// Each starts gently and settles gently.
	m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
	float flight = sin(m * 3.14159);
	vec2 pos = mix(from, to, m);
	float gap = mix(uGap.x, uGap.y, m);
	// And trembles a little while it is on the move, as sand does on a plate.
	pos += vec2(sin(uTime * 13.0 + seed * 90.0), cos(uTime * 11.0 + seed2 * 90.0)) * gap * 0.9 * flight;

	// At rest each dot slides along its direction, fading at the end of its
	// run and returning at the start.
	vec2 flow = mix(aFlow, aFlowB, m);
	float settled = (1.0 - smoothstep(0.0, 0.12, m) * (1.0 - smoothstep(0.88, 1.0, m))) * uDrift;
	float phase = fract(uTime * 0.5 * (0.7 + 0.6 * seed2) + seed);
	pos += flow * (phase - 0.5) * gap * 7.0 * settled;
	float fade = smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(0.8, 1.0, phase));
	vAlpha = mix(1.0, mix(0.4, 1.0, fade), step(0.02, length(flow)) * settled);

	vColour = mix(aColour.rgb, aColourB.rgb, m);
	// Wide enough to overlap its neighbours, so the page does not show through.
	gl_PointSize = max(1.5, gap * uPixels * 1.85 * (0.8 + 0.4 * seed2));
	gl_Position = vec4(pos / stage, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColour;
in float vAlpha;
out vec4 colour;
void main() {
	// A round dot with a soft edge.
	float away = length(gl_PointCoord - 0.5) * 2.0;
	float alpha = (1.0 - smoothstep(0.7, 1.0, away)) * vAlpha;
	colour = vec4(vColour * alpha, alpha);
}`;

export class DotField {
	readonly canvas: HTMLCanvasElement;
	private gl: WebGL2RenderingContext;
	private program: WebGLProgram;
	private uniforms = new Map<string, WebGLUniformLocation | null>();
	private buffers = new Map<Shape, [WebGLBuffer, WebGLBuffer, WebGLBuffer]>();
	private vao: WebGLVertexArrayObject | null = null;
	private pair: [Shape, Shape] | null = null;

	// Two ways to ask less of a graphics card that cannot keep up, neither of
	// which needs the dots laying out again. sharpness: the share of the
	// screen's own pixels that is drawn (the browser stretches the rest).
	// share: the share of the dots that is drawn, each one larger to make up.
	// The dots are in no particular order, so any share of them is an even
	// scatter.
	sharpness = 1;
	share = 1;

	// Returns null where the browser has no WebGL 2.
	static create(canvas: HTMLCanvasElement): DotField | null {
		const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
		return gl ? new DotField(canvas, gl) : null;
	}

	private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
		this.canvas = canvas;
		this.gl = gl;
		const program = gl.createProgram()!;
		for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
			const shader = gl.createShader(kind)!;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader failed');
			gl.attachShader(program, shader);
		}
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'program failed');
		this.program = program;
	}

	// Lets go of what it holds for one shape that will not be drawn again.
	release(shape: Shape): void {
		this.buffers.get(shape)?.forEach((buffer) => this.gl.deleteBuffer(buffer));
		this.buffers.delete(shape);
	}

	// Forgets the shapes it has been given, for when they are made again.
	clear(): void {
		this.buffers.forEach((made) => made.forEach((buffer) => this.gl.deleteBuffer(buffer)));
		this.buffers.clear();
		this.pair = null;
	}

	private buffersFor(shape: Shape): [WebGLBuffer, WebGLBuffer, WebGLBuffer] {
		const { gl } = this;
		let made = this.buffers.get(shape);
		if (!made) {
			made = [gl.createBuffer()!, gl.createBuffer()!, gl.createBuffer()!];
			[shape.positions, shape.colours, shape.flows].forEach((data, index) => {
				gl.bindBuffer(gl.ARRAY_BUFFER, made![index]);
				gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
			});
			this.buffers.set(shape, made);
		}
		return made;
	}

	// The shape to draw, and (optionally) the one its dots can go to.
	setPair(from: Shape, to: Shape | null = null): void {
		const { gl } = this;
		this.pair = [from, to ?? from];
		this.vao = gl.createVertexArray();
		gl.bindVertexArray(this.vao);
		this.pair.forEach((shape, side) => {
			const [positions, colours, flows] = this.buffersFor(shape);
			const at = side * 3;
			gl.bindBuffer(gl.ARRAY_BUFFER, positions);
			gl.enableVertexAttribArray(at);
			gl.vertexAttribPointer(at, 2, gl.SHORT, true, 0, 0);
			gl.bindBuffer(gl.ARRAY_BUFFER, colours);
			gl.enableVertexAttribArray(at + 1);
			gl.vertexAttribPointer(at + 1, 4, gl.UNSIGNED_BYTE, true, 0, 0);
			gl.bindBuffer(gl.ARRAY_BUFFER, flows);
			gl.enableVertexAttribArray(at + 2);
			gl.vertexAttribPointer(at + 2, 2, gl.BYTE, true, 0, 0);
		});
		gl.bindVertexArray(null);
	}

	// morph: 0 the first shape of the pair, 1 the second. drift: 0 to hold the
	// dots still.
	draw(state: { morph: number; time: number; drift: number }): void {
		const { gl, canvas, program } = this;
		if (!this.pair || !this.vao) return;
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.sharpness;
		const w = Math.max(1, Math.round(rect.width * dpr));
		const h = Math.max(1, Math.round(rect.height * dpr));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		const at = (name: string) => {
			if (!this.uniforms.has(name)) this.uniforms.set(name, gl.getUniformLocation(program, name));
			return this.uniforms.get(name)!;
		};
		gl.viewport(0, 0, w, h);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.disable(gl.DEPTH_TEST);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.useProgram(program);
		gl.uniform1f(at('uAspect'), w / h);
		gl.uniform1f(at('uPixels'), h / 2);
		// Fewer dots are each wider, so they still cover the stage between them.
		const wider = 1 / Math.sqrt(this.share);
		gl.uniform2f(at('uGap'), this.pair[0].gap * wider, this.pair[1].gap * wider);
		gl.uniform1f(at('uMorph'), state.morph);
		gl.uniform1f(at('uTime'), state.time);
		gl.uniform1f(at('uDrift'), state.drift);
		gl.bindVertexArray(this.vao);
		gl.drawArrays(gl.POINTS, 0, Math.round(Math.min(this.pair[0].count, this.pair[1].count) * this.share));
		gl.bindVertexArray(null);
	}
}
