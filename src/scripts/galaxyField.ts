// src/scripts/galaxyField.ts
//
// Ambient background: a spiral galaxy of stars on precessing elliptical orbits,
// rotating slowly and forever without winding up.
//
// initGalaxyField(canvas, options) starts the animation and returns a
// destroy() function that removes its listeners and stops the loop. It is safe
// to call destroy() and re-init (for Astro View Transitions, see the component).
//
// The model is the Lin-Shu density-wave picture, rendered the way Ingo Berg
// popularised it: every star travels a fixed ellipse, and each ellipse is
// tilted a little more than the one inside it (the tilt grows with radius).
// Two things fall out of that for free:
//   - The bright lanes are not painted in. Sampling each orbit uniformly in
//     phase crowds stars at the tips of the major axis (an ellipse is slowest
//     there), and the growing tilt sweeps those crowded tips into two trailing
//     arms. The arms are a density pattern, exactly as in a real galaxy.
//   - Every orbit shares one angular velocity, so the whole figure turns as a
//     rigid pattern and the arms never wind shut. Real discs rotate
//     differentially and would smear an arm into a ring within a few turns;
//     a single pattern speed is the deliberate cheat that buys an endless loop.
//
// Because each position is a closed form of elapsed time, there is no
// integrator to go unstable and nothing to drift. The Chladni field needed a
// fixed-timestep accumulator to stay sane under frame drops; this does not, so
// we just advance a clock by real elapsed time and evaluate.
//
// Production niceties baked in:
//   - respects prefers-reduced-motion (renders one frame, no loop)
//   - pauses while the browser tab is hidden
//   - caps device pixel ratio
//   - scales the star count by viewport area, so density and cost stay
//     sensible from a phone up to a 4K desktop (toggle with scaleByViewport)

export interface GalaxyFieldOptions {
  /** Star target at 1080p. Scaled by viewport area unless scaleByViewport is false. */
  count?: number;
  /** Pattern rotation speed, radians per second. The whole disc turns at this rate. */
  spin?: number;
  /** Total precession across the disc, in half-turns. Higher winds the two arms tighter. */
  windings?: number;
  /** Peak orbital eccentricity at the disc edge, 0 (circles, no arms) to ~0.9. */
  eccentricity?: number;
  /** Fraction of stars packed into the bright central bulge, 0 to ~0.3. */
  coreFraction?: number;
  /** Viewing tilt of the disc in degrees. 0 is face-on, 90 is edge-on. */
  inclination?: number;
  /** Frame clear alpha: 1 = crisp stars, lower = orbital streaks. */
  trail?: number;
  /** Background colour. Match your page background to avoid a flash before paint. */
  paper?: string;
  /** Colour of faint outer-disc stars, as [r, g, b]. */
  ink?: [number, number, number];
  /** Colour of the bright bulge, as [r, g, b]. */
  accent?: [number, number, number];
  /** Side length of an average drawn star, in CSS pixels. */
  dotSize?: number;
  /** Upper bound on devicePixelRatio. */
  maxDPR?: number;
  /** Reduce the star count on smaller viewports. Default true. */
  scaleByViewport?: boolean;
}

interface Star {
  // Orbit, in normalised units (0..1 of the disc radius). Multiplied by the
  // pixel radius R at draw time so a resize is a pure rescale, no re-seed.
  aF: number; // semi-major axis factor
  bF: number; // semi-minor axis factor
  th0: number; // orbital phase at t = 0
  cosB: number; // cos / sin of this ellipse's tilt, precomputed once
  sinB: number; // (tilt depends only on radius, so it survives a resize)
  lum: number; // base luminosity: 1 at the core, fading outward
  twAmp: number; // twinkle depth
  twPhase: number; // twinkle phase offset
}

