/** @jsx __h */
/** @jsxFrag __Frag */
// Line-art scenes for the website. Shares its engine with the research deck:
// 3D points -> camera -> perspective projection -> flat SVG, re-drawn every frame.
// Build: bun build src/scenes.tsx --outfile js/scenes.js --minify --target browser
import { Frag as __Frag, h as __h, render, type ReactNode } from './jsx';

const BG = '#f4f4f2';
const INK = '#1b1b1d';
const TEXT2 = '#3b3b3f';
const MUTED = '#86868b';
const FAINT = '#b5b5b9';
const LINE = '#dcdcd8';
const CARD = '#fafaf9';
const DIMCARD = '#eeeeec';
const G_TOP = '#ececea';
const G_FRONT = '#dcdcd8';
const G_SIDE = '#cacac6';
const EDGE = '#a6a6a2';
const GRAY = '#d3d3cf';
const GRAY_DARK = '#a3a3a0';
const BLUE = '#2a52d9';
const BLUE_SOFT = '#e2e8fa';
const BLUE_MID = '#9fb2ee';
const BLUE_EDGE = '#b3c1ee';

type Pt = [number, number];

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const smooth = (p: Pt[]) => {
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

const arrowHead = (x2: number, y2: number, a: number, size: number) => {
  const bx = x2 - size * Math.cos(a);
  const by = y2 - size * Math.sin(a);
  const s = size * 0.5;
  return {
    bx,
    by,
    points: `${x2},${y2} ${bx + s * Math.sin(a)},${by - s * Math.cos(a)} ${bx - s * Math.sin(a)},${by + s * Math.cos(a)}`,
  };
};

const Arrow = ({
  x1,
  y1,
  x2,
  y2,
  color = GRAY_DARK,
  width = 1.8,
  size = 10,
  dash,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  size?: number;
  dash?: string;
}) => {
  const h = arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), size);
  return (
    <g>
      <line x1={x1} y1={y1} x2={h.bx} y2={h.by} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={h.points} fill={color} />
    </g>
  );
};

const PolyArrow = ({ pts, color = GRAY_DARK, width = 1.8, size = 10 }: { pts: Pt[]; color?: string; width?: number; size?: number }) => {
  const n = pts.length;
  const [xa, ya] = pts[n - 2];
  const [xb, yb] = pts[n - 1];
  const h = arrowHead(xb, yb, Math.atan2(yb - ya, xb - xa), size);
  const d = `${pts
    .slice(0, n - 1)
    .map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`)
    .join(' ')} L${h.bx},${h.by}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />
      <polygon points={h.points} fill={color} />
    </g>
  );
};

// Stylised spectrogram: blue cells whose opacity encodes energy.
const specVal = (c: number, r: number, rows: number, impacts: number[]) => {
  const env = 0.5 + 0.5 * Math.sin(c * 0.17) * Math.sin(c * 0.053 + 1.3);
  const low = (r + 1) / rows;
  let v = 0.1 + 0.55 * env * (0.3 + 0.7 * low) + 0.28 * (rand(c * 17 + r * 7) - 0.5);
  for (const k of impacts) v += 0.85 * Math.exp(-(((c - k) / 1.6) ** 2));
  return Math.max(0.05, Math.min(1, v));
};

const Spectro = ({
  x,
  y,
  w,
  h,
  c0 = 0,
  cell = 7,
  rows = 7,
  impacts = [],
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  c0?: number;
  cell?: number;
  rows?: number;
  impacts?: number[];
}) => {
  const cols = Math.floor(w / cell);
  const rh = h / rows;
  const cells: ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      cells.push(
        <rect
          key={`${c}-${r}`}
          x={x + c * cell}
          y={y + r * rh}
          width={cell - 0.8}
          height={rh - 0.8}
          fill={BLUE}
          fillOpacity={specVal(c0 + c, r, rows, impacts)}
        />,
      );
    }
  }
  return <g>{cells}</g>;
};

const Wave = ({
  x,
  y,
  w,
  h,
  step = 7,
  bar = 3.5,
  seed = 0,
  color = BLUE,
  spikes = [],
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  step?: number;
  bar?: number;
  seed?: number;
  color?: string;
  spikes?: number[];
}) => {
  const n = Math.floor(w / step);
  const bars: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const px = x + i * step;
    let a = 0.08 + 0.22 * Math.abs(Math.sin(i * 0.19 + seed)) * (0.4 + 0.6 * rand(i + seed * 101));
    for (const s of spikes) a += 0.85 * Math.exp(-(((px - s) / 26) ** 2)) * (0.75 + 0.25 * rand(i * 3 + seed));
    a = Math.min(1, a);
    bars.push(<rect key={i} x={px} y={y + ((1 - a) * h) / 2} width={bar} height={Math.max(2, a * h)} rx={bar / 2} fill={color} />);
  }
  return <g>{bars}</g>;
};

/* ────────────────────────────────────────────────────────────────────────────
 * 3D line-art engine. A scene is a list of 3D points; an orbit camera and a
 * perspective projection flatten them into SVG polygons, polylines and dots,
 * painter-sorted by depth. A frame clock re-renders each scene's SVG; only the
 * page being presented ticks (thumbnails and exports get one still frame).
 * ──────────────────────────────────────────────────────────────────────────── */

type V3 = [number, number, number];
type S3 = [number, number, number];
type P2 = [number, number];

const DEG = Math.PI / 180;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
const frac = (x: number) => x - Math.floor(x);
const vadd = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vsub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vmul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const vdot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vnorm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const vavg = (pts: V3[]): V3 => vmul(pts.reduce((a, b) => vadd(a, b), [0, 0, 0] as V3), 1 / pts.length);

type Cam = { pos: V3; r: V3; u: V3; f: V3; focal: number; cx: number; cy: number };

// Orbit camera around a target; viewW is the world width visible at the target.
const orbitCam = (target: V3, yawDeg: number, pitchDeg: number, viewW: number, fovDeg: number, w: number, h: number): Cam => {
  const tanH = Math.tan((fovDeg * DEG) / 2);
  const dist = viewW / (2 * tanH * (w / h));
  const y = yawDeg * DEG;
  const p = pitchDeg * DEG;
  const pos: V3 = [target[0] + dist * Math.cos(p) * Math.sin(y), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(p) * Math.cos(y)];
  const f = vnorm(vsub(target, pos));
  const r = vnorm(vcross(f, [0, 1, 0]));
  const u = vcross(r, f);
  return { pos, r, u, f, focal: h / 2 / tanH, cx: w / 2, cy: h / 2 };
};

// Pinhole camera at pos looking at target (used for the first-person inset).
const lookCam = (pos: V3, target: V3, fovDeg: number, w: number, h: number): Cam => {
  const f = vnorm(vsub(target, pos));
  const r = vnorm(vcross(f, [0, 1, 0]));
  const u = vcross(r, f);
  return { pos, r, u, f, focal: h / 2 / Math.tan((fovDeg * DEG) / 2), cx: w / 2, cy: h / 2 };
};

const LIGHT = vnorm([-0.4, 1, 0.55]);
const hex3 = (hex: string): V3 => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const tone = (hex: string, n: V3) => {
  const kk = 0.8 + 0.22 * Math.max(0, vdot(n, LIGHT));
  const [r, g, b] = hex3(hex);
  const f = (c: number) => Math.min(255, Math.round(c * kk));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};
const pts2 = (P: (S3 | P2)[]) => P.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

type St = {
  fill?: string;
  lit?: string;
  stroke?: string;
  sw?: number;
  op?: number;
  fop?: number;
  dash?: string;
  layer?: number;
  cull?: boolean;
  z?: number;
};

