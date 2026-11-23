import { useState } from 'react';
import { builds, catalog, configurator, sellers, type BuildId, type ProductId } from '../content';
import { configFromBuild, decodeConfig, type BuildConfig } from '../lib/buildConfig';
import { getPersona } from '../lib/persona';
import { readStore } from '../lib/storage';
import { buildSummary as B } from './content';
import { sellerHrefV2, trackV2 } from './lib';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Which build to summarise: saved builder build → game-check match → a starting build. */
function currentBuild(): { cfg: BuildConfig; source: string; id: string } {
  const saved = readStore<string>('amdhub.custom-build');
  const cfg = saved ? decodeConfig(saved) : null;
  if (cfg) return { cfg, source: B.sourceSaved, id: 'custom' };
  const match = readStore<{ build: BuildId }>('amdhub.v2.match');
  if (match?.build && builds[match.build]) return { cfg: configFromBuild(match.build), source: B.sourceMatch, id: match.build };
  return { cfg: configFromBuild('a2'), source: B.sourceDefault, id: 'a2' };
}

function summaryHtml(cfg: BuildConfig, source: string) {
  const persona = getPersona();
  const part = (id: string) => (id in catalog ? catalog[id as ProductId] : null);
  const rows: [string, string, string][] = [];
  const links = (id: string) =>
    part(id)
      ? sellers.map((s) => `<a href="${esc(sellerHrefV2(s.id, id as ProductId, persona))}">${esc(s.name)}</a>`).join(' · ')
      : '';
  const cpu = part(cfg.cpu);
  if (cpu) rows.push(['Processor', `${cpu.name}<br><small>${esc(cpu.specs)}</small>`, links(cfg.cpu)]);
  const gpu = part(cfg.gpu);
  rows.push(['Graphics', gpu ? `${gpu.name}<br><small>${esc(gpu.specs)}</small>` : 'Built-in graphics', gpu ? links(cfg.gpu) : '']);
  configurator.extras.filter((e) => cfg.extras[e.id as keyof BuildConfig['extras']]).forEach((e) => rows.push(['Part', esc(e.label), '']));
  rows.push(['Case', `${cfg.dims.h} × ${cfg.dims.w} × ${cfg.dims.d} mm (H × W × D)`, '']);
  const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My AMD build</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#0a0a0b;color:#f3f1ec;max-width:760px;margin:0 auto;padding:32px 16px}h1{margin:0;font-size:28px}h1 b{color:#ff6a13}.src{color:#a8a59e}table{width:100%;border-collapse:collapse;margin-top:24px}td{border-top:1px solid #23242a;padding:12px 8px;vertical-align:top}td:first-child{color:#d4a64a;font-size:12px;text-transform:uppercase;letter-spacing:.12em;width:110px}small{color:#a8a59e}a{color:#f2d58a}.note{margin-top:28px;color:#a8a59e;font-size:13px}@media print{body{background:#fff;color:#111}a{color:#111}}</style></head>
<body><h1>My <b>AMD</b> build</h1><p class="src">${esc(source)} · ${date}</p>
<table>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
<p class="note">${esc(B.disclaimer)}</p><p class="note">gaming.amdhub.in</p></body></html>`;
}

/** "Take your build with you": downloads a one-page HTML summary (works offline, prints well). */
export function BuildSummary() {
  const [done, setDone] = useState(false);
  const download = () => {
    const { cfg, source, id } = currentBuild();
    trackV2('build_save', { section: 'v2_sellers', build_id: id, channel: 'download', build: id, method: 'download' });
    const url = URL.createObjectURL(new Blob([summaryHtml(cfg, source)], { type: 'text/html' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = B.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setDone(true);
  };
  return (
    <div className="v2-card-rgb relative mt-10 flex flex-col gap-5 rounded-2xl border border-[var(--v2-line)] bg-[var(--v2-black-2)] p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="font-display text-xl font-semibold">{B.title}</h3>
        <p className="mt-1 max-w-xl text-sm text-[var(--v2-muted)]">{B.line}</p>
        <p role="status" className="mt-2 text-sm text-[var(--v2-gold-soft)]">
          {done ? B.done : ''}
        </p>
      </div>
      <button type="button" className="btn v2-btn-quiet min-h-12 shrink-0 px-6 text-base" onClick={download}>
        <span aria-hidden>↓</span> {B.cta}
      </button>
    </div>
  );
}
