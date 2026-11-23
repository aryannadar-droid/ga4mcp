import { useState } from 'react';
import { catalog, products, type ProductId } from '../content';
import { formatINR } from '../lib/format';
import { navigate } from '../lib/router';
import { selectedProduct } from '../lib/sellers';
import { anchors, compareV2 as C } from './content';
import { trackV2 } from './lib';

type Tab = (typeof C.tabs)[number];

/**
 * Side-by-side compare: tabs for processors / graphics, two columns on phones and three on
 * desktop, plain words first, full specs on demand, "View sellers" hands off to Find a seller.
 */
export function CompareV2() {
  const [tabId, setTabId] = useState<Tab['id']>('cpu');
  const tab = C.tabs.find((t) => t.id === tabId)!;
  const [picks, setPicks] = useState<Record<string, ProductId[]>>({ cpu: [...C.tabs[0].defaults], gpu: [...C.tabs[1].defaults] });
  const [specs, setSpecs] = useState(false);
  const cols = picks[tabId];

  const report = (list: ProductId[]) =>
    trackV2('compare_view', { section: 'v2_compare', product: list.map((p) => catalog[p].name).join(' | '), compared: list.join(','), build: tabId });

  const choose = (i: number, id: ProductId) => {
    const next = [...cols];
    next[i] = id;
    setPicks({ ...picks, [tabId]: next });
    report(next);
  };

  return (
    <section id="v2-compare" aria-labelledby="v2-compare-title" className="scroll-mt-20 border-t border-[var(--v2-line)] py-16 sm:py-24">
      <div className="container-x">
        <p className="v2-kicker">{C.kicker}</p>
        <h2 id="v2-compare-title" className="v2-display mt-4 text-[clamp(2rem,6vw,3.4rem)]">
          {C.title}
        </h2>
        <p className="mt-3 text-[var(--v2-muted)]">{C.sub}</p>

        <div role="tablist" aria-label={C.title} className="mt-8 inline-flex rounded-full border border-[var(--v2-line)] p-1">
          {C.tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={t.id === tabId}
              onClick={() => {
                setTabId(t.id);
                report(picks[t.id]);
              }}
              className={`min-h-11 rounded-full px-5 text-sm font-semibold transition-colors ${t.id === tabId ? 'bg-[var(--v2-text)] text-[var(--v2-black)]' : 'text-[var(--v2-muted)] hover:text-[var(--v2-text)]'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" aria-label={tab.label} className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
          {cols.map((id, i) => {
            const plain = C.plain[id];
            const price = products.find((p) => p.id === id)?.fromPrice ?? null;
            return (
              <article key={i} className={`v2-card-rgb relative flex min-w-0 flex-col rounded-2xl border border-[var(--v2-line)] bg-[var(--v2-black-2)] p-4 sm:p-6 ${i === 2 ? 'hidden lg:flex' : ''}`}>
                <label className="block">
                  <span className="sr-only">
                    {C.pick} {i + 1}
                  </span>
                  <select
                    value={id}
                    onChange={(e) => choose(i, e.target.value as ProductId)}
                    className="h-11 w-full cursor-pointer truncate rounded-xl border border-[var(--v2-line)] bg-[var(--v2-black)] px-3 text-sm font-semibold text-[var(--v2-text)]"
                  >
                    {tab.products.map((p) => (
                      <option key={p} value={p}>
                        {catalog[p].name}
                      </option>
                    ))}
                  </select>
                </label>
                <dl className="mt-5 grid gap-4 text-sm">
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--v2-muted)] uppercase">{C.rows.line}</dt>
                    <dd className="mt-1 text-[15px] leading-snug">{plain.line}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--v2-muted)] uppercase">{C.rows.bestFor}</dt>
                    <dd className="mt-1 font-semibold text-[var(--v2-gold-soft)]">{plain.bestFor}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--v2-muted)] uppercase">{C.rows.price}</dt>
                    <dd className="mt-1 font-display text-xl font-semibold">{formatINR(price)}</dd>
                  </div>
                  {specs && (
                    <div>
                      <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--v2-muted)] uppercase">{C.rows.specs}</dt>
                      <dd className="mt-1 text-[var(--v2-muted)]">{catalog[id].specs}</dd>
                    </div>
                  )}
                </dl>
                <button
                  type="button"
                  className="btn v2-btn-quiet mt-auto min-h-11 w-full px-3 text-sm"
                  style={{ marginTop: 'max(auto, 1.25rem)' }}
                  onClick={() => {
                    selectedProduct.set(id);
                    navigate(`#${anchors.seller}`);
                  }}
                >
                  {C.sellers}
                </button>
              </article>
            );
          })}
        </div>
        <button type="button" aria-expanded={specs} className="mt-5 text-sm font-semibold text-[var(--v2-gold-soft)] underline-offset-4 hover:underline" onClick={() => setSpecs(!specs)}>
          {specs ? C.hideSpecs : C.seeSpecs} {specs ? '−' : '+'}
        </button>
      </div>
    </section>
  );
}