// Collects projected drawables, then emits them back-to-front.
class Pen {
  items: { layer: number; z: number; node: ReactNode }[] = [];
  private n = 0;
  constructor(readonly c: Cam) {}
  p(q: V3): S3 {
    const d = vsub(q, this.c.pos);
    const z = vdot(d, this.c.f);
    const s = this.c.focal / z;
    return [this.c.cx + vdot(d, this.c.r) * s, this.c.cy - vdot(d, this.c.u) * s, z];
  }
  xy(q: V3): P2 {
    const s = this.p(q);
    return [s[0], s[1]];
  }
  px(q: V3, r: number) {
    return (r * this.c.focal) / Math.max(0.01, vdot(vsub(q, this.c.pos), this.c.f));
  }
  node(layer: number, z: number, make: (key: number) => ReactNode) {
    this.items.push({ layer, z, node: make(this.n++) });
  }
  poly(pts: V3[], st: St) {
    const nrm = vnorm(vcross(vsub(pts[1], pts[0]), vsub(pts[2], pts[0])));
    if (st.cull && vdot(nrm, vsub(this.c.pos, pts[0])) <= 0) return;
    const P = pts.map((q) => this.p(q));
    if (P.some((q) => q[2] < 0.08)) return;
    const z = st.z ?? P.reduce((a, q) => a + q[2], 0) / P.length;
    const fill = st.lit ? tone(st.lit, nrm) : (st.fill ?? 'none');
    this.node(st.layer ?? 2, z, (key) => (
      <polygon
        key={key}
        points={pts2(P)}
        fill={fill}
        fillOpacity={st.fop}
        stroke={st.stroke}
        strokeWidth={st.sw}
        strokeDasharray={st.dash}
        strokeLinejoin="round"
        opacity={st.op}
      />
    ));
  }
  line(pts: V3[], st: St & { closed?: boolean }) {
    const P = pts.map((q) => this.p(q));
    if (P.some((q) => q[2] < 0.08)) return;
    const z = st.z ?? P.reduce((a, q) => a + q[2], 0) / P.length;
    const props = {
      points: pts2(P),
      fill: st.closed ? (st.fill ?? 'none') : 'none',
      fillOpacity: st.fop,
      stroke: st.stroke ?? INK,
      strokeWidth: st.sw ?? 1,
      strokeDasharray: st.dash,
      strokeLinecap: 'round' as const,
      strokeLinejoin: 'round' as const,
      opacity: st.op,
    };
    this.node(st.layer ?? 2, z, (key) => (st.closed ? <polygon key={key} {...props} /> : <polyline key={key} {...props} />));
  }
  dot(c: V3, r: number, st: St) {
    const P = this.p(c);
    if (P[2] < 0.08) return;
    const R = this.px(c, r);
    this.node(st.layer ?? 2, st.z ?? P[2], (key) => (
      <circle key={key} cx={P[0]} cy={P[1]} r={R} fill={st.fill ?? INK} fillOpacity={st.fop} stroke={st.stroke} strokeWidth={st.sw} opacity={st.op} />
    ));
  }
  // Capsule silhouette: a round-capped stroke whose width is the projected diameter.
  pill(a: V3, b: V3, r: number, color: string, op = 1) {
    const A = this.p(a);
    const B = this.p(b);
    if (A[2] < 0.08 || B[2] < 0.08) return;
    const R = this.px(vmul(vadd(a, b), 0.5), r);
    this.node(2, (A[2] + B[2]) / 2, (key) => (
      <line key={key} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={2 * R} strokeLinecap="round" opacity={op} />
    ));
  }
  out() {
    this.items.sort((a, b) => a.layer - b.layer || b.z - a.z);
    return this.items.map((i) => i.node);
  }
}

/* ── solids ── */

const BOX_F = [
  [0, 3, 2, 1],
  [4, 5, 6, 7],
  [0, 4, 7, 3],
  [1, 2, 6, 5],
  [0, 1, 5, 4],
  [3, 7, 6, 2],
];
const boxVerts = (a: V3, b: V3): V3[] => {
  const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])];
  const [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])];
  const [z0, z1] = [Math.min(a[2], b[2]), Math.max(a[2], b[2])];
  return [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y1, z0],
    [x0, y1, z0],
    [x0, y0, z1],
    [x1, y0, z1],
    [x1, y1, z1],
    [x0, y1, z1],
  ];
};
// Draws a convex solid; faces are re-oriented outward and back faces culled.
const solid = (pen: Pen, V: V3[], F: number[][], st: St) => {
  const c = vavg(V);
  for (const f of F) {
    let pts = f.map((i) => V[i]);
    const n = vcross(vsub(pts[1], pts[0]), vsub(pts[2], pts[0]));
    if (vdot(n, vsub(vavg(pts), c)) < 0) pts = [...pts].reverse();
    pen.poly(pts, { ...st, cull: true });
  }
};
const box = (pen: Pen, a: V3, b: V3, st: St) => solid(pen, boxVerts(a, b), BOX_F, st);
const prism = (pen: Pen, c: V3, r0: number, r1: number, h: number, n: number, st: St) => {
  const V: V3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    V.push([c[0] + r0 * Math.cos(a), c[1], c[2] + r0 * Math.sin(a)]);
  }
  if (r1 > 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      V.push([c[0] + r1 * Math.cos(a), c[1] + h, c[2] + r1 * Math.sin(a)]);
    }
  } else V.push([c[0], c[1] + h, c[2]]);
  const F: number[][] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    F.push(r1 > 0 ? [i, j, n + j, n + i] : [i, j, n]);
  }
  F.push([...Array(n).keys()]);
  if (r1 > 0) F.push([...Array(n).keys()].map((i) => n + i));
  solid(pen, V, F, st);
};
const ringPts = (c: V3, r: number, n: number, plane: 'xz' | 'yz' = 'xz'): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push(plane === 'xz' ? [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)] : [c[0], c[1] + r * Math.sin(a), c[2] + r * Math.cos(a)]);
  }
  return out;
};

/* ── figures ── */

const personS = (pen: Pen, x: number, z: number, o: { color?: string; op?: number; s?: number; bob?: number; shadow?: boolean } = {}) => {
  const s = o.s ?? 1;
  const b = o.bob ?? 0;
  const col = o.color ?? INK;
  const op = o.op ?? 1;
  if (o.shadow !== false) pen.poly(ringPts([x, 0.004, z], 0.3 * s, 18), { fill: INK, fop: 0.08 * op, layer: 1.2 });
  pen.pill([x, b + 0.17 * s, z], [x, b + 0.81 * s, z], 0.17 * s, col, op);
  pen.dot([x, b + 1.18 * s, z], 0.155 * s, { fill: col, op });
};

const dogS = (pen: Pen, x: number, z: number, s = 1, flip = 1) => {
  const st: St = { lit: BLUE, stroke: '#1f45c4', sw: 0.6 };
  const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
    box(pen, [x + flip * x0 * s, y0 * s, z + z0 * s], [x + flip * x1 * s, y1 * s, z + z1 * s], st);
  pen.poly(ringPts([x, 0.004, z], 0.42 * s, 16), { fill: INK, fop: 0.07, layer: 1.2 });
  for (const lx of [-0.26, 0.2]) for (const lz of [-0.09, 0.09]) B(lx - 0.04, 0, lz - 0.04, lx + 0.04, 0.3, lz + 0.04);
  B(-0.34, 0.28, -0.13, 0.3, 0.52, 0.13);
  B(0.22, 0.46, -0.11, 0.48, 0.72, 0.11);
  B(0.46, 0.5, -0.06, 0.6, 0.62, 0.06);
  B(0.25, 0.72, -0.1, 0.31, 0.8, -0.04);
  B(0.25, 0.72, 0.04, 0.31, 0.8, 0.1);
  pen.line(
    [
      [x - flip * 0.34 * s, 0.5 * s, z],
      [x - flip * 0.5 * s, 0.66 * s, z],
    ],
    { stroke: BLUE, sw: 3 },
  );
};

const treeS = (pen: Pen, x: number, z: number, h: number) => {
  prism(pen, [x, 0, z], 0.05, 0.05, 0.24, 6, { lit: '#c9c9c5', stroke: '#a9a9a5', sw: 0.5 });
  prism(pen, [x, 0.22, z], 0.4, 0, h, 9, { lit: '#e4e4e0', stroke: '#b0b0ac', sw: 0.8 });
};

/* ── screen-space overlays ── */

const pulseS = (pen: Pen, at: V3, t: number, k: number, seed = 0, base = 10, span = 34) => {
  const [x, y] = pen.xy(at);
  for (let i = 0; i < 2; i++) {
    const ph = frac(t / 2.2 + i / 2 + seed);
    pen.node(4, 0, (key) => (
      <circle key={key} cx={x} cy={y} r={(base + span * ph) * k} fill="none" stroke={BLUE} strokeWidth={1.6 * k} opacity={0.6 * (1 - ph)} />
    ));
  }
};
const dashS = (pen: Pen, a: P2, b: P2, color: string, sw: number, op: number, dash: string, layer = 3) =>
  pen.node(layer, 0, (key) => <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={sw} strokeDasharray={dash} opacity={op} />);
