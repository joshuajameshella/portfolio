// src/scripts/chladniField.ts
//
// Ambient background: boids flocking that condenses onto the nodal lines of a
// Chladni standing wave, then jumps to a fresh figure on a fixed cycle.
//
// initChladniField(canvas, options) starts the animation and returns a
// destroy() function that removes its listeners and stops the loop. It is safe
// to call destroy() and re-init (for Astro View Transitions, see the component).
//
// Production niceties baked in:
//   - respects prefers-reduced-motion (renders one settled frame, no loop)
//   - pauses while the browser tab is hidden
//   - caps device pixel ratio
//   - scales the particle count by viewport area, so density and cost stay
//     sensible from a phone up to a 4K desktop (toggle with scaleByViewport)

export interface ChladniFieldOptions {
  /** Particle target at 1080p. Scaled by viewport area unless scaleByViewport is false. */
  count?: number;
  /** Boids flocking weight (separation / alignment / cohesion), 0 to 1. */
  flock?: number;
  /** Strength of the pull onto the nodal lines, 0 to ~1.6. */
  pull?: number;
  /** Frame clear alpha: 1 = crisp dots, lower = motion trails. */
  trail?: number;
  /** Seconds between pattern changes. */
  cyclePeriod?: number;
  /** Seconds spent jumping to the next pattern (part of cyclePeriod). */
  transitionDur?: number;
  /** Background colour. Match your page background to avoid a flash before paint. */
  paper?: string;
  /** Colour of settled dots (sitting on the lines), as [r, g, b]. */
  ink?: [number, number, number];
  /** Colour of agitated dots (in the antinodes), as [r, g, b]. */
  accent?: [number, number, number];
  /** Side length of each drawn dot, in CSS pixels. */
  dotSize?: number;
  /** Upper bound on devicePixelRatio. */
  maxDPR?: number;
  /** Reduce the particle count on smaller viewports. Default true. */
  scaleByViewport?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  next: Particle | null;
}

