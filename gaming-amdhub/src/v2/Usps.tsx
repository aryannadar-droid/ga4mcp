import { m } from 'framer-motion';
import { fadeUp } from '../lib/motion';
import { usps as U } from './content';

const accents = ['var(--v2-orange)', 'var(--v2-cyan)', 'var(--v2-magenta)', 'var(--v2-violet)', 'var(--v2-cyan)', 'var(--v2-gold)'];

/** Six USPs, one short proof each (placeholders until validated). */
export function Usps() {
  return (
    <section aria-labelledby="v2-usps-title" className="relative py-16 sm:py-24">
      <div className="container-x">
        <p className="v2-kicker">{U.kicker}</p>
        <h2 id="v2-usps-title" className="v2-display mt-4 text-[clamp(2rem,6vw,3.4rem)]">
          {U.title}
        </h2>
        <div className="v2-rule mt-6 max-w-40" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {U.items.map((u, i) => (
            <m.li
              key={u.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-10% 0px' }}
              className="v2-card-rgb relative flex flex-col rounded-2xl border border-[var(--v2-line)] bg-[var(--v2-black-2)] p-6"
            >
              <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--v2-muted)]">
                <b style={{ color: accents[i] }}>0{i + 1}</b> / 0{U.items.length}
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold" style={{ textShadow: `0 0 22px color-mix(in srgb, ${accents[i]} 45%, transparent)` }}>
                {u.title}
              </h3>
              <p className="mt-2 text-[var(--v2-muted)]">{u.line}</p>
              <p className="mt-auto pt-5 font-semibold text-[var(--v2-gold-soft)]">
                <span aria-hidden className="mr-1.5 text-[var(--v2-gold)]">+</span>
                {u.proof}
              </p>
              <p className="mt-1 text-[11px] text-[var(--v2-muted)]">{u.source}</p>
            </m.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