const chipS = (pen: Pen, at: V3 | P2, text: string, k: number, dy = -18, color = BLUE) => {
  const [x, y] = at.length === 3 ? pen.xy(at as V3) : (at as P2);
  const fs = 14 * k;
  const w = text.length * fs * 0.55 + 18 * k;
  const h = 24 * k;
  const top = y + dy * k - h;
  pen.node(9, 0, (key) => (
    <g key={key}>
      <rect x={x - w / 2} y={top} width={w} height={h} rx={4 * k} fill="#ffffff" stroke={color} strokeWidth={1.3 * k} />
      <text x={x} y={top + h / 2 + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={600} fill={color} fontFamily="inherit">
        {text}
      </text>
    </g>
  ));
};
const labelS = (pen: Pen, at: P2, text: string, k: number, o: { color?: string; size?: number; weight?: number; anchor?: 'start' | 'middle' | 'end' } = {}) =>
  pen.node(9, 0, (key) => (
    <text key={key} x={at[0]} y={at[1]} textAnchor={o.anchor ?? 'start'} fontSize={(o.size ?? 15) * k} fontWeight={o.weight ?? 500} fill={o.color ?? MUTED} fontFamily="inherit">
      {text}
    </text>
  ));

const arrowS = (pen: Pen, from: P2, to: P2, color: string, k: number, layer = 3) => {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const s = 7 * k;
  const p1: P2 = [to[0] - s * Math.cos(a - 0.45), to[1] - s * Math.sin(a - 0.45)];
  const p2: P2 = [to[0] - s * Math.cos(a + 0.45), to[1] - s * Math.sin(a + 0.45)];
  pen.node(layer, 0, (key) => <polygon key={key} points={pts2([to, p1, p2])} fill={color} />);
};
// Animated dashed flow from a to b, with an arrowhead.
const flowS = (pen: Pen, a: V3, b: V3, color: string, k: number, t: number, layer = 1.8) => {
  const A = pen.xy(a);
  const B = pen.xy(b);
  pen.node(layer, 0, (key) => (
    <line key={key} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={1.5 * k} strokeDasharray={`${5 * k} ${4 * k}`} strokeDashoffset={-t * 24 * k} />
  ));
  arrowS(pen, A, B, color, k, layer);
};

type Draw3 = (t: number, w: number, h: number) => ReactNode;


const PARK_Z = (x: number) => 1.85 + 0.28 * Math.sin(x * 0.55);
const PARK_DOG_X = 6.9;
const PARK_FOUNT_X = 12.1;
const inView = (d: number) => Math.exp(-(((d - 3) / 1.25) ** 4));
const PARK_REL = (x: number) => Math.max(inView(PARK_DOG_X - x), inView(PARK_FOUNT_X - x));
const PARK_T = 9;
const PARK_TABLE = (() => {
  const xs: number[] = [];
  const ts: number[] = [];
  let acc = 0;
  for (let i = 0; i <= 400; i++) {
    const x = 0.4 + (i / 400) * 15.2;
    if (i > 0) acc += 15.2 / 400 / (1 + 7 * (1 - PARK_REL(x)));
    xs.push(x);
    ts.push(acc);
  }
  return { xs, ts: ts.map((v) => v / acc) };
})();
const parkX = (tau: number) => {
  const { xs, ts } = PARK_TABLE;
  let i = 1;
  while (i < ts.length - 1 && ts[i] < tau) i++;
  const f = clamp01((tau - ts[i - 1]) / Math.max(1e-6, ts[i] - ts[i - 1]));
  return xs[i - 1] + (xs[i] - xs[i - 1]) * f;
};
const PARK_STILL = (() => {
  const { xs, ts } = PARK_TABLE;
  let i = 0;
  while (xs[i] < 3.6) i++;
  return ts[i] * PARK_T;
})();

const parkWorld = (pen: Pen, t: number, k: number, fpv: boolean, wx: number) => {
  if (!fpv) box(pen, [0, -0.3, 0], [16, 0, 3.4], { lit: '#ecece9', stroke: EDGE, sw: 0.9 * k, layer: 0 });
  const path: V3[] = [];
  for (let i = 0; i <= 80; i++) {
    const px = 0.3 + (i / 80) * 15.4;
    if (!fpv || px > wx + 0.5) path.push([px, 0.01, PARK_Z(px)]);
  }
  if (path.length > 1) pen.line(path, { stroke: '#bdbdb9', sw: 1.3 * k, dash: `${4 * k} ${4 * k}`, layer: 1 });
  for (const [tx, tz, th] of [
    [1.3, 0.55, 1.8],
    [3.5, 0.45, 1.5],
    [7.6, 0.5, 1.8],
    [10.2, 0.4, 1.4],
    [13.9, 0.55, 1.8],
    [2.4, 3.0, 1.3],
    [15.1, 2.9, 1.5],
  ])
    treeS(pen, tx, tz, th);
  box(pen, [8.7, 0, 0.45], [9.7, 0.35, 0.85], { lit: '#e2e2df', stroke: EDGE, sw: 0.8 * k });
  const fx = 12.1;
  const fz = 1.45;
  prism(pen, [fx, 0, fz], 0.66, 0.62, 0.22, 20, { lit: BLUE_SOFT, stroke: BLUE, sw: 0.8 * k });
  if (pen.p([fx, 0.22, fz])[2] > 0.08) pen.poly(ringPts([fx, 0.225, fz], 0.52, 20), { fill: BLUE_MID, layer: 2, z: pen.p([fx, 0.22, fz])[2] - 0.05 });
  prism(pen, [fx, 0.2, fz], 0.07, 0.05, 0.5, 8, { lit: BLUE });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + t * 0.6;
    const arc: V3[] = [];
    for (let j = 0; j <= 10; j++) {
      const u = j / 10;
      arc.push([fx + 0.48 * u * Math.cos(a), 0.72 + 0.35 * u - 0.85 * u * u, fz + 0.48 * u * Math.sin(a)]);
    }
    pen.line(arc, { stroke: BLUE, sw: 1.4 * k });
  }
  dogS(pen, 6.9, 1.15, 0.8, -1);
};

