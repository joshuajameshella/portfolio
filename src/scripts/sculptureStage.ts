// src/scripts/sculptureStage.ts
//
// The projects page's stage: famous statues, each still coming out of a
// solid, squared block of white Carrara marble, stood in a row on a studio
// floor (see src/components/SculptureCarousel.astro, which drives it, and
// src/data/sculptures.ts for the statues).
//
// Each block is cut down as far as the carving has gone: above the stone the
// figure is freed and polished, with a band of claw marks where the carver is
// working down; below, it is still inside the block. How far is the project's
// progress, so the blocks stand at different heights, as work goes at
// different paces.
//
// The marble is made in the shader rather than from a photograph: grey veins
// run through the whole volume of the stone, so they carry on unbroken from
// the block into the carving, as they would in one piece. The carved form is
// polished; the block keeps the marks of the point and the claw. A little
// light is scattered inside the stone to lift its shadows.
//
// One statue is in view at a time, framed to fill most of the stage's height;
// `show` moves the camera along the row to another, drawing in or back to suit
// its height. `setFocus` sets where across the stage the statue stands, so
// words can sit beside it. The one in view turns slowly back and forth on its
// stand so the light moves over the carving (not under
// prefers-reduced-motion).
// British English throughout. No em-dashes.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export interface StagePiece {
	model: string; // URL of the statue's GLB
	height: number; // of the finished figure, in metres
	progress: number; // 0 to 1: how much of the figure is carved free
}

const SPACING = 3.6; // metres between statues along the row, so only one is in view at rest
const MOVE = 1.1; // seconds to travel from one statue to the next
const SWAY = 0.22; // radians the statue in view turns either way
const DIRECTION = new THREE.Vector3(-0.2, 0.24, 1).normalize(); // camera, from the statue

// ---------------------------------------------------------------------------
// Noise, for shaping the rough stone. A small seeded value noise.
// ---------------------------------------------------------------------------
function hash(x: number, y: number, z: number) {
	let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, y: number, z: number) {
	const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
	const s = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
	const u = s(x - xi), v = s(y - yi), w = s(z - zi);
	const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
	const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
	return lerp(
		lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
		lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
		w
	);
}

function fbm(x: number, y: number, z: number, octaves = 4) {
	let sum = 0, amp = 0.5, f = 1;
	for (let i = 0; i < octaves; i++) {
		sum += amp * noise(x * f, y * f, z * f);
		f *= 2.07;
		amp *= 0.5;
	}
	return sum;
}

// ---------------------------------------------------------------------------
// Marble. A physical material whose colour, roughness and surface are worked
// out per pixel from the position in the stone, so the veins run through the
// volume and line up across every part of a piece.
// ---------------------------------------------------------------------------
const MARBLE_GLSL = /* glsl */ `
	uniform float uCut;
	uniform float uBlock;
	uniform vec3 uOffset;
	varying vec3 vStone;

	float mHash(vec3 p) {
		p = fract(p * 0.3183099 + 0.1);
		p *= 17.0;
		return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
	}
	float mNoise(vec3 x) {
		vec3 i = floor(x);
		vec3 f = fract(x);
		f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
		return mix(
			mix(mix(mHash(i), mHash(i + vec3(1, 0, 0)), f.x),
			    mix(mHash(i + vec3(0, 1, 0)), mHash(i + vec3(1, 1, 0)), f.x), f.y),
			mix(mix(mHash(i + vec3(0, 0, 1)), mHash(i + vec3(1, 0, 1)), f.x),
			    mix(mHash(i + vec3(0, 1, 1)), mHash(i + vec3(1, 1, 1)), f.x), f.y),
			f.z);
	}
	float mFbm(vec3 p) {
		float a = 0.5, s = 0.0;
		for (int i = 0; i < 5; i++) {
			s += a * mNoise(p);
			p = p * 2.03 + vec3(1.7, 9.2, 3.1);
			a *= 0.5;
		}
		return s;
	}
	vec3 mPerturb(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
		vec3 sx = normalize(dFdx(surfPos));
		vec3 sy = normalize(dFdy(surfPos));
		vec3 r1 = cross(sy, surfNorm);
		vec3 r2 = cross(surfNorm, sx);
		float det = dot(sx, r1) * faceDir;
		vec3 grad = sign(det) * (dHdxy.x * r1 + dHdxy.y * r2);
		return normalize(abs(det) * surfNorm - grad);
	}
`;