export function initChladniField(
  canvas: HTMLCanvasElement,
  options: ChladniFieldOptions = {},
): () => void {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return () => {};
  const ctx: CanvasRenderingContext2D = context;

  const opt = {
    count: 12000,
    flock: 1.0,
    pull: 1.6,
    trail: 1.0,
    cyclePeriod: 5.0,
    transitionDur: 1.5,
    paper: "#f4f1ea",
    ink: [26, 24, 21] as [number, number, number],
    accent: [200, 116, 31] as [number, number, number],
    dotSize: 1.6,
    maxDPR: 2,
    scaleByViewport: true,
    ...options,
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0;
  let H = 0;
  let DPR = 1;
  let particles: Particle[] = [];
  let raf = 0;
  let running = false;

  // --- Chladni standing-wave field and hold / transition cycle --------------
  let n = 3;
  let m = 4;
  let nFrom = 3;
  let nTo = 5;
  let mFrom = 4;
  let mTo = 2;
  let phase: "hold" | "transition" = "hold";
  let phaseT = 0;
  let urgency = 0;
  const transDur = opt.transitionDur;
  const holdDur = Math.max(0.1, opt.cyclePeriod - transDur);

  const smooth = (x: number) => x * x * (3 - 2 * x);

  function pickMode(): void {
    nFrom = Math.round(n);
    mFrom = Math.round(m);
    nTo = 2 + Math.floor(Math.random() * 6); // 2..7
    mTo = 2 + Math.floor(Math.random() * 6);
  }

  function chladni(u: number, v: number): number {
    const pn = Math.PI * n;
    const pm = Math.PI * m;
    return Math.sin(pn * u) * Math.sin(pm * v) + Math.sin(pm * u) * Math.sin(pn * v);
  }

  // --- Spatial hash grid, keeps boids neighbour search near O(n) ------------
  const cell = 36;
  let cols = 0;
  let rows = 0;
  let grid: (Particle | null)[] = [];

  function rebuildGrid(): void {
    cols = Math.max(1, Math.ceil(W / cell));
    rows = Math.max(1, Math.ceil(H / cell));
    grid = new Array(cols * rows);
  }

  const NEIGHBOUR_R = 30;
  const NR2 = NEIGHBOUR_R * NEIGHBOUR_R;
  const SEP2 = 12 * 12;
  const MAX_SPEED = 1.7;
  const MAX_FORCE = 0.05;
  const EPS = 0.004;

  function resize(): void {
    DPR = Math.min(window.devicePixelRatio || 1, opt.maxDPR);
    W = Math.floor(window.innerWidth);
    H = Math.floor(window.innerHeight);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    rebuildGrid();
    ctx.fillStyle = opt.paper;
    ctx.fillRect(0, 0, W, H);
  }

  function targetCount(): number {
    if (!opt.scaleByViewport) return opt.count;
    const scale = Math.max(0.3, Math.min(1, (W * H) / (1920 * 1080)));
    return Math.round(opt.count * scale);
  }

  function seed(): void {
    const count = targetCount();
    particles = new Array(count);
    for (let i = 0; i < count; i++) {
      particles[i] = {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        next: null,
      };
    }
  }

  function step(): void {
    // Advance the hold / transition cycle.
    phaseT += 1 / 60;
    if (phase === "hold") {
      n = nTo;
      m = mTo;
      if (phaseT >= holdDur) {
        pickMode();
        phase = "transition";
        phaseT = 0;
      }
    } else {
      const e = smooth(Math.min(phaseT / transDur, 1));
      n = nFrom + (nTo - nFrom) * e;
      m = mFrom + (mTo - mFrom) * e;
      if (phaseT >= transDur) {
        n = nTo;
        m = mTo;
        phase = "hold";
        phaseT = 0;
      }
    }
    // Urgency ramps up fast during a jump, then bleeds off once settled.
    const uTarget = phase === "transition" ? 1 : 0;
    urgency += (uTarget - urgency) * (phase === "transition" ? 0.18 : 0.035);

    // Rebuild the neighbour grid.
    for (let i = 0; i < grid.length; i++) grid[i] = null;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let cx = (p.x / cell) | 0;
      let cy = (p.y / cell) | 0;
      if (cx < 0) cx = 0;
      else if (cx >= cols) cx = cols - 1;
      if (cy < 0) cy = 0;
      else if (cy >= rows) cy = rows - 1;
      const gi = cy * cols + cx;
      p.next = grid[gi] ?? null;
      grid[gi] = p;
    }

    const wFlock = opt.flock;
    const wField = opt.pull;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Boids: separation, alignment, cohesion from the 3x3 cell neighbourhood.
      let sx = 0;
      let sy = 0;
      let ax = 0;
      let ay = 0;
      let ccx = 0;
      let ccy = 0;
      let nc = 0;
      const bc = (p.x / cell) | 0;
      const br = (p.y / cell) | 0;
      for (let oy = -1; oy <= 1; oy++) {
        const ry = br + oy;
        if (ry < 0 || ry >= rows) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const rx = bc + ox;
          if (rx < 0 || rx >= cols) continue;
          let q: Particle | null = grid[ry * cols + rx] ?? null;
          while (q) {
            if (q !== p) {
              const dx = q.x - p.x;
              const dy = q.y - p.y;
              const d2 = dx * dx + dy * dy;
              if (d2 < NR2 && d2 > 0.0001) {
                ax += q.vx;
                ay += q.vy;
                ccx += q.x;
                ccy += q.y;
                nc++;
                if (d2 < SEP2) {
                  sx -= dx / d2;
                  sy -= dy / d2;
                }
              }
            }
            q = q.next;
          }
        }
      }

      let fxFlock = 0;
      let fyFlock = 0;
      if (nc > 0) {
        fxFlock += (ax / nc) * 0.05;
        fyFlock += (ay / nc) * 0.05;
        fxFlock += ((ccx / nc) - p.x) * 0.0009;
        fyFlock += ((ccy / nc) - p.y) * 0.0009;
      }
      fxFlock += sx * 0.9;
      fyFlock += sy * 0.9;

      // Chladni: agitation scaled by amplitude, plus descent toward the nodes.
      const u = p.x / W;
      const v = p.y / H;
      const amp = Math.abs(chladni(u, v));
      const aR = Math.abs(chladni(u + EPS, v));
      const aL = Math.abs(chladni(u - EPS, v));
      const aU = Math.abs(chladni(u, v + EPS));
      const aD = Math.abs(chladni(u, v - EPS));
      const gx = (aR - aL) / (2 * EPS);
      const gy = (aU - aD) / (2 * EPS);
      const gl = Math.hypot(gx, gy) || 1;
      let fxField = -(gx / gl) * amp * 0.9;
      let fyField = -(gy / gl) * amp * 0.9;
      const jitter = amp * 0.9 + 0.02;
      fxField += (Math.random() - 0.5) * jitter;
      fyField += (Math.random() - 0.5) * jitter;

      // Combine and clamp. During a jump, pull harder toward the new nodes.
      const fieldRush = wField * (1 + urgency * 1.4);
      let fx = wFlock * fxFlock + fieldRush * fxField;
      let fy = wFlock * fyFlock + fieldRush * fyField;
      const maxF = MAX_FORCE * (1 + urgency * 2.2);
      const fmag = Math.hypot(fx, fy);
      if (fmag > maxF) {
        fx = (fx / fmag) * maxF;
        fy = (fy / fmag) * maxF;
      }

      p.vx += fx;
      p.vy += fy;

      // Crawl once settled on the lines, rush during a jump.
      const floor = 0.28 + urgency * 0.55;
      const cap = MAX_SPEED * (1 + urgency * 1.3) * (floor + (1 - floor) * Math.min(amp, 1));
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > cap) {
        p.vx = (p.vx / sp) * cap;
        p.vy = (p.vy / sp) * cap;
      }

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x += W;
      else if (p.x >= W) p.x -= W;
      if (p.y < 0) p.y += H;
      else if (p.y >= H) p.y -= H;
    }
  }

  function draw(): void {
    ctx.globalAlpha = opt.trail;
    ctx.fillStyle = opt.paper;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    const ir = opt.ink[0];
    const ig = opt.ink[1];
    const ib = opt.ink[2];
    const ar = opt.accent[0];
    const ag = opt.accent[1];
    const ab = opt.accent[2];
    const size = opt.dotSize;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const amp = Math.abs(chladni(p.x / W, p.y / H));
      const k = Math.min(amp * 1.4, 1);
      const r = Math.round(ir + (ar - ir) * k);
      const g = Math.round(ig + (ag - ig) * k);
      const b = Math.round(ib + (ab - ib) * k);
      ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (0.42 - k * 0.16) + ")";
      ctx.fillRect(p.x, p.y, size, size);
    }
  }

  function frame(): void {
    if (!running) return;
    step();
    draw();
    raf = requestAnimationFrame(frame);
  }

  function startLoop(): void {
    cancelAnimationFrame(raf);
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stopLoop(): void {
    running = false;
    cancelAnimationFrame(raf);
  }

  function renderStatic(): void {
    ctx.fillStyle = opt.paper;
    ctx.fillRect(0, 0, W, H);
    const savedTrail = opt.trail;
    opt.trail = 1;
    for (let s = 0; s < 240; s++) step();
    draw();
    opt.trail = savedTrail;
  }

  function onResize(): void {
    resize();
    if (reduceMotion) renderStatic();
  }

  function onVisibility(): void {
    if (document.hidden) stopLoop();
    else if (!reduceMotion) startLoop();
  }

  // --- Init -----------------------------------------------------------------
  resize();
  seed();
  pickMode();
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