const drawPark: Draw3 = (t, w, h) => {
  const k = w / 520;
  const pen = new Pen(orbitCam([8, 0.15, 1.7], 9 + 2.5 * Math.sin(t * 0.4), 22, 19.2, 22, w, h));
  const x = parkX(frac(t / PARK_T));
  const z = PARK_Z(x);
  const slow = PARK_REL(x) > 0.45;
  parkWorld(pen, t, k, false, x);
  personS(pen, x, z, { s: 0.85, bob: slow ? 0 : 0.03 * Math.abs(Math.sin(t * 14)) });
  // The wearer's camera: a frustum pointing along the walk.
  const head: V3 = [x + 0.1, 1.0, z];
  const dz = (PARK_Z(x + 0.1) - z) / 0.1;
  const fwd = vnorm([1, -0.16, dz]);
  const side = vnorm([-dz, 0, 1]);
  const far = vadd(head, vmul(fwd, 3.0));
  const fc = (
    [
      [1.0, 0.55],
      [-1.0, 0.55],
      [-1.0, -0.55],
      [1.0, -0.55],
    ] as P2[]
  ).map(([a, b]) => vadd(vadd(far, vmul(side, a)), [0, b, 0]));
  pen.poly(fc, { fill: BLUE, fop: 0.1, stroke: BLUE, sw: 1.2 * k, layer: 3 });
  const hp = pen.xy(head);
  for (const c of fc) dashS(pen, hp, pen.xy(c), BLUE, 1 * k, 0.75, `${3 * k} ${3 * k}`);
  // First-person inset, rendered by a second camera at the wearer's eyes.
  const IW = 184 * k;
  const IH = 104 * k;
  const IX = w - IW - 4 * k;
  const IY = 4 * k;
  const ipen = new Pen(lookCam([x + 0.12, 1.0, z], [x + 5, 0.45, PARK_Z(x + 5)], 44, IW, IH));
  parkWorld(ipen, t, k * 0.9, true, x);
  const hz = ipen.p([x + 400, 1.0, z])[1];
  const detect = (a: V3, b: V3, label: string, key: string) => {
    const cs = boxVerts(a, b).map((q) => ipen.p(q));
    if (cs.some((q) => q[2] < 0.3)) return null;
    const xs = cs.map((q) => q[0]);
    const ys = cs.map((q) => q[1]);
    const x0 = Math.max(1, Math.min(...xs) - 2 * k);
    const x1 = Math.min(IW - 1, Math.max(...xs) + 2 * k);
    const y0 = Math.max(1, Math.min(...ys) - 2 * k);
    const y1 = Math.min(IH - 1, Math.max(...ys) + 2 * k);
    if (x1 - x0 < 4 || y1 - y0 < 4) return null;
    const lw = (label.length * 6.4 + 8) * k;
    const ly = y0 > 13 * k ? y0 - 12 * k : y1;
    return (
      <g key={key}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={BLUE} fillOpacity={0.08} stroke={BLUE} strokeWidth={1.6 * k} />
        <rect x={x0} y={ly} width={lw} height={12 * k} fill={BLUE} />
        <text x={x0 + 4 * k} y={ly + 9 * k} fontSize={9.5 * k} fontWeight={700} fill="#ffffff" fontFamily="inherit">
          {label}
        </text>
      </g>
    );
  };
  const fpvBoxes = [
    inView(PARK_DOG_X - x) > 0.3 ? detect([6.42, 0, 0.98], [7.32, 0.68, 1.32], 'dog', 'd') : null,
    inView(PARK_FOUNT_X - x) > 0.3 ? detect([11.44, 0, 0.79], [12.76, 0.85, 2.11], 'fountain', 'f') : null,
  ];
  const bp = pen.xy([x, 1.5, z]);
  const parts: [string, string, number][] = [
    ['“the ', INK, 400],
    ['dog', BLUE, 700],
    [', then the ', INK, 400],
    ['fountain', BLUE, 700],
    ['”', INK, 400],
  ];
  const cw = parts.reduce((a, [str, , wt]) => a + str.length * 16 * (wt > 500 ? 0.56 : 0.47), 0);
  const ticks: ReactNode[] = [];
  for (let i = 0; i < 58; i++) {
    const blue = PARK_REL((i / 57) * 16) > 0.45;
    ticks.push(<rect key={i} x={(40 + i * 7.9) * k} y={182 * k} width={4 * k} height={18 * k} rx={1 * k} fill={blue ? BLUE : i % 10 === 4 ? INK : '#d6d6d2'} />);
  }
  return (
    <>
      {pen.out()}
      <rect x={bp[0] - 14 * k} y={bp[1] - 20 * k} width={28 * k} height={18 * k} rx={3 * k} fill={slow ? BLUE : GRAY_DARK} />
      <text x={bp[0]} y={bp[1] - 6.5 * k} textAnchor="middle" fontSize={12 * k} fontWeight={700} fill="#ffffff" fontFamily="inherit">
        {slow ? '1×' : '8×'}
      </text>
      <text x={4 * k} y={26 * k} fontSize={14 * k} fill={MUTED} fontFamily="inherit">
        text
      </text>
      <rect x={36 * k} y={6 * k} width={(cw + 28) * k} height={30 * k} rx={3 * k} fill="#ffffff" stroke={INK} strokeWidth={1.3 * k} />
      <text x={50 * k} y={27 * k} fontSize={16 * k} fill={INK} fontFamily="inherit">
        {parts.map(([str, c, wt]) => (
          <tspan key={str} fill={c} fontWeight={wt}>
            {str}
          </tspan>
        ))}
      </text>
      <svg x={IX} y={IY} width={IW} height={IH} viewBox={`0 0 ${IW} ${IH}`}>
        <rect width={IW} height={IH} fill="#f8f8f6" />
        <rect y={hz} width={IW} height={Math.max(0, IH - hz)} fill="#e7e7e3" />
        {ipen.out()}
        {fpvBoxes}
      </svg>
      <rect x={IX} y={IY} width={IW} height={IH} rx={3 * k} fill="none" stroke={BLUE} strokeWidth={1.6 * k} />
      <circle cx={IX + 10 * k} cy={IY + 10 * k} r={3.5 * k} fill={BLUE} />
      <text x={IX + 18 * k} y={IY + 14 * k} fontSize={11.5 * k} fontWeight={700} fill={BLUE} fontFamily="inherit">
        first-person view
      </text>
      {ticks}
      <rect x={(40 + (x / 16) * 57 * 7.9 + 1) * k} y={176 * k} width={2 * k} height={30 * k} fill={INK} />
      <text x={500 * k} y={218 * k} textAnchor="end" fontSize={13 * k} fill={MUTED} fontFamily="inherit">
        Egocentric video · 3 h 12 min
      </text>
    </>
  );
};

/* ── Scene: IROS '19 — street noise and how the driver drives ──────────── */

const DRIVE_V = 16.4 / 7;
const driveNear = (x: number) => Math.exp(-(((x - 6.8) / 1.6) ** 2));
const driveSwerve = (x: number, t: number) => 0.24 * driveNear(x) * Math.sin(t * 5.2);
const CAR_BODY: P2[] = [
  [-1.0, 0.28],
  [1.0, 0.28],
  [1.08, 0.42],
  [1.02, 0.6],
  [0.55, 0.66],
  [0.35, 0.98],
  [-0.35, 1.0],
  [-0.62, 0.66],
  [-0.98, 0.6],
  [-1.06, 0.42],
];
const CAR_WIN: P2[][] = [
  [
    [0.06, 0.7],
    [0.46, 0.7],
    [0.3, 0.92],
    [0.06, 0.93],
  ],
  [
    [-0.56, 0.7],
    [-0.06, 0.7],
    [-0.06, 0.94],
    [-0.32, 0.95],
  ],
];

// A small rounded car: an extruded side profile, windows, and big round wheels.
const carS = (pen: Pen, cx: number, cz: number, a: number, k: number) => {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const X = (p: V3): V3 => [cx + p[0] * ca - p[2] * sa, p[1], cz + p[0] * sa + p[2] * ca];
  const shadow: V3[] = [];
  for (let i = 0; i < 20; i++) {
    const q = (i / 20) * Math.PI * 2;
    shadow.push(X([1.1 * Math.cos(q), 0.004, 0.58 * Math.sin(q)]));
  }
  pen.poly(shadow, { fill: INK, fop: 0.08, layer: 1.2 });
  const st: St = { lit: '#efefeb', stroke: INK, sw: 1.2 * k };
  const A = CAR_BODY.map(([x, y]) => X([x, y, -0.46]));
  const B = CAR_BODY.map(([x, y]) => X([x, y, 0.46]));
  pen.poly(B, { ...st, cull: true });
  pen.poly([...A].reverse(), { ...st, cull: true });
  for (let i = 0; i < CAR_BODY.length; i++) {
    const j = (i + 1) % CAR_BODY.length;
    pen.poly([A[i], A[j], B[j], B[i]], { ...st, cull: true });
  }
  for (const side of [0.47, -0.47]) {
    const zs = pen.p(X([0, 0.6, side]))[2];
    for (const win of CAR_WIN) {
      let pts = win.map(([x, y]) => X([x, y, side]));
      if (side < 0) pts = pts.reverse();
      pen.poly(pts, { fill: BLUE_SOFT, stroke: INK, sw: 1 * k, cull: true, z: zs - 0.2 });
    }
    for (const wx of [-0.6, 0.62]) {
      const ring = (r: number) => {
        const pts: V3[] = [];
        for (let i = 0; i < 18; i++) {
          const q = (i / 18) * Math.PI * 2;
          pts.push(X([wx + r * Math.cos(q), 0.27 + r * Math.sin(q), side * 1.04]));
        }
        return side < 0 ? pts.reverse() : pts;
      };
      pen.poly(ring(0.25), { fill: INK, cull: true, z: zs - 0.3 });
      pen.poly(ring(0.1), { fill: '#d6d6d2', cull: true, z: zs - 0.35 });
    }
  }
};

const drawDrive: Draw3 = (t, w, h) => {
  const k = w / 640;
  const pen = new Pen(orbitCam([7, 0.05, 1.4], 14 + 2 * Math.sin(t * 0.3), 25, Math.max(13.6, 5.9 * (w / h)), 22, w, h));
  box(pen, [0, -0.2, 0], [14, 0, 2.6], { lit: '#e9e9e6', stroke: EDGE, sw: 0.9 * k, layer: 0 });
  for (let x = 0.3; x < 13.7; x += 1.1) pen.line([[x, 0.01, 1.3], [x + 0.55, 0.01, 1.3]], { stroke: '#c2c2be', sw: 1.6 * k, layer: 1 });
  const bst: St = { lit: '#e4e4e0', stroke: EDGE, sw: 0.8 * k };
  for (const [x0, x1, bh] of [
    [0.4, 2.6, 1.1],
    [3.1, 5.0, 0.8],
    [9.8, 11.6, 1.2],
    [12.1, 13.7, 0.9],
  ])
    box(pen, [x0, 0, -1.3], [x1, bh, -0.25], bst);
  box(pen, [6.4, 0, -0.95], [7.2, 0.75, -0.3], { lit: BLUE, stroke: '#1f45c4', sw: 0.8 * k });
  const src: V3 = [6.8, 0.9, -0.62];
  pulseS(pen, src, t, k, 0, 12, 44);
  const cx = -1.2 + 16.4 * frac(t / 7);
  const cz = 1.9 + driveSwerve(cx, t);
  const vz = 0.24 * driveNear(cx) * 5.2 * Math.cos(t * 5.2);
  carS(pen, cx, cz, Math.atan2(vz, DRIVE_V), k);
  // IMU trace: the car's own lateral motion, recorded along the drive.
  const trace: V3[] = [];
  const hot: V3[] = [];
  for (let x = Math.max(0, cx - 14); x <= Math.min(cx, 14); x += 0.05) {
    const lat = driveSwerve(x, t - (cx - x) / DRIVE_V);
    const pt: V3 = [x, -0.95 + 1.6 * lat + 0.025 * Math.sin(x * 23), 2.65];
    trace.push(pt);
    if (driveNear(x) > 0.3) hot.push(pt);
  }
  if (trace.length > 1) pen.line(trace, { stroke: INK, sw: 1.4 * k, layer: 3 });
  if (hot.length > 1) pen.line(hot, { stroke: BLUE, sw: 2.2 * k, layer: 3.1 });
  const near = driveNear(cx);
  if (near > 0.1) dashS(pen, pen.xy(src), pen.xy([cx, 0.9, cz]), BLUE, 1.3 * k, 0.7 * near, `${4 * k} ${4 * k}`);
  chipS(pen, src, 'street noise', k, -26);
  pen.line(
    [
      [0, -0.95, 2.65],
      [14, -0.95, 2.65],
    ],
    { stroke: '#d0d0cc', sw: 0.8 * k, dash: `${3 * k} ${3 * k}`, layer: 2.9 },
  );
  const t0 = pen.xy([0.3, -2.0, 2.65]);
  labelS(pen, [t0[0], t0[1]], 'how they drive (IMU)', k, { size: 14, weight: 600, color: INK });
  return pen.out();
};

