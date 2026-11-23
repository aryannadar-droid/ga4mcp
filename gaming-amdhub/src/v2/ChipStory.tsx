import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { chip3d, hero as lockedHero, sources } from '../content';
import { track } from '../lib/analytics';
import { navigate } from '../lib/router';
import { getLenis } from '../lib/scroll';
import { OfferChip } from '../components/OfferChip';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { anchors, chipStory as S, explainers, heroV2 as H, type StoryStage } from './content';
import { VideoModal } from './VideoModal';
import { ChipletFacts, ChipletRig, ProcessorRig } from './ChipSkeleton';

const loadViewer = () => import('../three/ChipViewerDialog');
const ChipViewerDialog = lazy(loadViewer);

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (a: number, b: number, p: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Scroll windows (0–1 of the pinned scene) where each stage starts. */
const STARTS: [StoryStage, number][] = [
  ['hero', 0],
  ['reveal', 0.1],
  ['inside', 0.2],
  ['zoom', 0.46],
  ['power', 0.72],
  ['efficiency', 0.86],
];
const stageAt = (p: number) => [...STARTS].reverse().find(([, s]) => p >= s)![0];

/**
 * The homepage opener: "You already play on AMD." then, as you scroll, the processor moves to
 * centre and explodes into its seven layers (heat spreader → contact pins). The view then
 * zooms into one compute chiplet, which opens into its own five layers, lights up for power,
 * and the processor re-assembles for efficiency. One pinned scene; scroll writes CSS variables (transform and
 * opacity only), so React re-renders only when the stage changes. Reduced motion gets a
 * static, fully readable version.
 */
export function ChipStory() {
  const reduced = useReducedMotion();
  return reduced ? <StaticStory /> : <ScrubStory />;
}

function ScrubStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<StoryStage>('hero');

  useEffect(() => {
    const section = sectionRef.current!;
    const el = stageRef.current!;
    let raf = 0;
    let last: StoryStage = 'hero';
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp(-r.top / total) : 0;
      const c = ease(seg(0.05, 0.18, p));
      const ex = ease(seg(0.2, 0.33, p)) * (1 - ease(seg(0.62, 0.7, p)));
      const z = ease(seg(0.44, 0.52, p)) * (1 - ease(seg(0.84, 0.9, p)));
      const ce = ease(seg(0.5, 0.6, p)) * (1 - ease(seg(0.72, 0.8, p)));
      const pow = ease(seg(0.72, 0.8, p)) * (1 - ease(seg(0.86, 0.9, p)));
      const eff = ease(seg(0.88, 0.95, p));
      const v: Record<string, string> = {
        '--p': p.toFixed(4),
        '--hero-out': ease(seg(0.03, 0.12, p)).toFixed(3),
        '--c': c.toFixed(3),
        '--ex': ex.toFixed(3),
        '--z': z.toFixed(3),
        '--ce': ce.toFixed(3),
        '--pow': pow.toFixed(3),
        '--eff': eff.toFixed(3),
        '--rz': `${(-34 + 12 * p).toFixed(2)}deg`,
        '--g-orange': Math.max(1 - eff, 0.3).toFixed(3),
        '--g-violet': (ex * (1 - z) * 0.7).toFixed(3),
        '--g-cyan': Math.max(eff, z * (1 - pow) * 0.35).toFixed(3),
      };
      for (const k in v) el.style.setProperty(k, v[k]);
      const st = stageAt(p);
      if (st !== last) {
        last = st;
        setStage(st);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  /** Jump to a stage (rail dots, "skip"). */
  const jump = (to: StoryStage | 'end') => {
    const section = sectionRef.current!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const total = section.offsetHeight - window.innerHeight;
    const y = to === 'end' ? top + section.offsetHeight - 70 : top + total * (STARTS.find(([s]) => s === to)![1] + 0.02);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const idx = S.stages.findIndex((s) => s.id === stage);
  const cur = idx >= 0 ? S.stages[idx] : null;

  return (
    <section ref={sectionRef} aria-labelledby="v2-hero-title" data-story className="relative h-[430svh] lg:h-[470vh]">
      <div
        ref={stageRef}
        className="v2-gridbg sticky top-0 h-[100svh] overflow-hidden [--u:min(.6px,.07svh)] [--k:.8] [--s0:.62] [--x0:0px] [--xc:0px] [--y0:30svh] [--yc:20svh] sm:[--u:min(.8px,.09svh)] sm:[--k:1] lg:[--u:min(1px,.1svh)] lg:[--s0:.9] lg:[--x0:14vw] lg:[--xc:3vw] lg:[--y0:4svh] lg:[--yc:3svh]"
      >
        <Glows />
        {/* the skeleton: processor (exploded view) and one compute chiplet (expanded view) */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2"
          style={{ transform: 'translate(calc(var(--x0) + (var(--xc) - var(--x0)) * var(--c)), calc(var(--y0) + (var(--yc) - var(--y0)) * var(--c))) scale(calc(var(--s0) + (1 - var(--s0)) * var(--c)))' }}
        >
          <div className="absolute top-0 left-0" style={{ opacity: 'calc(1 - var(--z))', transform: 'scale(calc(1 + var(--z) * .6))' }}>
            <ProcessorRig labels={stage === 'inside'} />
          </div>
          <div className="absolute top-0 left-0" style={{ opacity: 'var(--z)', transform: 'scale(calc(.7 + var(--z) * .3))' }}>
            {/* mounted once the story starts, so it costs nothing on first load */}
            {stage !== 'hero' && <ChipletRig labels={stage === 'zoom'} />}
          </div>
        </div>

        {/* hero copy (frame 0): fades away as the story begins */}
        <div
          className="absolute inset-x-0 top-0 z-10 pt-24 sm:pt-28 lg:top-1/2 lg:-translate-y-1/2 lg:pt-0"
          style={{ opacity: 'calc(1 - var(--hero-out))', transform: 'translateY(calc(var(--hero-out) * -40px))', pointerEvents: stage === 'hero' ? 'auto' : 'none' }}
          aria-hidden={stage !== 'hero' ? true : undefined}
        >
          <div className="container-x">
            <div className="max-w-xl lg:max-w-[560px]">
              <HeroCopy compact />
            </div>
          </div>
        </div>
        <ul data-hero-tags className="pointer-events-none absolute top-1/2 right-[4vw] hidden w-[300px] -translate-y-1/2 flex-col gap-3 lg:flex" style={{ opacity: 'calc(1 - var(--hero-out))' }}>
          {H.tags.map((t, i) => (
            <li
              key={t.title}
              className="v2-float self-end rounded-2xl border bg-[var(--v2-black-2)]/85 px-4 py-2.5 backdrop-blur"
              style={{ animationDelay: `${i * 0.8}s`, borderColor: 'color-mix(in srgb, var(--v2-gold) 35%, transparent)', marginRight: `${[0, 120, 30][i]}px`, marginTop: `${[0, 150, 150][i]}px` }}
            >
              <span className="text-sm font-semibold text-[var(--v2-gold-soft)]">{t.title}</span>
              <span className="text-sm text-[var(--v2-muted)]"> · {t.line}</span>
            </li>
          ))}
        </ul>

        {/* stage caption: only the active one is rendered (screen readers get the full list below) */}
        {cur && (
          <div key={cur.id} aria-hidden className="v2-stage-in absolute inset-x-0 top-0 z-10 pt-24 sm:pt-28 lg:top-1/2 lg:-translate-y-1/2 lg:pt-0">
            <div className="container-x">
              <div className="max-w-md">
                <p className="v2-kicker">
                  <b>0{idx + 1}</b> / 0{S.stages.length} · {cur.kicker}
                </p>
                <p className="v2-display v2-neon mt-4 text-[clamp(2rem,7.2vw,3.6rem)]">{cur.title}</p>
                <p className="mt-3 max-w-sm text-[var(--v2-muted)] sm:text-lg">{cur.line}</p>
                {cur.id === 'reveal' && (
                  <ul className="mt-5 flex flex-wrap gap-2 lg:hidden">
                    {H.tags.map((t) => (
                      <li key={t.title} className="rounded-full border px-3 py-1.5 text-xs" style={{ borderColor: 'color-mix(in srgb, var(--v2-gold) 35%, transparent)' }}>
                        <span className="font-semibold text-[var(--v2-gold-soft)]">{t.title}</span> · {t.line}
                      </li>
                    ))}
                  </ul>
                )}
                {(cur.id === 'inside' || cur.id === 'zoom') && (
                  <ol className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 sm:hidden">
                    {(cur.id === 'inside' ? S.layers : S.chiplet.layers).map((l, i) => (
                      <li key={l.id} className="flex items-center gap-2 text-[13px]">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--v2-orange)] font-mono text-[9px] font-bold text-black">{i + 1}</span>
                        {l.title}
                      </li>
                    ))}
                  </ol>
                )}
                {cur.id === 'zoom' && (
                  <div className="hidden sm:block">
                    <ChipletFacts />
                  </div>
                )}
                {(cur.id === 'power' || cur.id === 'efficiency') && <Stats items={cur.id === 'power' ? S.power : S.efficiency} />}
                {cur.id === 'efficiency' && (
                  <button type="button" className="btn v2-btn-act pointer-events-auto mt-6 min-h-12 px-6 text-base" onClick={() => navigate(`#${anchors.check}`)} tabIndex={-1}>
                    {S.cta}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* stage rail: where you are, and a way to jump */}
        <nav aria-label="Chip story" className="absolute top-1/2 right-3 z-20 flex -translate-y-1/2 flex-col items-end gap-2.5 sm:right-6">
          {S.stages.map((s, i) => (
            <button key={s.id} type="button" onClick={() => jump(s.id)} className="group flex items-center gap-2 py-1" aria-current={s.id === stage ? 'step' : undefined}>
              <span className="hidden font-mono text-[10px] tracking-[0.14em] text-[var(--v2-muted)] uppercase opacity-0 transition-opacity group-hover:opacity-100 lg:inline">{s.kicker}</span>
              <span
                className="block h-2 rounded-full transition-[transform,background-color] duration-300"
                style={{ width: 8, transform: s.id === stage ? 'scaleY(2.6)' : 'none', background: i <= idx ? 'var(--v2-gold-soft)' : 'var(--v2-line)' }}
              />
              <span className="sr-only">{`Go to ${s.kicker}`}</span>
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-between px-4 sm:px-8">
          <span className="v2-kicker text-[11px]" style={{ opacity: 'calc(1 - var(--hero-out))' }}>
            {S.scrollHint}
          </span>
          <button type="button" className="font-mono text-[11px] tracking-[0.14em] text-[var(--v2-muted)] uppercase underline-offset-4 hover:text-[var(--v2-text)] hover:underline" onClick={() => jump('end')}>
            Skip the story ↓
          </button>
        </div>
      </div>
      <StoryForScreenReaders />
    </section>
  );
}

/** Coloured light behind the chip: orange (hero/power), violet (inside), cyan (cache/efficiency). */
function Glows() {
  const g = (color: string, v: string, pos: string) => (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: `var(${v})`, background: `radial-gradient(38% 42% at ${pos}, color-mix(in srgb, ${color} 34%, transparent), transparent 70%)` }} />
  );
  return (
    <>
      {g('var(--v2-orange)', '--g-orange', '62% 58%')}
      {g('var(--v2-violet)', '--g-violet', '60% 52%')}
      {g('var(--v2-cyan)', '--g-cyan', '62% 46%')}
    </>
  );
}

function Stats({ items }: { items: { value: string; label: string; source: string }[] }) {
  return (
    <ul className="mt-6 grid gap-3">
      {items.map((s) => (
        <li key={s.label} className="flex items-baseline gap-3 border-l-2 border-[var(--v2-gold)] pl-3">
          <span className="v2-display shrink-0 text-2xl text-[var(--v2-gold-soft)] sm:text-3xl">{s.value}</span>
          <span className="text-sm text-[var(--v2-muted)]">
            {s.label} <span className="text-[11px]">· {s.source}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Hero copy shared by the pinned and static versions (all merged hero features live here). */
function HeroCopy({ compact = false }: { compact?: boolean }) {
  const [story, setStory] = useState(false);
  const [viewer, setViewer] = useState(false);
  const words = H.headline.split(' ');
  const footnote = sources.findIndex((s) => s.id === lockedHero.footnoteId) + 1;
  return (
    <>
      <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-[var(--v2-gold-soft)] uppercase sm:mb-5">{H.eyebrow}</p>
      <h1 id="v2-hero-title" className="v2-display fade-reveal text-[clamp(2.7rem,11vw,6rem)]">
        {words.map((w, i) => {
          const accent = w.replace(/[^\w]/g, '') === H.accent;
          return (
            <span key={i}>
              {accent ? (
                <>
                  <span className="text-[var(--v2-orange)]" style={{ textShadow: '0 0 30px color-mix(in srgb, var(--v2-orange) 45%, transparent)' }}>
                    {w.replace(/[^\w]/g, '')}
                  </span>
                  {w.replace(/\w/g, '')}
                </>
              ) : (
                w
              )}
              {i < words.length - 1 && ' '}
            </span>
          );
        })}
      </h1>
      <p className={`mt-5 max-w-xl leading-relaxed text-[var(--v2-muted)] ${compact ? 'text-base sm:text-lg' : 'text-lg'}`}>
        {H.sub}
        <sup className="ml-0.5">
          <a href={`#src-${lockedHero.footnoteId}`} className="text-[var(--v2-gold-soft)] underline-offset-2 hover:underline" aria-label={`Source ${footnote}`}>
            {footnote}
          </a>
        </sup>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button id="v2-hero-cta" type="button" className="btn v2-btn-act min-h-12 px-6 text-base" onClick={() => navigate(`#${anchors.check}`)}>
          {H.primary}
        </button>
        <button type="button" aria-haspopup="dialog" className="btn v2-btn-quiet min-h-12 px-6 text-base" onClick={() => setStory(true)}>
          <span aria-hidden>▶</span> {H.secondary}
        </button>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <OfferChip />
        <button
          type="button"
          aria-haspopup="dialog"
          className="btn v2-btn-quiet min-h-10 px-4 text-sm"
          onPointerEnter={loadViewer}
          onFocus={loadViewer}
          onClick={() => {
            setViewer(true);
            track('view_3d', { section: 'hero', product: 'chip' });
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" />
            <path d="M4 7.4l8 4.6 8-4.6M12 12v9.2" />
          </svg>
          {chip3d.open}
        </button>
      </div>
      <p className="mt-3 text-xs text-[var(--v2-muted)]">
        <sup>{footnote}</sup> {sources[footnote - 1]?.text}
      </p>
      {story && <VideoModal id={explainers.story.id} title={explainers.story.title} src={explainers.story.src} onClose={() => setStory(false)} />}
      {viewer && (
        <Suspense
          fallback={
            <div role="status" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 text-sm">
              {chip3d.loading}
            </div>
          }
        >
          <ChipViewerDialog onClose={() => setViewer(false)} />
        </Suspense>
      )}
    </>
  );
}

/** Full story as text for screen readers (the pinned captions are visual). */
function StoryForScreenReaders() {
  return (
    <div className="sr-only">
      {S.stages.map((s) => (
        <div key={s.id}>
          <h2>{s.title}</h2>
          <p>{s.line}</p>
          {(s.id === 'inside' || s.id === 'zoom') && (
            <ul>
              {(s.id === 'inside' ? S.layers : S.chiplet.layers).map((l) => (
                <li key={l.id}>
                  {l.title}: {l.line}
                </li>
              ))}
            </ul>
          )}
          {(s.id === 'power' || s.id === 'efficiency') && (
            <ul>
              {(s.id === 'power' ? S.power : S.efficiency).map((x) => (
                <li key={x.label}>
                  {x.value} {x.label} ({x.source})
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

/** Reduced motion: same story, laid out as readable blocks. Nothing pinned, nothing scrubbed. */
function StaticStory() {
  const vars = { '--ex': '1', '--ce': '1', '--z': '0', '--pow': '0', '--k': '1', '--rz': '-30deg', '--g-orange': '0.6', '--g-violet': '0.4', '--g-cyan': '0' } as CSSProperties;
  const inside = S.stages.find((x) => x.id === 'inside')!;
  const zoom = S.stages.find((x) => x.id === 'zoom')!;
  const rig = 'relative h-[calc(720*var(--u))] [--u:min(.62px,.16vw)] sm:[--u:.8px] lg:[--u:.9px]';
  return (
    <section aria-labelledby="v2-hero-title" className="relative">
      <div className="container-x pt-28 pb-12 sm:pt-32">
        <div className="max-w-xl">
          <HeroCopy />
        </div>
      </div>
      <div className="v2-gridbg relative overflow-hidden py-14" style={vars}>
        <div className="container-x relative">
          <h2 className="v2-display text-3xl sm:text-4xl">{inside.title}</h2>
          <p className="mt-2 max-w-xl text-[var(--v2-muted)]">{inside.line}</p>
          <div className={rig} aria-hidden>
            <div className="absolute top-1/2 left-[42%] sm:left-[34%]">
              <ProcessorRig labels />
            </div>
          </div>
          <ol className="mt-6 grid gap-3 sm:hidden">
            {S.layers.map((l, i) => (
              <li key={l.id}>
                <span className="font-semibold">{i + 1}. {l.title}</span>
                <span className="block text-sm text-[var(--v2-muted)]">{l.line}</span>
              </li>
            ))}
          </ol>
          <h2 className="v2-display mt-14 text-3xl sm:text-4xl">{zoom.title}</h2>
          <p className="mt-2 max-w-xl text-[var(--v2-muted)]">{zoom.line}</p>
          <ChipletFacts />
          <div className={rig} aria-hidden>
            <div className="absolute top-1/2 left-[42%] sm:left-[34%]">
              <ChipletRig labels />
            </div>
          </div>
          <ol className="mt-6 grid gap-3 sm:hidden">
            {S.chiplet.layers.map((l, i) => (
              <li key={l.id}>
                <span className="font-semibold">{i + 1}. {l.title}</span>
                <span className="block text-sm text-[var(--v2-muted)]">{l.line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="container-x relative mt-14 grid gap-8 md:grid-cols-2">
          {(['power', 'efficiency'] as const).map((id) => {
            const st = S.stages.find((x) => x.id === id)!;
            return (
              <div key={id}>
                <p className="v2-kicker">{st.kicker}</p>
                <h3 className="v2-display mt-3 text-3xl">{st.title}</h3>
                <Stats items={id === 'power' ? S.power : S.efficiency} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
