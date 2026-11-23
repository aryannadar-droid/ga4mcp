import type { CSSProperties, ReactNode } from 'react';
import { chipStory as S } from './content';

/**
 * The processor "skeleton" for the chip story, drawn in CSS 3D (no images, no WebGL):
 *  - `ProcessorRig`: the seven-layer exploded view (heat spreader → contact pins);
 *  - `ChipletRig`: one compute chiplet opened into its five layers.
 * Each layer is a flat plane tilted into the same isometric angle and stacked in screen space,
 * so layers separate straight up and down, like a product exploded view. Explosion is driven
 * by a CSS variable (`--ex` for the processor, `--ce` for the chiplet), sizes by `--u` (1 unit).
 * Labels sit in plain 2D beside each layer with an orange dot and a leader line.
 */

const u = (n: number) => `calc(${n} * var(--u))`;
const TILT = 'rotateX(56deg) rotateZ(var(--rz, -30deg))';

interface Layer {
  id: string;
  /** Exploded / assembled vertical offset, in units (negative = up). */
  y: number;
  y0: number;
  w: number;
  d: number;
  /** Thickness in units (drawn as stacked copies below the top face). */
  h: number;
  edge: string;
  surface: string;
  clip?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function Slab({ l, ev }: { l: Layer; ev: string }) {
  const at = (extra: number) => `translateY(calc((${l.y0 + extra} + ${l.y - l.y0} * var(${ev}) * var(--k, 1)) * var(--u)))`;
  const box: CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: u(300 * l.w),
    height: u(300 * l.d),
    transformOrigin: '0 0',
    clipPath: l.clip,
    borderRadius: l.clip ? undefined : u(5),
  };
  const copies = Math.ceil(l.h / 2);
  return (
    <>
      {Array.from({ length: copies }, (_, i) => copies - i).map((i) => (
        <div key={i} style={{ ...box, background: l.edge, transform: `${at(i * 2)} ${TILT} translate(-50%, -50%)` }} />
      ))}
      <div style={{ ...box, background: l.surface, transform: `${at(0)} ${TILT} translate(-50%, -50%)`, ...l.style }}>{l.children}</div>
    </>
  );
}

/**
 * Deterministic die tiles, drawn as one inline SVG (one element instead of hundreds).
 * `tone(x, y, h)` picks a colour from the tile's position (0–1) and a stable hash.
 */
const svgCache = new Map<string, string>();
function tileSvg(key: string, cols: number, rows: number, tone: (x: number, y: number, h: number) => string, gap: number) {
  const hit = svgCache.get(key);
  if (hit) return hit;
  const c = 10;
  let rects = '';
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const h = ((x * 73 + y * 151 + x * y * 7) % 97) / 97;
      rects += `<rect x="${x * c + gap / 2}" y="${y * c + gap / 2}" width="${c - gap}" height="${c - gap}" rx=".6" fill="${tone(x / (cols - 1), y / (rows - 1), h)}" fill-opacity="${(0.55 + h * 0.45).toFixed(2)}"/>`;
    }
  const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * c} ${rows * c}" preserveAspectRatio="none">${rects}</svg>`)}")`;
  svgCache.set(key, url);
  return url;
}
function Tiles({ id, cols, rows, tone, inset = 6, gap = 1.5 }: { id: string; cols: number; rows: number; tone: (x: number, y: number, h: number) => string; inset?: number; gap?: number }) {
  return <div className="absolute" style={{ inset: u(inset), backgroundImage: tileSvg(id, cols, rows, tone, gap), backgroundSize: '100% 100%' }} />;
}

const pick = (list: string[], h: number) => list[Math.floor(h * list.length) % list.length];
const CCD = ['#ff3dcb', '#b04bff', '#8b5cff', '#ff6a13', '#ff8a3d', '#e0347a'];
const IOD = ['#2ee6ff', '#1aa7b8', '#5b6cff', '#ff8a3d', '#0f6f7a'];
const L3 = ['#ff6a13', '#ff8a3d', '#ffb066', '#e85a10', '#ffa04d'];

/** AM5-style lid outline: notched tabs on every side. */
const LID_CLIP =
  'polygon(9% 0, 91% 0, 91% 6%, 100% 6%, 100% 18%, 94% 18%, 94% 34%, 100% 34%, 100% 66%, 94% 66%, 94% 82%, 100% 82%, 100% 94%, 91% 94%, 91% 100%, 9% 100%, 9% 94%, 0 94%, 0 82%, 6% 82%, 6% 66%, 0 66%, 0 34%, 6% 34%, 6% 18%, 0 18%, 0 6%, 9% 6%)';

const traces = (a: number) =>
  `repeating-linear-gradient(90deg, rgba(255,140,60,${a}) 0 1px, transparent 1px ${u(11)}), repeating-linear-gradient(0deg, rgba(255,140,60,${a * 0.7}) 0 1px, transparent 1px ${u(15)})`;

/** Small surface-mount parts around the edge of the substrate (one inline SVG). */
const SMD = (() => {
  let r = '';
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 13; x++) {
      const inner = x > 2 && x < 10 && y > 2 && y < 10;
      if (inner || (x * 31 + y * 17) % 5 === 0) continue;
      const h = (x + y) % 2 ? 2 : 3;
      r += `<rect x="${4 + x * 7.3}" y="${4 + y * 7.3}" width="3.6" height="${h}" rx=".3" fill="#d9d2c4"/><rect x="${4 + x * 7.3}" y="${4 + y * 7.3}" width=".8" height="${h}" fill="#8d8678"/><rect x="${6.8 + x * 7.3}" y="${4 + y * 7.3}" width=".8" height="${h}" fill="#8d8678"/>`;
    }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">${r}</svg>`)}")`;
})();