/* ── Scene: MSc — audio salience picks the frames of a summary ───────────── */

const SUMM_N = 10;
const sumLoud = (u: number) => 0.15 + 0.7 * Math.exp(-(((u - 0.2) / 0.06) ** 2)) + 0.55 * Math.exp(-(((u - 0.72) / 0.07) ** 2));
const sumSharp = (u: number) => 0.18 + 0.55 * Math.exp(-(((u - 0.73) / 0.05) ** 2)) + 0.12 * Math.sin(u * 40) ** 2;
const sumRough = (u: number) => 0.12 + 0.6 * Math.exp(-(((u - 0.21) / 0.05) ** 2)) + 0.1 * Math.sin(u * 27 + 1) ** 2;
const SUMM_IMP = Array.from({ length: SUMM_N }, (_, j) => {
  let a = 0;
  for (let q = 0; q < 8; q++) {
    const u = (j + (q + 0.5) / 8) / SUMM_N;
    a += 0.5 * sumLoud(u) + 0.3 * sumSharp(u) + 0.2 * sumRough(u);
  }
  return a / 8;
});
const SUMM_TOP = [...SUMM_IMP].sort((a, b) => b - a)[2];
const SUMM_LO = Math.min(...SUMM_IMP);
const SUMM_HI = Math.max(...SUMM_IMP);

const S2_N = 8;
const S2_IMP = Array.from({ length: S2_N }, (_, j) => {
  let a = 0;
  for (let q = 0; q < 8; q++) {
    const u = (j + (q + 0.5) / 8) / S2_N;
    a += 0.5 * sumLoud(u) + 0.3 * sumSharp(u) + 0.2 * sumRough(u);
  }
  return a / 8;
});
const S2_TOP = [...S2_IMP].sort((a, b) => b - a)[2];
const S2_LO = Math.min(...S2_IMP);
const S2_HI = Math.max(...S2_IMP);
const S2_X0 = 30;
const S2_FW = 54;
const S2_STEP = 61;

// One frame of the first-person street video (local 54 × 40 box).
const StreetFrame = ({ i, on }: { i: number; on: boolean }) => {
  const shift = -i * 9;
  const blds: ReactNode[] = [];
  for (let b = -1; b < 5; b++) {
    const bx = ((b * 16 + shift) % 64) + (b * 16 + shift < 0 ? 64 : 0) - 6;
    const bh = 10 + 12 * rand(b + Math.floor((b * 16 + shift) / 64) * 7 + 3);
    blds.push(<rect key={b} x={bx} y={27 - bh} width={13} height={bh} fill="#e4e4e0" stroke="#b8b8b4" strokeWidth={0.6} />);
  }
  const car = i === 1 || i === 2;
  const moto = i === 5 || i === 6;
  const cx = i === 1 ? 30 : 12;
  const mx = i === 5 ? 12 : 34;
  return (
    <g>
      <rect width={S2_FW} height={40} fill="#ffffff" />
      <svg width={S2_FW} height={40} viewBox={`0 0 ${S2_FW} 40`}>
        {blds}
        <rect y={27} width={S2_FW} height={13} fill="#ececea" />
        <line x1={0} y1={34} x2={S2_FW} y2={34} stroke="#cfcfcb" strokeWidth={0.8} strokeDasharray="3 3" />
        {car && (
          <g>
            <rect x={cx - 8} y={25} width={16} height={6} rx={2} fill="#d9d9d5" stroke={INK} strokeWidth={0.7} />
            <rect x={cx - 4.5} y={21.5} width={9} height={4} rx={1.5} fill={BLUE_SOFT} stroke={INK} strokeWidth={0.7} />
            <circle cx={cx - 4.5} cy={31.5} r={2} fill={INK} />
            <circle cx={cx + 4.5} cy={31.5} r={2} fill={INK} />
            <path d={`M${cx + 10},22 q3,3 0,6 M${cx + 13},20 q4.5,5 0,10`} fill="none" stroke={BLUE} strokeWidth={1} />
          </g>
        )}
        {moto && (
          <g>
            <circle cx={mx - 5} cy={31} r={3} fill="none" stroke={INK} strokeWidth={1.2} />
            <circle cx={mx + 5} cy={31} r={3} fill="none" stroke={INK} strokeWidth={1.2} />
            <path d={`M${mx - 5},31 L${mx - 1},27 L${mx + 4},27 L${mx + 5},31`} fill="none" stroke={INK} strokeWidth={1.3} />
            <line x1={mx} y1={27} x2={mx + 1} y2={21} stroke={BLUE} strokeWidth={2.6} strokeLinecap="round" />
            <circle cx={mx + 1.5} cy={19} r={2} fill={BLUE} />
            <path d={`M${mx - 9},24 q-3,3 0,6 M${mx - 12},22 q-4.5,5 0,10`} fill="none" stroke={BLUE} strokeWidth={1} />
          </g>
        )}
      </svg>
      <rect width={S2_FW} height={40} fill="none" stroke={on ? BLUE : '#8d8d89'} strokeWidth={on ? 2.2 : 0.9} />
    </g>
  );
};

const Badge2 = ({ x, y, n, color }: { x: number; y: number; n: number; color: string }) => (
  <g>
    <circle cx={x} cy={y} r={9} fill={color} />
    <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#ffffff" fontFamily="inherit">
      {n}
    </text>
  </g>
);

const drawSumm: Draw3 = (t, w) => {
  const k = w / ART_W;
  const L = S2_STEP * (S2_N - 1) + S2_FW;
  const scan = S2_X0 - 10 + frac(t / 8) * (L + 80);
  const u2x = (u: number) => S2_X0 + u * L;
  const x2u = (x: number) => (x - S2_X0) / L;
  const wave: ReactNode[] = [];
  for (let i = 0; i < 160; i++) {
    const u = i / 159;
    const a = 11 * sumLoud(u) * (0.45 + 0.55 * rand(i * 3));
    wave.push(<rect key={i} x={u2x(u) - 0.8} y={70 - a} width={1.6} height={2 * a} fill={BLUE} opacity={u2x(u) < scan ? 1 : 0.45} />);
  }
  const curve = (f: (u: number) => number, y0: number, amp: number) => {
    let d = '';
    for (let x = S2_X0; x <= Math.min(scan, S2_X0 + L); x += 3) d += `${d ? 'L' : 'M'}${x.toFixed(1)},${(y0 - amp * f(x2u(x))).toFixed(1)}`;
    return d;
  };
  const frames: ReactNode[] = [];
  const bars: ReactNode[] = [];
  for (let j = 0; j < S2_N; j++) {
    const fx = S2_X0 + j * S2_STEP;
    const passed = clamp01((scan - (fx + S2_FW / 2)) / 30);
    const sel = S2_IMP[j] >= S2_TOP;
    const on = sel && passed > 0.5;
    frames.push(
      <g key={j} transform={`translate(${fx},${12 - (on ? 4 : 0)})`}>
        <StreetFrame i={j} on={on} />
      </g>,
    );
    const bh = 4 + 32 * ((S2_IMP[j] - S2_LO) / (S2_HI - S2_LO)) * ease(passed);
    if (passed > 0) bars.push(<rect key={j} x={fx + 17} y={194 - bh} width={20} height={bh} rx={2} fill={sel ? BLUE : '#cfcfcb'} />);
  }
  return (
    <g transform={`scale(${k})`}>
      <Badge2 x={12} y={32} n={1} color={INK} />
      {frames}
      {wave}
      <Badge2 x={12} y={118} n={2} color={MUTED} />
      <rect x={S2_X0} y={94} width={L} height={46} rx={3} fill="#ffffff" stroke="#c9c9c5" strokeWidth={0.8} />
      <path d={curve(sumLoud, 136, 34)} fill="none" stroke={BLUE} strokeWidth={1.9} />
      <path d={curve(sumSharp, 136, 30)} fill="none" stroke={BLUE_MID} strokeWidth={1.5} strokeDasharray="4 3" />
      <path d={curve(sumRough, 136, 30)} fill="none" stroke={INK} strokeWidth={1} />
      <text x={S2_X0 + L - 6} y={106} textAnchor="end" fontSize={10.5} fill={MUTED} fontFamily="inherit">
        <tspan fill={BLUE} fontWeight={700}>
          loudness
        </tspan>{' '}
        ·{' '}
        <tspan fill="#6f88d8" fontWeight={700}>
          sharpness
        </tspan>{' '}
        ·{' '}
        <tspan fill={INK} fontWeight={700}>
          roughness
        </tspan>
      </text>
      <Badge2 x={12} y={178} n={3} color={BLUE} />
      <line x1={S2_X0} y1={194.5} x2={S2_X0 + L} y2={194.5} stroke="#c9c9c5" strokeWidth={0.8} />
      {bars}
      {scan > S2_X0 && scan < S2_X0 + L && <line x1={scan} y1={6} x2={scan} y2={196} stroke={BLUE} strokeWidth={1.2} strokeDasharray="4 3" />}
      <text x={ART_W / 2} y={214} textAnchor="middle" fontSize={13} fontWeight={600} fontFamily="inherit">
        <tspan fill={INK}>1 street video + audio</tspan>
        <tspan fill={MUTED}>{'  →  2 psychoacoustic features'}</tspan>
        <tspan fill={BLUE}>{'  →  3 importance → summary'}</tspan>
      </text>
    </g>
  );
};

