import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { radeonZoom as R } from './content';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Mid-page zoom (camera-detail pattern): the Radeon card sits pinned, then the view pushes in
 * past the shroud to the chip, lighting ray (cyan) and AI (violet) zones one caption at a time.
 */
export function RadeonZoom() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const s = ref.current!;
    const el = stage.current!;
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const r = s.getBoundingClientRect();
      const total = s.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp(-r.top / total) : 0;
      const z = ease(clamp((p - 0.08) / 0.4));
      el.style.setProperty('--z', z.toFixed(3));
      el.style.setProperty('--rz', (p * 4).toFixed(2));
      const i = Math.min(R.steps.length - 1, Math.max(0, Math.floor((p - 0.2) / 0.18)));
      if (i !== last) {
        last = i;
        setStep(i);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, [reduced]);

  if (reduced)
    return (
      <section aria-labelledby="v2-radeon-title" className="v2-gridbg relative overflow-hidden py-16 sm:py-24">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="v2-kicker">{R.kicker}</p>
            <h2 id="v2-radeon-title" className="v2-display mt-4 text-[clamp(2rem,6vw,3.4rem)]">
              {R.title}
            </h2>
            <Steps />
          </div>
          <div className="relative h-[min(70vw,420px)]" style={{ '--z': '0.5', '--active': 0 } as CSSProperties}>
            <Card step={-1} />
          </div>
        </div>
      </section>
    );

  const cur = R.steps[step];
  return (
    <section ref={ref} aria-labelledby="v2-radeon-title" className="relative h-[240svh]">
      <div ref={stage} className="v2-gridbg sticky top-0 h-[100svh] overflow-hidden [--z:0]">
        <div className="container-x relative z-10 pt-24 sm:pt-28 lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2 lg:pt-0">
          <div className="max-w-md">
            <p className="v2-kicker">{R.kicker}</p>
            <h2 id="v2-radeon-title" className="v2-display mt-4 text-[clamp(1.9rem,6vw,3.2rem)]">
              {R.title}
            </h2>
            <div key={cur.id} aria-hidden className="v2-stage-in mt-6 border-l-2 pl-4" style={{ borderColor: step % 2 ? 'var(--v2-violet)' : 'var(--v2-cyan)' }}>
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--v2-gold-soft)] uppercase">
                0{step + 1} / 0{R.steps.length} · {cur.title}
              </p>
              <p className="mt-2 text-[var(--v2-muted)] sm:text-lg">{cur.line}</p>
            </div>
            <ul className="sr-only">
              {R.steps.map((s) => (
                <li key={s.id}>
                  {s.title}: {s.line}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[52%] overflow-hidden lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[58%] lg:[mask-image:linear-gradient(90deg,transparent,#000_14%)]">
          <Card step={step} />
        </div>
      </div>
    </section>
  );
}

function Steps() {
  return (
    <ul className="mt-6 grid gap-4">
      {R.steps.map((s, i) => (
        <li key={s.id} className="border-l-2 pl-4" style={{ borderColor: i % 2 ? 'var(--v2-violet)' : 'var(--v2-cyan)' }}>
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--v2-gold-soft)] uppercase">{s.title}</p>
          <p className="mt-1 text-[var(--v2-muted)]">{s.line}</p>
        </li>
      ))}
    </ul>
  );
}

/** CSS graphics card: shroud + fans fade as the view pushes into the chip. */
function Card({ step }: { step: number }) {
  const zone = (on: boolean, color: string): CSSProperties => ({
    background: `color-mix(in srgb, ${color} ${on ? 55 : 14}%, transparent)`,
    boxShadow: on ? `0 0 24px ${color}` : 'none',
    transition: 'background-color .4s, box-shadow .4s',
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div
        className="relative aspect-[2.3/1] w-[min(88%,620px)]"
        style={{ transform: 'rotate(calc(var(--rz, 0) * -1deg)) scale(calc(1 + var(--z) * 1.5))', transformOrigin: '50% 50%' }}
      >
        {/* PCB + die (revealed under the shroud) */}
        <div className="absolute inset-[6%] rounded-xl border border-[#2a4a3a] bg-[linear-gradient(145deg,#173326,#0c1b14)]">
          <div className="absolute top-1/2 left-1/2 aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-md border border-white/15 bg-[#121318] p-[6%]">
            <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-[6%]">
              {Array.from({ length: 16 }, (_, i) => {
                const ray = i % 3 === 0;
                const ai = i % 3 === 1;
                const on = (step === 0 && ray) || (step === 1 && ai) || step === 2;
                return <span key={i} className="rounded-[2px]" style={ray ? zone(on, 'var(--v2-cyan)') : ai ? zone(on, 'var(--v2-violet)') : zone(step === 2, 'var(--v2-orange)')} />;
              })}
            </div>
          </div>
          {/* video memory chips */}
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="absolute h-[14%] w-[9%] rounded-sm border border-white/10"
              style={{ left: `${[24, 24, 67, 67][i]}%`, top: `${[22, 64, 22, 64][i]}%`, ...zone(step === 3, 'var(--v2-gold)') }}
            />
          ))}
        </div>
        {/* shroud */}
        <div
          className="absolute inset-0 rounded-2xl border border-white/10"
          style={{ opacity: 'calc(1 - var(--z) * 1.25)', background: 'linear-gradient(160deg,#2b2c33,#121317 60%,#1c1d22)', boxShadow: '0 30px 80px -20px #000' }}
        >
          <span className="absolute inset-x-[4%] top-0 h-[3px] rounded-full" style={{ background: 'var(--v2-rgb)' }} />
          <div className="absolute inset-0 flex items-center justify-around px-[4%]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="relative aspect-square w-[27%] rounded-full border border-white/10 bg-[repeating-conic-gradient(#1a1b20_0_12deg,#2a2b31_12deg_24deg)]">
                <span className="absolute inset-[38%] rounded-full bg-[#0c0d10] ring-1 ring-[var(--v2-orange)]/50" />
              </span>
            ))}
          </div>
          <span className="absolute right-[4%] bottom-[7%] font-display text-[clamp(10px,1.6vw,15px)] font-bold tracking-[0.3em] text-[var(--v2-orange)]">{R.label}</span>
        </div>
      </div>
    </div>
  );
}