function marble({ block, cut = 0, offset }: { block: boolean; cut?: number; offset: THREE.Vector3 }) {
	const material = new THREE.MeshPhysicalMaterial({
		color: 0xffffff,
		roughness: 0.22,
		clearcoat: 0.2,
		clearcoatRoughness: 0.26,
		specularIntensity: 0.45,
		sheen: 0.35,
		sheenRoughness: 0.6,
		sheenColor: new THREE.Color(0xfff8ee),
	});
	material.onBeforeCompile = (shader) => {
		shader.uniforms.uCut = { value: cut };
		shader.uniforms.uBlock = { value: block ? 1 : 0 };
		// The piece's own coordinates, not the world's, so the veins stay put
		// in the stone as it turns.
		shader.uniforms.uOffset = { value: offset };
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nuniform vec3 uOffset;\nvarying vec3 vStone;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvStone = transformed + uOffset;');

		shader.fragmentShader = shader.fragmentShader
			.replace('#include <common>', '#include <common>\n' + MARBLE_GLSL)
			.replace(
				'#include <map_fragment>',
				/* glsl */ `
				#include <map_fragment>
				vec3 q = vStone * 3.2;

				// Where the polish of the carving gives way to the block:
				// a ragged line, with a band of claw marks just above it.
				float edge = uCut + (mFbm(vStone * 18.0) - 0.5) * 0.05;
				float polish = (1.0 - uBlock) * smoothstep(edge - 0.004, edge + 0.014, vStone.y);
				float band = (1.0 - uBlock) * smoothstep(edge - 0.008, edge, vStone.y)
					* (1.0 - smoothstep(edge + 0.014, edge + 0.05, vStone.y));

				// Veins. Carrara is a grey-white ground with soft, smoky
				// grey drifts running roughly one way through the block,
				// and finer, sharper veins that come and go.
				float turb = mFbm(q * 1.1);
				float turb2 = mFbm(q * 3.3 + 7.0);
				float drift = sin(dot(q, vec3(0.9, 1.6, -0.4)) * 2.0 + turb * 7.5 + turb2 * 1.4);
				float soft = pow(1.0 - abs(drift), 5.0);
				float fine = sin(dot(q, vec3(1.4, 0.7, 0.9)) * 3.4 + mFbm(q * 1.6 + 3.0) * 9.0 + turb2 * 2.0);
				float hairLine = 1.0 - abs(fine);
				float hair = (pow(hairLine, 14.0) * 0.45 + pow(hairLine, 50.0) * 0.4) * smoothstep(0.38, 0.62, mFbm(q * 0.8 + 19.0));
				float fine2 = sin(dot(q, vec3(-0.6, 1.3, 0.5)) * 6.1 + mFbm(q * 2.4 + 31.0) * 11.0);
				float threadLine = 1.0 - abs(fine2);
				float thread = (pow(threadLine, 24.0) * 0.5 + pow(threadLine, 80.0) * 0.4) * smoothstep(0.45, 0.7, mFbm(q * 1.3 + 5.0));
				float cloud = mFbm(q * 2.2 + 40.0);
				// How much stone one pixel covers, so detail finer than a pixel fades
				// out instead of shimmering when the piece is seen small.
				float px = length(fwidth(vStone));
				float fineFade = 1.0 - smoothstep(0.0012, 0.0035, px);
				float midFade = 1.0 - smoothstep(0.004, 0.011, px);
				float grain = mix(0.5, mNoise(vStone * 900.0), 1.0 - smoothstep(0.0003, 0.0011, px));

				vec3 ground = vec3(0.925, 0.92, 0.9) * (0.95 + 0.08 * cloud) * (0.985 + 0.03 * grain);
				vec3 vein = vec3(0.64, 0.66, 0.685);
				vec3 stone = mix(ground, vein, soft * 0.42);
				stone = mix(stone, vein * 0.82, hair * 0.4);
				stone = mix(stone, vein * 0.9, thread * 0.3);

				// Worked stone is bruised white by the chisel and dusty,
				// and the veins show less through it.
				float rough = 1.0 - polish;
				float pitsK = mFbm(vStone * 170.0);
				// Point-chisel facets: ridged noise, turned off the axes so no grid shows.
				float ridges = 1.0 - abs(mFbm(mat3(0.8, 0.36, -0.48, -0.6, 0.48, -0.64, 0.0, 0.8, 0.6) * vStone * 40.0) * 2.0 - 1.0);
				float clawK = dot(vStone, normalize(vec3(0.85, 0.5, 0.2))) * 950.0 + mNoise(vStone * 60.0) * 3.0;
				float claw = (0.5 + 0.5 * sin(clawK)) * (1.0 - smoothstep(0.4, 1.2, fwidth(clawK)));
				stone = mix(stone, vec3(0.95, 0.947, 0.935), rough * 0.32);
				stone *= 1.0 - rough * 0.09 * smoothstep(0.5, 0.78, pitsK);
				diffuseColor.rgb = pow(stone, vec3(2.2));

				float relief = rough * (0.55 * ridges * midFade + 0.45 * pitsK * fineFade) + band * claw * 0.7 * midFade;
				// The carved figure is honed, not glassed: a fine grain in its
				// surface. (Zero on the block, whose polish is always nil.)
				relief += polish * 0.22 * pitsK * fineFade;
				`
			)
			.replace(
				'#include <roughnessmap_fragment>',
				'#include <roughnessmap_fragment>\nroughnessFactor = mix(0.88, 0.5, polish);'
			)
			.replace(
				'#include <normal_fragment_maps>',
				/* glsl */ `
				#include <normal_fragment_maps>
				normal = mPerturb(-vViewPosition, normal, vec2(dFdx(relief), dFdy(relief)) * (1.6 + 0.8 * band), faceDirection);
				`
			)
			.replace(
				'#include <lights_physical_fragment>',
				'#include <lights_physical_fragment>\nmaterial.clearcoat *= polish * 0.2;\nmaterial.sheenColor *= polish;\nmaterial.specularColor *= mix(1.0, 0.6, polish);'
			)
			.replace(
				'#include <emissivemap_fragment>',
				// A little light scattered inside the stone lifts its
				// shadows, which is much of what makes marble look like
				// marble and not plaster.
				'#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.046, 0.04);'
			);
	};
	return material;
}