/* ── Scene: CAV-MAE Sync — matching frames and sounds pulled together ───── */

const CUBE_PAIRS: { c: V3; kind: number; vo: V3; ao: V3 }[] = [
  { c: [-0.5, 0.45, 0.35], kind: 0, vo: [0.9, -0.6, -0.5], ao: [-0.3, -1.0, 0.6] },
  { c: [0.5, 0.1, -0.4], kind: 1, vo: [-0.9, 0.7, 0.7], ao: [0.3, -0.9, 0.9] },
  { c: [0.0, -0.55, 0.5], kind: 2, vo: [-0.6, 1.1, -1.0], ao: [0.7, 1.0, -0.7] },
];
const TETRA: V3[] = [
  [1, 1, 1],
  [-1, -1, 1],
  [-1, 1, -1],
  [1, -1, -1],
];
const TETRA_F = [
  [0, 1, 2],
  [0, 3, 1],
  [0, 2, 3],
  [1, 3, 2],
];

const shapeS = (pen: Pen, at: V3, kind: number, color: string, edge: string, spin: number) => {
  const rot = (v: V3, s: number): V3 => [at[0] + s * (v[0] * Math.cos(spin) + v[2] * Math.sin(spin)), at[1] + s * v[1], at[2] + s * (-v[0] * Math.sin(spin) + v[2] * Math.cos(spin))];
  const st: St = { lit: color, stroke: edge, sw: 0.5 };
  if (kind === 0) pen.dot(at, 0.11, { fill: color });
  else if (kind === 1) solid(pen, TETRA.map((v) => rot(v, 0.1)), TETRA_F, st);
  else solid(pen, boxVerts([-1, -1, -1], [1, 1, 1]).map((v) => rot(v, 0.09)), BOX_F, st);
};

// Pointer steering for the cover cube (eased toward the target in the frame clock).
const steer = { yaw: 0, pitch: 0, ty: 0, tp: 0 };
const drawCube: Draw3 = (t, w, h) => {
  const k = w / 202;
  const cam = orbitCam([0, -0.05, 0], -38 + 16 * Math.sin(t * 0.35) + steer.yaw, 22 + steer.pitch, 3.3, 26, w, h);
  const pen = new Pen(cam);
  const zc = pen.p([0, 0, 0])[2];
  for (let i = 0; i <= 4; i++) {
    const q = -1 + i * 0.5;
    pen.line([[q, -1, -1], [q, -1, 1]], { stroke: '#d2d2ce', sw: 0.8 * k, layer: 0 });
    pen.line([[-1, -1, q], [1, -1, q]], { stroke: '#d2d2ce', sw: 0.8 * k, layer: 0 });
  }
  const C = [-1, 1];
  for (const a of C)
    for (const b of C) {
      for (const [p, q] of [
        [[-1, a, b] as V3, [1, a, b] as V3],
        [[a, -1, b] as V3, [a, 1, b] as V3],
        [[a, b, -1] as V3, [a, b, 1] as V3],
      ]) {
        const back = pen.p(vmul(vadd(p, q), 0.5))[2] > zc;
        pen.line([p, q], back ? { stroke: '#c2c2be', sw: 1 * k, dash: `${3 * k} ${3 * k}`, layer: 0.5 } : { stroke: '#8c8c88', sw: 1.1 * k, layer: 3 });
      }
    }
  const u = t % 7;
  const al = u < 1.2 ? 0 : u < 3.2 ? ease((u - 1.2) / 2) : u < 5.8 ? 1 : ease(1 - (u - 5.8) / 1.2);
  CUBE_PAIRS.forEach((pr) => {
    const vp = vadd(vadd(pr.c, vmul(pr.vo, 1 - al)), vmul(cam.r, -0.15 * al));
    const ap = vadd(vadd(pr.c, vmul(pr.ao, 1 - al)), vmul(cam.r, 0.15 * al));
    shapeS(pen, vp, pr.kind, '#38383c', '#26262a', t * 0.8);
    shapeS(pen, ap, pr.kind, BLUE, '#1f45c4', -t * 0.8);
    if (al < 1) dashS(pen, pen.xy(vp), pen.xy(ap), GRAY_DARK, 1 * k, 0.7 * (1 - al), `${2 * k} ${3 * k}`, 2.5);
    if (al > 0.7) {
      const c = pen.xy(pr.c);
      pen.node(2.6, 0, (key) => (
        <circle key={key} cx={c[0]} cy={c[1]} r={21 * k} fill="none" stroke={GRAY_DARK} strokeWidth={1 * k} strokeDasharray={`${3 * k} ${3 * k}`} opacity={((al - 0.7) / 0.3) * 0.8} />
      ));
    }
  });
  return pen.out();
};

/* ── Scene: reasoning — frames and sound into an MLLM, a chain to an answer ── */

const ROLLOUTS: { a: string; b: string; ans: string; ok: boolean }[] = [
  { a: 'scuba gear in the frame, bubbling in', b: 'the audio → both say diving.', ans: 'B', ok: true },
  { a: 'splashing sounds, could be a pool', b: '→ maybe swimming?', ans: 'C', ok: false },
  { a: 'mask and air tank, muffled breathing', b: 'underwater → diving.', ans: 'B', ok: true },
];

const Typed = ({ x, y, text, n, size, color = INK }: { x: number; y: number; text: string; n: number; size: number; color?: string }) => (
  <text x={x} y={y} fontSize={size} fill={color} fontFamily="inherit">
    {text.slice(0, Math.max(0, Math.floor(n)))}
  </text>
);

const Mono = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <text x={x} y={y} fontSize={10} fill={MUTED} fontFamily="ui-monospace, Menlo, monospace">
    {children}
  </text>
);

const MllmBox = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill="#ffffff" stroke={INK} strokeWidth={1.8} />
    <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK} fontFamily="inherit">
      MLLM
    </text>
  </g>
);

const FlowLine = ({ x1, y1, x2, y2, t, color = GRAY_DARK }: { x1: number; y1: number; x2: number; y2: number; t: number; color?: string }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p1: P2 = [x2 - 6 * Math.cos(a - 0.45), y2 - 6 * Math.sin(a - 0.45)];
  const p2: P2 = [x2 - 6 * Math.cos(a + 0.45), y2 - 6 * Math.sin(a + 0.45)];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.3} strokeDasharray="4 3" strokeDashoffset={-t * 22} />
      <polygon points={pts2([[x2, y2], p1, p2])} fill={color} />
    </g>
  );
};