export function initGalaxyField(
  canvas: HTMLCanvasElement,
  options: GalaxyFieldOptions = {},
): () => void {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return () => {};
  const ctx: CanvasRenderingContext2D = context;

  const opt = {
    count: 16000,
    spin: 0.07,
    windings: 2.4,
    eccentricity: 0.6,
    coreFraction: 0.12,
    inclination: 62,
    trail: 1.0,
    paper: "#f4f1ea",
    ink: [26, 24, 21] as [number, number, number],
    accent: [200, 116, 31] as [number, number, number],
    dotSize: 1.4,
    maxDPR: 2,
    scaleByViewport: true,
    ...options,
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Squash applied to the vertical axis to view the disc at an angle rather
  // than flat-on. Orthographic, so it is one multiply with no perspective maths.
  const inclY = Math.cos((opt.inclination * Math.PI) / 180);

  // Constants of the look. Tilt grows linearly with radius; eccentricity ramps
  // from near-circular at the centre to opt.eccentricity at the rim, which is
  // what sharpens the crowding at the major-axis tips into clean arms.
  const TWIST = opt.windings * Math.PI; // total tilt swept across the disc
  const ECC_MIN = 0.0;
  const TWINKLE_SPEED = 1.6; // radians per second, shared
  const TWINKLE_MAX = 0.22; // per-star depth ceiling

  // Pre-quantised colour palette. Building a fresh rgba(...) string per star per
  // frame (up to ~1M allocations/sec at this count) would dominate GC and leave
  // no frame budget. Instead bucket each star's luminosity into a fixed set of
  // precomputed strings and set fillStyle once per bucket per frame. A single
  // luminosity scalar drives both the ink-to-accent tint and the alpha, so the
  // bulge reads bright and warm while the outer disc fades into the paper.
  const PALETTE_SIZE = 24;
  const palette: string[] = new Array(PALETTE_SIZE);
  {
    const ir = opt.ink[0];
    const ig = opt.ink[1];
    const ib = opt.ink[2];
    const ar = opt.accent[0];
    const ag = opt.accent[1];
    const ab = opt.accent[2];
    for (let b = 0; b < PALETTE_SIZE; b++) {
      const k = b / (PALETTE_SIZE - 1);
      const r = Math.round(ir + (ar - ir) * k);
      const g = Math.round(ig + (ag - ig) * k);
      const bl = Math.round(ib + (ab - ib) * k);
      const alpha = 0.12 + k * 0.42;
      palette[b] = "rgba(" + r + "," + g + "," + bl + "," + alpha + ")";
    }
  }

  let W = 0;
  let H = 0;
  let DPR = 1;
  let cx = 0; // disc centre and pixel radius, set in resize()
  let cy = 0;
  let R = 1;

  let stars: Star[] = [];
  // Per-frame scratch, reused across frames (allocated in seed()). Keeping the
  // hot draw arrays typed and contiguous makes the bucket scan cache-friendly.
  let px: Float32Array = new Float32Array(0);
  let py: Float32Array = new Float32Array(0);
  let bucket: Uint8Array = new Uint8Array(0);

  let raf = 0;
  let running = false;
  let lastTime = -1;
  let simTime = 0; // seconds of accumulated animation time

  function resize(): void {
    DPR = Math.min(window.devicePixelRatio || 1, opt.maxDPR);
    // Measure the canvas as the browser actually lays it out (full-bleed via
    // CSS, including the area behind the iOS status and URL bars) rather than
    // window.innerHeight, which stops short at those bars and leaves a gap.
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    cx = W / 2;
    cy = H / 2;
    // Size to the shorter edge so the disc keeps its shape on any aspect ratio;
    // it simply bleeds off the long edge on a wide viewport.
    R = 0.6 * Math.min(W, H);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = opt.paper;
    ctx.fillRect(0, 0, W, H);
  }

  function targetCount(): number {
    if (!opt.scaleByViewport) return opt.count;
    const scale = Math.max(0.5, Math.min(1, (W * H) / (1920 * 1080)));
    return Math.round(opt.count * scale);
  }

  function seed(): void {
    const count = targetCount();
    stars = new Array(count);
    px = new Float32Array(count);
    py = new Float32Array(count);
    bucket = new Uint8Array(count);

    const coreCount = Math.floor(count * opt.coreFraction);

    for (let i = 0; i < count; i++) {
      // Radius, normalised to 0..1. The bulge stars sit in a tight inner cluster;
      // the rest follow a centrally concentrated disc (pow > 1 pulls inward).
      let r: number;
      if (i < coreCount) {
        r = Math.random() * 0.06;
      } else {
        r = Math.pow(Math.random(), 1.8);
      }

      const ecc = ECC_MIN + (opt.eccentricity - ECC_MIN) * r;
      const beta = TWIST * r; // this ellipse's tilt

      const lumCore = 0.12 + 0.88 * Math.pow(1 - r, 1.3);
      const lum = Math.min(1, lumCore * (0.85 + 0.3 * Math.random()));

      stars[i] = {
        aF: r,
        bF: r * (1 - ecc),
        th0: Math.random() * Math.PI * 2,
        cosB: Math.cos(beta),
        sinB: Math.sin(beta),
        lum,
        twAmp: Math.random() * TWINKLE_MAX,
        twPhase: Math.random() * Math.PI * 2,
      };
    }
  }

  function draw(): void {
    ctx.globalAlpha = opt.trail;
    ctx.fillStyle = opt.paper;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    const n = stars.length;
    const maxB = PALETTE_SIZE - 1;
    const phase = opt.spin * simTime; // shared orbital advance this frame
    const tw = TWINKLE_SPEED * simTime;

    // Pass 1: evaluate every star's position and colour bucket for this frame.
    // theta advances by the same phase for all stars (rigid pattern rotation);
    // the per-star tilt (cosB/sinB) is what turns equal phase into a spiral.
    for (let i = 0; i < n; i++) {
      const s = stars[i];
      const th = s.th0 + phase;
      const ct = Math.cos(th);
      const st = Math.sin(th);

      // Point on the untilted ellipse, then rotate by the ellipse's tilt.
      const ex = s.aF * ct;
      const ey = s.bF * st;
      const rx = ex * s.cosB - ey * s.sinB;
      const ry = ex * s.sinB + ey * s.cosB;

      px[i] = cx + rx * R;
      py[i] = cy + ry * R * inclY;

      let l = s.lum * (1 + s.twAmp * Math.sin(s.twPhase + tw));
      if (l < 0) l = 0;
      else if (l > 1) l = 1;
      let b = (l * maxB + 0.5) | 0;
      if (b < 0) b = 0;
      else if (b > maxB) b = maxB;
      bucket[i] = b;
    }

    // Pass 2: one fillStyle assignment per bucket, then draw all of its stars.
    // Brighter buckets draw a touch larger, so the bulge glows without a second
    // pass or a blur. Reading the typed bucket array is far cheaper than a
    // string per star.
    const base = opt.dotSize;
    for (let b = 0; b < PALETTE_SIZE; b++) {
      ctx.fillStyle = palette[b];
      const size = base * (0.85 + 0.5 * (b / maxB));
      const half = size * 0.5;
      for (let i = 0; i < n; i++) {
        if (bucket[i] !== b) continue;
        ctx.fillRect(px[i] - half, py[i] - half, size, size);
      }
    }
  }

  function frame(now: number): void {
    if (!running) return;

    // First frame (or first after a restart): calibrate, advance nothing.
    if (lastTime < 0) lastTime = now;
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    // Clamp a pathological gap (the tab was throttled or backgrounded) so the
    // disc resumes smoothly instead of jumping a large rotation.
    if (dt > 0.1) dt = 0.1;

    simTime += dt;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function startLoop(): void {
    cancelAnimationFrame(raf);
    running = true;
    lastTime = -1;
    raf = requestAnimationFrame(frame);
  }

  function stopLoop(): void {
    running = false;
    cancelAnimationFrame(raf);
  }

  function renderStatic(): void {
    // Closed-form positions, so one evaluation at a settled angle is all a
    // reduced-motion render needs. No loop, no warm-up.
    const savedTrail = opt.trail;
    opt.trail = 1;
    simTime = 0;
    draw();
    opt.trail = savedTrail;
  }

  // iOS fires resize repeatedly through the toolbar collapse, so coalesce the
  // bursts into one resize per frame.
  let resizeScheduled = false;
  function onResize(): void {
    if (resizeScheduled) return;
    resizeScheduled = true;
    requestAnimationFrame(() => {
      resizeScheduled = false;
      resize();
      if (reduceMotion) renderStatic();
    });
  }

  function onVisibility(): void {
    if (document.hidden) stopLoop();
    else if (!reduceMotion) startLoop();
  }

  // --- Init -----------------------------------------------------------------
  resize();
  seed();
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  if (reduceMotion) renderStatic();
  else startLoop();

  // --- Teardown -------------------------------------------------------------
  return () => {
    stopLoop();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