// ---------------------------------------------------------------------------
// Rough stone: a box with enough subdivisions to be knocked about. Each vertex
// is moved by a function of where it started, so the faces stay joined along
// their edges.
// ---------------------------------------------------------------------------
type Shape = (v: THREE.Vector3, hx: number, hy: number, hz: number) => void;

function roughBox(width: number, height: number, depth: number, shape: Shape) {
	const geometry = new THREE.BoxGeometry(width, height, depth, 72, 56, 28);
	const position = geometry.attributes.position;
	const v = new THREE.Vector3();
	for (let i = 0; i < position.count; i++) {
		v.fromBufferAttribute(position, i);
		shape(v, width / 2, height / 2, depth / 2);
		position.setXYZ(i, v.x, v.y, v.z);
	}
	geometry.computeVertexNormals();
	return geometry;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-5;

// The scans arrive compressed and quantised, with their scale on the node.
// Read them out to plain floats in metres, standing y up and facing out.
function figureGeometry(scene: THREE.Object3D, height: number) {
	scene.updateMatrixWorld(true);
	let source: THREE.Mesh | undefined;
	scene.traverse((node) => {
		if (!source && (node as THREE.Mesh).isMesh) source = node as THREE.Mesh;
	});
	if (!source) throw new Error('No mesh in the model');
	const position = source.geometry.getAttribute('position');
	const points = new Float32Array(position.count * 3);
	for (let i = 0; i < position.count; i++) {
		points[i * 3] = position.getX(i);
		points[i * 3 + 1] = position.getY(i);
		points[i * 3 + 2] = position.getZ(i);
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
	geometry.setIndex(source.geometry.getIndex());
	geometry.applyMatrix4(source.matrixWorld);
	geometry.rotateX(-Math.PI / 2); // the scans stand with z up

	geometry.computeBoundingBox();
	const size = geometry.boundingBox!.getSize(new THREE.Vector3());
	geometry.scale(height / size.y, height / size.y, height / size.y);
	geometry.computeBoundingBox();
	const box = geometry.boundingBox!;
	geometry.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
	geometry.computeVertexNormals();
	return { geometry, width: box.max.x - box.min.x, depth: box.max.z - box.min.z };
}

// The dark pool where a block meets the floor, which the lamp's shadow alone
// does not give.
function poolTexture() {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 256;
	const context = canvas.getContext('2d')!;
	const fade = context.createRadialGradient(128, 128, 0, 128, 128, 128);
	fade.addColorStop(0, 'rgba(40, 32, 24, 0.55)');
	fade.addColorStop(0.55, 'rgba(40, 32, 24, 0.22)');
	fade.addColorStop(1, 'rgba(40, 32, 24, 0)');
	context.fillStyle = fade;
	context.fillRect(0, 0, 256, 256);
	return new THREE.CanvasTexture(canvas);
}

export class SculptureStage {
	readonly ready: Promise<void>; // the first statue is standing

	private renderer: THREE.WebGLRenderer;
	private scene = new THREE.Scene();
	private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 60);
	private key = new THREE.DirectionalLight(0xfff1e0, 3.4);
	private stands: THREE.Group[] = [];
	private boxes: THREE.Box3[]; // each piece, as far as it reaches while it turns
	private fits: number[] = []; // how far back the camera stands to fit each
	private marks: THREE.Vector3[] = []; // where each figure comes out of its stone
	private focus = 0.5; // across the stage, where the statue in view stands
	// The part of the stage a statue may fill, in device coordinates (-1 to
	// 1): clear of the navbar above and the words to the right.
	private area = { left: -0.94, right: 0.94, top: 0.94, bottom: -0.94 };
	private raycaster = new THREE.Raycaster();
	private still: boolean;
	private at = 0;
	private from = 0; // where along the row the camera was when it set off
	private setOff = -Infinity;
	private clock = new THREE.Clock();

	constructor(
		private container: HTMLElement,
		pieces: StagePiece[],
		start = 0
	) {
		this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		// Until a statue arrives, a box of about its size stands in for it.
		this.boxes = pieces.map((p) => new THREE.Box3(new THREE.Vector3(-0.35, 0, -0.35), new THREE.Vector3(0.35, p.height, 0.35)));
		this.at = this.from = start;

		this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
		this.renderer.toneMappingExposure = 0.9;
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		this.renderer.domElement.setAttribute('aria-hidden', 'true');
		container.appendChild(this.renderer.domElement);

		const pmrem = new THREE.PMREMGenerator(this.renderer);
		this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
		this.scene.environmentIntensity = 0.3;

		// A warm lamp high to the left, which travels with the camera, and a
		// cool rim from behind to the right.
		const key = this.key;
		key.castShadow = true;
		key.shadow.mapSize.set(2048, 2048);
		Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 10 });
		key.shadow.bias = -0.0004;
		key.shadow.normalBias = 0.012;
		key.shadow.radius = 4;
		this.scene.add(key, key.target);

		const rim = new THREE.DirectionalLight(0xe2ebff, 1.8);
		rim.position.set(1.2, 0.9, -1.4);
		this.scene.add(rim);

		const floor = new THREE.Mesh(
			new THREE.PlaneGeometry(SPACING * pieces.length + 20, 20),
			new THREE.ShadowMaterial({ opacity: 0.22 })
		);
		floor.rotation.x = -Math.PI / 2;
		floor.position.x = (SPACING * (pieces.length - 1)) / 2;
		floor.receiveShadow = true;
		this.scene.add(floor);

		const pool = poolTexture();
		const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

		// The statue in view is fetched first, then the rest in turn.
		const order = pieces.map((_, i) => (start + i) % pieces.length);
		const loads = new Map<number, Promise<void>>();
		let chain = Promise.resolve();
		for (const i of order) {
			const load = chain.then(() => loader.loadAsync(pieces[i].model)).then((gltf) => this.stand(i, pieces[i], gltf.scene, pool));
			loads.set(i, load);
			chain = load.catch(() => undefined);
		}
		this.ready = loads.get(start)!;

		new ResizeObserver(() => this.resize()).observe(container);
		this.resize();
		this.renderer.setAnimationLoop(() => this.frame());
	}

	// Where across the stage the statue in view stands (0 to 1), and how far
	// right and how high it may reach (as shares of the stage's width and
	// height), so it stays clear of the words and the navbar.
	setFocus(focus: number, right = 0.97, top = 0.03) {
		this.focus = focus;
		this.area.right = right * 2 - 1;
		this.area.top = 1 - top * 2;
		this.resize();
	}

	// Whether a point on the page (client pixels) is on the statue in view.
	hit(x: number, y: number) {
		const stand = this.stands[this.at];
		if (!stand) return false;
		const rect = this.renderer.domElement.getBoundingClientRect();
		const pointer = new THREE.Vector2(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
		this.raycaster.setFromCamera(pointer, this.camera);
		return this.raycaster.intersectObject(stand, true).some((hit) => (hit.object as THREE.Mesh).geometry.type !== 'PlaneGeometry');
	}

	// Where the statue in view comes out of its stone (the middle of the
	// front of its block's top, where the carver is at work), in pixels from
	// the stage's top left; null until that statue has arrived.
	anchor() {
		const stand = this.stands[this.at];
		const mark = this.marks[this.at];
		if (!stand || !mark) return null;
		const point = stand.localToWorld(mark.clone()).project(this.camera);
		return {
			x: ((point.x + 1) / 2) * this.container.clientWidth,
			y: ((1 - point.y) / 2) * this.container.clientHeight,
		};
	}

	// Move along the row to another statue.
	show(index: number) {
		this.from = this.position();
		this.at = index;
		this.setOff = this.clock.getElapsedTime();
	}

	// Build one statue and its block, at its place in the row.
	private stand(index: number, piece: StagePiece, model: THREE.Object3D, pool: THREE.Texture) {
		const { geometry, width: figureWidth, depth: figureDepth } = figureGeometry(model, piece.height);

		// The block: squared from the quarry around the whole figure, and cut
		// down so far as the carving has gone. Its top is where the work is,
		// broken by the point; its sides are only roughly dressed.
		const width = figureWidth * 1.06 + 0.06;
		const depth = figureDepth * 1.06 + 0.06;
		const blockHeight = Math.max(0.06, piece.height * (1 - piece.progress));
		const i = index;
		// Each block is its own stone, so each has its own run of veins.
		const veins = new THREE.Vector3(i * 3.7, 0, i * 1.9);

		const block = new THREE.Mesh(
			roughBox(width, blockHeight, depth, (v, hx, hy, hz) => {
				const n = fbm(v.x * 7 + 11 + i * 5, v.y * 7, v.z * 7) - 0.5;
				const chip = fbm(v.x * 32 + 5, v.y * 32 + i * 3, v.z * 32) - 0.5;
				if (near(v.y, hy)) v.y += n * 0.04 + chip * 0.012;
				else if (near(v.y, -hy)) v.y = -hy;
				if (near(v.z, hz)) v.z += n * 0.03 + chip * 0.01;
				if (near(v.z, -hz)) v.z -= n * 0.03 + chip * 0.01;
				if (near(v.x, hx)) v.x += n * 0.03 + chip * 0.01;
				if (near(v.x, -hx)) v.x -= n * 0.03 + chip * 0.01;
			}),
			marble({ block: true, offset: veins.clone().setY(blockHeight / 2) })
		);
		block.position.y = blockHeight / 2;

		// Above the block the figure is freed and polished; just above the
		// stone, a band of claw marks where the carver is working down.
		const figure = new THREE.Mesh(geometry, marble({ block: false, cut: blockHeight + 0.02, offset: veins }));

		const contact = new THREE.Mesh(
			new THREE.PlaneGeometry(1, 1),
			new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false })
		);
		contact.rotation.x = -Math.PI / 2;
		contact.position.y = 0.001;
		contact.scale.set(width * 1.5, depth * 1.6, 1);

		const stand = new THREE.Group();
		for (const mesh of [figure, block]) {
			mesh.castShadow = true;
			mesh.receiveShadow = true;
		}
		// Nothing carved yet: the figure is still wholly inside the stone, so
		// none of it may show through the broken top of the block.
		figure.visible = piece.progress > 0;
		stand.add(figure, block, contact);
		stand.position.x = index * SPACING;
		this.scene.add(stand);
		// The piece's reach: figure and block, widened by as far as its corners
		// swing as it turns on its stand.
		const reach = new THREE.Box3().setFromObject(figure).union(new THREE.Box3().setFromObject(block));
		const halfX = Math.max(-reach.min.x, reach.max.x);
		const halfZ = Math.max(-reach.min.z, reach.max.z);
		const swingX = halfX * Math.cos(SWAY) + halfZ * Math.sin(SWAY);
		const swingZ = halfZ * Math.cos(SWAY) + halfX * Math.sin(SWAY);
		this.marks[index] = new THREE.Vector3(0, blockHeight + 0.01, depth * 0.32);
		this.boxes[index] = new THREE.Box3(new THREE.Vector3(-swingX, 0, -swingZ), new THREE.Vector3(swingX, reach.max.y, swingZ));
		this.fits[index] = this.fit(index);
		this.stands[index] = stand;
	}

	// Where along the row the camera is now, in statues.
	private position() {
		const t = (this.clock.getElapsedTime() - this.setOff) / MOVE;
		if (this.still || t >= 1) return this.at;
		const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
		return this.from + (this.at - this.from) * ease;
	}

	private resize() {
		const w = this.container.clientWidth;
		const h = this.container.clientHeight;
		if (!w || !h) return;
		this.renderer.setSize(w, h);
		this.camera.aspect = w / h;
		// Shift the picture so the point the camera looks at falls at the
		// focus, not the middle.
		this.camera.setViewOffset(w, h, (0.5 - this.focus) * w, 0, w, h);
		this.camera.updateProjectionMatrix();
		this.fits = this.boxes.map((_, i) => this.fit(i));
	}

	// Where the camera looks for a piece: the middle of its height.
	private aim(index: number) {
		const box = this.boxes[index];
		return new THREE.Vector3(index * SPACING, (box.min.y + box.max.y) / 2, 0);
	}

	// How far back the camera must stand for a piece to fill as much of its
	// part of the stage as it can without leaving it: found by halving, with
	// every corner of the piece's reach checked against the edges.
	private fit(index: number) {
		const box = this.boxes[index];
		const aim = this.aim(index);
		const corners: THREE.Vector3[] = [];
		for (const x of [box.min.x, box.max.x])
			for (const y of [box.min.y, box.max.y])
				for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x + index * SPACING, y, z));
		const { left, right, top, bottom } = this.area;
		const point = new THREE.Vector3();
		let near = 0.8, far = 40;
		for (let step = 0; step < 30; step++) {
			const distance = (near + far) / 2;
			this.camera.position.copy(aim).addScaledVector(DIRECTION, distance);
			this.camera.lookAt(aim);
			this.camera.updateMatrixWorld();
			const inside = corners.every((corner) => {
				point.copy(corner).project(this.camera);
				return point.x >= left && point.x <= right && point.y >= bottom && point.y <= top;
			});
			if (inside) far = distance;
			else near = distance;
		}
		return far;
	}

	private frame() {
		const t = this.clock.getElapsedTime();
		const at = this.position();
		const along = at * SPACING;

		// Fill the stage with the statue in view, drawing in or back between
		// statues of different sizes.
		const low = Math.floor(at), high = Math.ceil(at);
		const share = at - low;
		const distance = this.fits[low] + (this.fits[high] - this.fits[low]) * share;
		const target = this.aim(low).lerp(this.aim(high), share);
		this.camera.position.copy(target).addScaledVector(DIRECTION, distance);
		this.camera.lookAt(target);

		this.key.position.set(along - 1.6, 2.4, 1.8);
		this.key.target.position.set(along, 0, 0);

		// The statue in view turns slowly back and forth; the others settle.
		this.stands.forEach((stand, i) => {
			if (!stand) return;
			const turn = i === this.at && !this.still ? Math.sin(t * 0.18) * SWAY : 0;
			stand.rotation.y += (turn - stand.rotation.y) * 0.05;
		});

		this.renderer.render(this.scene, this.camera);
	}
}