const Diver = ({ t }: { t: number }) => {
  const bob = 2 * Math.sin(t * 1.6);
  const bubbles: ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const ph = frac(t / 2.4 + i / 5);
    bubbles.push(<circle key={i} cx={86 + 4 * Math.sin(ph * 9 + i)} cy={50 - ph * 40} r={1.6 + 1.6 * ph} fill="none" stroke={BLUE} strokeWidth={1} opacity={1 - ph} />);
  }
  return (
    <g>
      <rect x={8} y={14} width={130} height={76} rx={3} fill="#eef1fb" stroke={INK} strokeWidth={1.4} />
      <path d="M8,26 q16,-5 32,0 t32,0 t32,0 t34,0" fill="none" stroke={BLUE_MID} strokeWidth={1} />
      <path d="M14,88 q10,-10 18,-2 q6,-12 14,-3 q9,-9 16,2 M100,88 q8,-14 16,-4 q6,-6 14,4" fill="#dfe3ee" stroke="#b7bfd6" strokeWidth={0.8} />
      <g transform={`translate(0,${bob}) rotate(-12 70 56)`}>
        <rect x={52} y={47} width={34} height={13} rx={6.5} fill={INK} />
        <rect x={56} y={41} width={18} height={6} rx={3} fill="#9a9aa0" />
        <circle cx={90} cy={52} r={6} fill={INK} />
        <rect x={89} y={48} width={7} height={6} rx={2} fill={BLUE_MID} stroke="#ffffff" strokeWidth={0.8} />
        <path d="M52,50 l-14,-5 l2,8 Z M52,57 l-14,4 l4,6 Z" fill={BLUE} />
      </g>
      {bubbles}
    </g>
  );
};

const drawReason: Draw3 = (t, w) => {
  const k = w / ART_W;
  const T = frac(t / 9) * 9;
  const wave: ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const a = 3 + 12 * Math.abs(Math.sin(i * 0.7 + t * 2.4)) * (0.4 + 0.6 * rand(i));
    wave.push(<rect key={i} x={14 + i * 3} y={124 - a / 2} width={1.8} height={a} rx={0.9} fill={BLUE} />);
  }
  const cards = ROLLOUTS.map((r, i) => {
    const y = 18 + i * 62;
    const n = (T - 0.6 - i * 0.7) * 34;
    const full = r.a.length + r.b.length;
    const done = n > full + 6;
    return (
      <g key={i}>
        <rect x={244} y={y} width={270} height={52} rx={4} fill="#ffffff" stroke={done ? (r.ok ? BLUE : '#c2c2be') : LINE} strokeWidth={done && r.ok ? 1.6 : 1} />
        <Mono x={252} y={y + 13}>
          {'<think>'}
        </Mono>
        <Typed x={252} y={y + 27} text={r.a} n={n} size={11.5} />
        <Typed x={252} y={y + 42} text={r.b} n={n - r.a.length} size={11.5} />
        {done && (
          <g>
            <rect x={470} y={y + 6} width={38} height={18} rx={3} fill={r.ok ? BLUE : '#e6e6e2'} />
            <text x={489} y={y + 19} textAnchor="middle" fontSize={11} fontWeight={700} fill={r.ok ? '#ffffff' : MUTED} fontFamily="inherit">
              {r.ans} {r.ok ? '✓' : '✗'}
            </text>
            <text x={489} y={y + 42} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={r.ok ? BLUE : MUTED} fontFamily="inherit">
              r = {r.ok ? 1 : 0}
            </text>
          </g>
        )}
        <FlowLine x1={218} y1={100} x2={240} y2={y + 26} t={t} />
      </g>
    );
  });
  return (
    <g transform={`scale(${k})`}>
      <text x={8} y={9} fontSize={11} fontWeight={600} fill={INK} fontFamily="inherit">
        video
      </text>
      <Diver t={t} />
      <text x={8} y={104} fontSize={11} fontWeight={600} fill={BLUE} fontFamily="inherit">
        audio
      </text>
      <rect x={8} y={108} width={130} height={32} rx={3} fill={BLUE_SOFT} stroke={BLUE} strokeWidth={1.2} />
      {wave}
      <rect x={8} y={150} width={130} height={40} rx={3} fill="#ffffff" stroke={INK} strokeWidth={1} />
      <text x={14} y={166} fontSize={10.5} fontWeight={600} fill={INK} fontFamily="inherit">
        What is the person doing?
      </text>
      <text x={14} y={181} fontSize={9.5} fill={MUTED} fontFamily="inherit">
        (A) riding (B) diving (C) swim
      </text>
      <FlowLine x1={140} y1={52} x2={164} y2={82} t={t} />
      <FlowLine x1={140} y1={124} x2={164} y2={108} t={t} color={BLUE} />
      <FlowLine x1={140} y1={170} x2={164} y2={118} t={t} />
      <MllmBox x={166} y={72} w={52} h={56} />
      <text x={244} y={10} fontSize={11} fontWeight={600} fill={INK} fontFamily="inherit">
        several reasoning rollouts
      </text>
      {cards}
      <text x={379} y={212} textAnchor="middle" fontSize={12} fontWeight={600} fill={BLUE} fontFamily="inherit">
        GRPO reinforces the chains that reach the answer
      </text>
    </g>
  );
};

/* ── Scene: TTA-Vid — video → CLIP frame selection → reasoning → self-consistency → training ── */

const VID_CLIP = [0.32, 0.5, 0.86, 0.94, 0.4, 0.8];
const VID_ROLL: { f: string; why: string; ans: string; yes: boolean }[] = [
  { f: 'f 3·4·6', why: 'ball drops in', ans: 'Yes', yes: true },
  { f: 'f 2·4·5', why: 'net moves', ans: 'Yes', yes: true },
  { f: 'f 1·2·5', why: 'ball mid-air', ans: 'No', yes: false },
];

// One frame of the clip: a shot arcing into the hoop (local 46 × 38 box).
const ShotFrame = ({ i, on }: { i: number; on: boolean }) => {
  const u = i / 5;
  const bx = 10 + 28 * Math.min(1, u * 1.15);
  const by = u < 0.87 ? 20 - 26 * u * (1 - u) * 2.2 + 8 * u : 13 + (u - 0.87) * 90;
  return (
    <g>
      <rect width={46} height={38} fill="#ffffff" />
      <rect y={31} width={46} height={7} fill="#ececea" />
      <line x1={42} y1={6} x2={42} y2={31} stroke="#9a9a96" strokeWidth={1.2} />
      <rect x={40} y={5} width={2.5} height={10} fill="#b8b8b4" />
      <line x1={33} y1={13} x2={40} y2={13} stroke={INK} strokeWidth={1.4} />
      <path d="M33.5,13 l1.5,5 l3,0 l1.5,-5" fill="none" stroke="#9a9a96" strokeWidth={0.6} />
      <line x1={8} y1={23} x2={8} y2={31} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      <circle cx={8} cy={19.5} r={2.4} fill={INK} />
      <circle cx={bx} cy={by} r={2.6} fill={BLUE} />
      <rect width={46} height={38} fill="none" stroke={on ? BLUE : '#8d8d89'} strokeWidth={on ? 2.2 : 0.9} />
    </g>
  );
};