const processorLayers: Layer[] = [
  {
    id: 'pins',
    y: 262,
    y0: 16,
    w: 0.86,
    d: 0.86,
    h: 8,
    edge: `radial-gradient(circle, #7a4a16 0 30%, transparent 36%) 0 0 / ${u(11)} ${u(11)}`,
    surface: `radial-gradient(circle, #ffd27a 0 30%, transparent 38%) 0 0 / ${u(11)} ${u(11)}`,
    style: { filter: 'drop-shadow(0 0 6px rgba(255,140,40,.55))' },
  },
  {
    id: 'substrate',
    y: 150,
    y0: 6,
    w: 1,
    d: 1,
    h: 6,
    edge: '#07201a',
    surface: `${SMD} 0 0 / 100% 100%, linear-gradient(145deg, #145240, #0b2c23 60%, #0f3a2e)`,
    style: { boxShadow: 'inset 0 0 0 2px rgba(212,166,74,.55)' },
  },
  {
    id: 'interposer',
    y: 48,
    y0: -1,
    w: 0.8,
    d: 0.8,
    h: 6,
    edge: '#1d120b',
    surface: `${traces(0.2)}, linear-gradient(145deg, #3d2618, #1b110b)`,
    style: { boxShadow: 'inset 0 0 0 1px rgba(255,140,60,.55), 0 0 30px rgba(255,106,19,.35)' },
    children: <div className="absolute" style={{ inset: '22%', border: '1px solid rgba(255,140,60,.35)' }} />,
  },
  {
    id: 'chiplets',
    y: -82,
    y0: -6,
    w: 0.74,
    d: 0.74,
    h: 4,
    edge: '#3a2416',
    surface: '#100d14',
    style: { boxShadow: 'inset 0 0 0 1px rgba(255,170,90,.6), 0 0 40px rgba(255,106,19,.45)' },
    children: (
      <>
        <Tiles id="chiplets" cols={12} rows={12} gap={2} tone={(x, _y, h) => pick(x > 0.6 ? IOD : CCD, h)} />
        <div className="absolute" style={{ inset: 0, opacity: 'var(--pow, 0)', background: 'radial-gradient(circle at 35% 50%, rgba(255,150,60,.85), transparent 70%)', mixBlendMode: 'screen' }} />
      </>
    ),
  },
  {
    id: 'tim',
    y: -200,
    y0: -10,
    w: 0.8,
    d: 0.8,
    h: 2,
    edge: 'rgba(180,170,160,.35)',
    surface: `radial-gradient(circle, rgba(255,255,255,.4) 0 1px, transparent 1.6px) 0 0 / ${u(8)} ${u(8)}, linear-gradient(135deg, rgba(235,228,220,.5), rgba(150,140,132,.35))`,
    style: { boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.35)' },
  },
  {
    id: 'lid',
    y: -315,
    y0: -14,
    w: 0.92,
    d: 0.92,
    h: 10,
    edge: '#6f6b65',
    clip: LID_CLIP,
    surface: 'linear-gradient(135deg, #f0ede8 0%, #b9b5af 30%, #e2ded8 52%, #8f8b85 78%, #cdc9c3 100%)',
    children: (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-[#2b2a2e]" style={{ textShadow: '0 1px 0 rgba(255,255,255,.55)' }}>
        <span className="font-display font-bold" style={{ fontSize: u(40), letterSpacing: '.06em', lineHeight: 1 }}>
          {S.lid.brand}
        </span>
        <span className="font-display font-bold" style={{ fontSize: u(34), letterSpacing: '.18em', lineHeight: 1.1 }}>
          {S.lid.name}
        </span>
        <span className="font-display" style={{ fontSize: u(17), lineHeight: 1.2 }}>
          {S.lid.series}
        </span>
      </div>
    ),
  },
];

const chipletLayers: Layer[] = [
  {
    id: 'base',
    y: 205,
    y0: 10,
    w: 1.05,
    d: 0.72,
    h: 14,
    edge: '#6a635b',
    surface: `radial-gradient(circle, #6b4a2e 0 26%, transparent 32%) 0 0 / ${u(15)} ${u(15)}, linear-gradient(135deg, #d9d3cb, #8e8780 45%, #bdb6ae)`,
  },
  {
    id: 'dielectric',
    y: 100,
    y0: 3,
    w: 1,
    d: 0.68,
    h: 6,
    edge: '#140c07',
    surface: `linear-gradient(rgba(255,140,60,.14) 1px, transparent 1px) 0 0 / ${u(13)} ${u(13)}, linear-gradient(90deg, rgba(255,140,60,.14) 1px, transparent 1px) 0 0 / ${u(13)} ${u(13)}, linear-gradient(145deg, #2a1a10, #120b07)`,
    style: { boxShadow: 'inset 0 0 0 1px rgba(255,140,60,.45)' },
  },
  {
    id: 'interconnect',
    y: -8,
    y0: -2,
    w: 1,
    d: 0.68,
    h: 6,
    edge: '#24160c',
    surface: `${traces(0.32)}, linear-gradient(145deg, #4a2e1a, #21140b)`,
    style: { boxShadow: 'inset 0 0 0 1px rgba(255,150,70,.6), 0 0 30px rgba(255,106,19,.35)' },
    children: <div className="absolute" style={{ inset: '24% 30%', border: '1px solid rgba(255,170,90,.55)' }} />,
  },
  {
    id: 'l3',
    y: -118,
    y0: -7,
    w: 1.02,
    d: 0.7,
    h: 8,
    edge: '#ff8a3d',
    surface: '#3a1a08',
    style: { boxShadow: '0 0 50px rgba(255,106,19,.65), inset 0 0 0 1px rgba(255,200,140,.7)' },
    children: <Tiles id="l3" cols={9} rows={6} gap={2.4} tone={(_x, _y, h) => pick(L3, h)} />,
  },
  {
    id: 'die',
    y: -228,
    y0: -11,
    w: 1,
    d: 0.68,
    h: 4,
    edge: '#2a1a22',
    surface: '#120e16',
    style: { boxShadow: 'inset 0 0 0 1px rgba(255,170,90,.45), 0 0 30px rgba(139,92,255,.35)' },
    children: (
      <>
        <Tiles id="die" cols={16} rows={10} tone={(x, _y, h) => pick(x < 0.3 ? ['#ff3dcb', '#b04bff', '#8b5cff'] : x < 0.72 ? ['#ff6a13', '#e0347a', '#ff8a3d', '#ff3dcb'] : ['#2ee6ff', '#1aa7b8', '#ff8a3d'], h)} inset={5} gap={1.6} />
        <div className="absolute" style={{ inset: 0, opacity: 'var(--pow, 0)', background: 'radial-gradient(circle, rgba(255,160,70,.8), transparent 70%)', mixBlendMode: 'screen' }} />
      </>
    ),
  },
];

/** Where each label's dot sits (x in units from centre, y = exploded layer offset). */
const processorLabels = [
  { id: 'lid', ax: 190, y: -315 },
  { id: 'tim', ax: 170, y: -200 },
  { id: 'chiplets', ax: -20, y: -122 },
  { id: 'io', ax: 112, y: -50 },
  { id: 'interposer', ax: 165, y: 48 },
  { id: 'substrate', ax: 205, y: 150 },
  { id: 'pins', ax: 175, y: 268 },
];
const chipletLabels = [
  { id: 'die', ax: 196, y: -228 },
  { id: 'l3', ax: 200, y: -118 },
  { id: 'interconnect', ax: 196, y: -8 },
  { id: 'dielectric', ax: 196, y: 100 },
  { id: 'base', ax: 206, y: 205 },
];

/** Text column starts this many units right of centre. */
const COL = 330;

function Label({ n, ax, y, title, line, ev }: { n: number; ax: number; y: number; title: string; line: string; ev: string }) {
  return (
    <div
      className="v2-stage-in absolute flex items-center"
      style={{ left: u(ax), top: `calc(${y} * var(--u) * var(--k, 1))`, opacity: `var(${ev})`, transform: 'translateY(-50%)', animationDelay: `${n * 60}ms` }}
    >
      <span className="relative z-10 flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full bg-[var(--v2-orange)] shadow-[0_0_12px_var(--v2-orange)] max-sm:h-4 max-sm:w-4">
        <span className="font-mono text-[9px] font-bold text-black sm:hidden">{n}</span>
      </span>
      <span className="hidden h-px bg-[var(--v2-text)]/45 sm:block" style={{ width: u(COL - ax) }} />
      <span className="hidden w-[min(240px,18vw)] pl-3 sm:block">
        <span className="block text-[15px] leading-tight font-semibold text-[var(--v2-text)]">{title}</span>
        <span className="mt-1 block text-[12.5px] leading-snug text-[var(--v2-muted)]">{line}</span>
      </span>
    </div>
  );
}

/** Warm light under the stack (orange), plus cool light for efficiency (cyan). */
function Underglow({ y }: { y: string }) {
  return (
    <>
      <div className="absolute rounded-[50%]" style={{ left: u(-330), top: y, width: u(660), height: u(260), background: 'radial-gradient(closest-side, rgba(255,106,19,.55), rgba(255,106,19,.12) 60%, transparent)', opacity: 'var(--g-orange, .6)' }} />
      <div className="absolute rounded-[50%]" style={{ left: u(-300), top: y, width: u(600), height: u(240), background: 'radial-gradient(closest-side, rgba(46,230,255,.45), transparent)', opacity: 'var(--g-cyan, 0)' }} />
    </>
  );
}

export function ProcessorRig({ labels }: { labels: boolean }) {
  const text = (id: string) => S.layers.find((l) => l.id === id)!;
  return (
    <div className="absolute top-0 left-0" style={{ perspective: '2200px' }}>
      <Underglow y={`calc((40 + 220 * var(--ex) * var(--k, 1)) * var(--u))`} />
      {processorLayers.map((l) => (
        <Slab key={l.id} l={l} ev="--ex" />
      ))}
      {labels && processorLabels.map((p, i) => <Label key={p.id} n={i + 1} ax={p.ax} y={p.y} title={text(p.id).title} line={text(p.id).line} ev="--ex" />)}
    </div>
  );
}

export function ChipletRig({ labels }: { labels: boolean }) {
  const text = (id: string) => S.chiplet.layers.find((l) => l.id === id)!;
  return (
    <div className="absolute top-0 left-0" style={{ perspective: '2200px' }}>
      <Underglow y={`calc((30 + 170 * var(--ce) * var(--k, 1)) * var(--u))`} />
      {chipletLayers.map((l) => (
        <Slab key={l.id} l={l} ev="--ce" />
      ))}
      {labels && chipletLabels.map((p, i) => <Label key={p.id} n={i + 1} ax={p.ax} y={p.y} title={text(p.id).title} line={text(p.id).line} ev="--ce" />)}
    </div>
  );
}

/** The three chiplet facts (icons drawn inline). */
export function ChipletFacts() {
  const icon = (k: string) =>
    k === 'cores' ? (
      <path d="M7 7h10v10H7zM9 3v4M12 3v4M15 3v4M9 17v4M12 17v4M15 17v4M3 9h4M3 12h4M3 15h4M17 9h4M17 12h4M17 15h4" />
    ) : k === 'cache' ? (
      <path d="M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5" />
    ) : (
      <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
    );
  return (
    <ul className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--v2-orange)]/40 pt-4">
      {S.chiplet.facts.map((f) => (
        <li key={f.icon} className="flex flex-col gap-2 text-sm leading-snug sm:flex-row sm:items-center">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--v2-orange)" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden className="shrink-0">
            {icon(f.icon)}
          </svg>
          {f.text}
        </li>
      ))}
    </ul>
  );
}