const drawVideo: Draw3 = (t, w) => {
  const k = w / ART_W;
  const T = frac(t / 9) * 9;
  const frames = VID_CLIP.map((c, i) => {
    const on = c > 0.7;
    const bh = 20 * c;
    return (
      <g key={i}>
        <g transform={`translate(${8 + i * 50},38)`}>
          <ShotFrame i={i} on={on} />
        </g>
        <rect x={8 + i * 50 + 15} y={104 - bh} width={16} height={bh} rx={2} fill={on ? BLUE : '#cfcfcb'} />
      </g>
    );
  });
  const rolls = VID_ROLL.map((r, i) => {
    const y = 26 + i * 40;
    const vis = clamp01((T - 1 - i * 0.8) / 0.4);
    return (
      <g key={i} opacity={vis}>
        <rect x={378} y={y} width={136} height={34} rx={4} fill="#ffffff" stroke={r.yes ? BLUE : '#c2c2be'} strokeWidth={r.yes ? 1.5 : 1} />
        <text x={385} y={y + 13} fontSize={9.5} fill={MUTED} fontFamily="inherit">
          {r.f}: {r.why}
        </text>
        <text x={385} y={y + 27} fontSize={11.5} fontWeight={700} fill={r.yes ? BLUE : MUTED} fontFamily="inherit">
          → {r.ans}
        </text>
        <FlowLine x1={366} y1={72} x2={376} y2={y + 17} t={t} />
      </g>
    );
  });
  const voted = T > 3.8;
  const loop = 'M446,172 C446,200 340,204 340,128';
  const pp = frac(t / 2.2);
  return (
    <g transform={`scale(${k})`}>
      <rect x={8} y={6} width={168} height={22} rx={3} fill="#ffffff" stroke={INK} strokeWidth={1} />
      <text x={16} y={21} fontSize={12} fontWeight={600} fill={INK} fontFamily="inherit">
        Q: Does the shot go in?
      </text>
      {frames}
      <text x={8} y={120} fontSize={10.5} fontWeight={600} fill={MUTED} fontFamily="inherit">
        CLIP relevance → keep the blue frames
      </text>
      <FlowLine x1={305} y1={60} x2={313} y2={60} t={t} color={BLUE} />
      <MllmBox x={315} y={38} w={50} h={70} />
      {rolls}
      <g opacity={voted ? 1 : 0.25}>
        <rect x={378} y={148} width={136} height={24} rx={4} fill={BLUE} />
        <text x={446} y={164} textAnchor="middle" fontSize={12} fontWeight={700} fill="#ffffff" fontFamily="inherit">
          vote: Yes (2 / 3)
        </text>
      </g>
      <path d={loop} fill="none" stroke={BLUE} strokeWidth={1.6} strokeDasharray="5 4" strokeDashoffset={-t * 26} />
      <polygon points="340,111 335.5,122 344.5,122" fill={BLUE} />
      <circle cx={446 - 106 * pp} cy={172 + 30 * Math.sin(pp * Math.PI) - 44 * pp * pp} r={3.5} fill={BLUE} opacity={voted ? 1 : 0} />
      <text x={262} y={168} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={BLUE} fontFamily="inherit">
        train on the vote
      </text>
      <text x={ART_W / 2} y={214} textAnchor="middle" fontSize={12.5} fontWeight={600} fontFamily="inherit">
        <tspan fill={INK}>1 CLIP picks frames</tspan>
        <tspan fill={MUTED}>{'  →  2 reason on subsets  →  3 self-consistency'}</tspan>
        <tspan fill={BLUE}>{'  →  4 train on the vote'}</tspan>
      </text>
    </g>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
 * Page chrome
 * ──────────────────────────────────────────────────────────────────────────── */


/* ────────────────────────────────────────────────────────────────────────────
 * Site scenes: every illustration lives in a 520 × 220 viewBox
 * ──────────────────────────────────────────────────────────────────────────── */

const ART_W = 520;
const ART_H = 220;

const FilmStrip = ({ x, y, w, h: hh }: { x: number; y: number; w: number; h: number }) => {
  const holes: ReactNode[] = [];
  for (let i = 0; i < Math.floor(w / 12); i++) {
    holes.push(<rect x={x + 4 + i * 12} y={y + 3} width={6} height={3.5} rx={0.8} fill="#fff" />);
    holes.push(<rect x={x + 4 + i * 12} y={y + hh - 6.5} width={6} height={3.5} rx={0.8} fill="#fff" />);
  }
  const fw = (w - 16) / 3 - 4;
  const fh = hh - 20;
  const fy = y + 10;
  const cx = (i: number) => x + 8 + i * (fw + 6) + fw / 2;
  const cy = fy + fh / 2;
  const sz = fh * 0.22;
  return (
    <g>
      <rect x={x} y={y} width={w} height={hh} rx={3} fill={INK} />
      {holes}
      {[0, 1, 2].map((i) => (
        <rect x={x + 8 + i * (fw + 6)} y={fy} width={fw} height={fh} rx={2} fill="#fff" />
      ))}
      <circle cx={cx(0)} cy={cy} r={sz} fill={INK} />
      <polygon points={`${cx(1)},${cy - sz} ${cx(1) + sz * 1.1},${cy + sz * 0.9} ${cx(1) - sz * 1.1},${cy + sz * 0.9}`} fill={INK} />
      <rect x={cx(2) - sz} y={cy - sz} width={2 * sz} height={2 * sz} fill={INK} />
    </g>
  );
};

const Trap = ({ x, y, w, h: hh, blue }: { x: number; y: number; w: number; h: number; blue?: boolean }) => (
  <polygon
    points={`${x},${y} ${x + w},${y + hh * 0.22} ${x + w},${y + hh * 0.78} ${x},${y + hh}`}
    fill={blue ? BLUE_SOFT : G_FRONT}
    stroke={blue ? BLUE : EDGE}
    strokeWidth={1.3}
    strokeLinejoin="round"
  />
);

// CAV-MAE Sync: frames and audio segments meet in one shared embedding space.
const drawShared: Draw3 = (t) => (
  <g>
    <FilmStrip x={10} y={30} w={226} h={64} />
    <Spectro x={10} y={116} w={70} h={58} cell={5} rows={6} impacts={[4]} />
    <Spectro x={88} y={116} w={70} h={58} c0={16} cell={5} rows={6} impacts={[24]} />
    <Spectro x={166} y={116} w={70} h={58} c0={32} cell={5} rows={6} impacts={[39]} />
    <circle cx={45} cy={145} r={13} fill="#ffffff" />
    <circle cx={45} cy={145} r={7.5} fill={BLUE} />
    <circle cx={123} cy={145} r={13} fill="#ffffff" />
    <polygon points="123,137 131,151 115,151" fill={BLUE} />
    <circle cx={201} cy={145} r={13} fill="#ffffff" />
    <rect x={194} y={138} width={14} height={14} fill={BLUE} />
    <Trap x={258} y={36} w={46} h={52} />
    <Trap x={258} y={119} w={46} h={52} blue />
    <g transform="translate(318 0)">{drawCube(t, 202, 220)}</g>
  </g>
);

const SCENES: Record<string, { draw: Draw3; still: number; w?: number; h?: number }> = {
  cube: { draw: drawCube, still: 4, w: 202, h: 220 },
  skim: { draw: drawPark, still: PARK_STILL },
  drive: { draw: drawDrive, still: 3.42 },
  summ: { draw: drawSumm, still: 7.2 },
  shared: { draw: drawShared, still: 4 },
  reason: { draw: drawReason, still: 7.4 },
  video: { draw: drawVideo, still: 5.5 },
};

/* ── frame clock: only scenes on screen tick; reduced motion gets one still frame ──
 * A host is any element with data-scene="<name>". Changing that attribute swaps
 * the scene in place (the research timeline does this on hover / click).
 */

const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
type Scene = { draw: Draw3; still: number; w?: number; h?: number };
type Live = { host: HTMLElement; svg: SVGSVGElement; scene: Scene; t0: number; on: boolean };
const live: Live[] = [];

const paint = (l: Live, t: number) => {
  l.svg.innerHTML = render(l.scene.draw(t, l.scene.w ?? ART_W, l.scene.h ?? ART_H));
};

const use = (l: Live, name: string) => {
  const scene = SCENES[name];
  if (!scene) return;
  l.scene = scene;
  l.svg.setAttribute('viewBox', `0 0 ${scene.w ?? ART_W} ${scene.h ?? ART_H}`);
  l.t0 = performance.now() - scene.still * 1000;
  paint(l, scene.still);
};

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const l = live.find((x) => x.svg === e.target);
      if (l) l.on = e.isIntersecting;
    }
  },
  { rootMargin: '80px' },
);

const mo = new MutationObserver((records) => {
  for (const r of records) {
    const l = live.find((x) => x.host === r.target);
    if (l) use(l, l.host.dataset.scene ?? '');
  }
});

document.querySelectorAll<HTMLElement>('[data-scene]').forEach((host) => {
  const scene = SCENES[host.dataset.scene ?? ''];
  if (!scene) return;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${ART_W} ${ART_H}`);
  svg.setAttribute('aria-hidden', 'true');
  host.appendChild(svg);
  const l: Live = { host, svg, scene, t0: 0, on: false };
  live.push(l);
  use(l, host.dataset.scene ?? '');
  io.observe(svg);
  mo.observe(host, { attributes: true, attributeFilter: ['data-scene'] });
});

// The cover cube turns toward the pointer.
document.querySelectorAll<HTMLElement>('[data-steer]').forEach((zone) => {
  zone.addEventListener('pointermove', (e) => {
    const r = zone.getBoundingClientRect();
    steer.ty = ((e.clientX - r.left) / r.width - 0.5) * 80;
    steer.tp = ((e.clientY - r.top) / r.height - 0.5) * -24;
  });
  zone.addEventListener('pointerleave', () => {
    steer.ty = 0;
    steer.tp = 0;
  });
});

let last = 0;
const tick = (now: number) => {
  steer.yaw += (steer.ty - steer.yaw) * 0.08;
  steer.pitch += (steer.tp - steer.pitch) * 0.08;
  // ~40 fps is plenty for line art and keeps the page light.
  if (now - last > 24 && !reduce.matches && !document.hidden) {
    last = now;
    for (const l of live) if (l.on) paint(l, (now - l.t0) / 1000);
  }
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
reduce.addEventListener('change', () => {
  if (reduce.matches) for (const l of live) paint(l, l.scene.still);
});
