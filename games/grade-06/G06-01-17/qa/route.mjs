// Çözüm yolu boyunca her (seviye, görev, adım) için tüm yasal hedefler görünür mü: node …/qa/route.mjs [w] [h] [baş] [son]
import { spawn } from 'node:child_process'; import path from 'node:path'; import { chromium } from 'playwright';
const [w = 1400, h = 876, from = 0, to = 99] = process.argv.slice(2).map(Number); const port = 4300 + (process.pid % 200);
const srv = spawn(process.execPath, [path.join(import.meta.dirname, 'serve.mjs'), port]); for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } } // sunucu hazır olana kadar
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage();
await p.goto(`http://localhost:${port}/games/G06-01-17/game/index.html?seed=1&mute`, { timeout: 120000 }); await p.waitForFunction(() => window.__G17__?.stats()?.loaded, null, { timeout: 120000 });
const out = await p.evaluate(async ([a0, a1]) => {
  const G = window.__GA__; const hit = (id) => { const el = document.querySelector(`[data-ga-action="${id}"]`); if (!el) return false; const r = el.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('[data-ga-action]') === el; }; // kamera yerleşene kadar en çok 2 sn bekle
  const seen = new Set(); const out = [];
  for (const id of G.structureWitness().routes[0].actions) {
    const s = G.state(); const L = G.legalActions().filter((a) => !a.idle || /^(deco|spot)-/.test(a.id)); const key = `${s.li}/${s.ti}/${s.si}:${[...new Set(L.map((a) => a.type))].join('+')}`;
    if (s.li > a1) break;
    if (s.li >= a0 && !seen.has(key)) { seen.add(key); await new Promise((r) => requestAnimationFrame(r));
      for (const a of L) { for (let k = 0; k < 8 && !hit(a.id); k++) await new Promise((r) => setTimeout(r, 250)); const el = document.querySelector(`[data-ga-action="${a.id}"]`); if (!el) { out.push(`${key} ${a.id} yok`); continue; } el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; const e = document.elementFromPoint(x, y); if (r.width < 47.5 || r.height < 47.5) out.push(`${key} ${a.id} küçük`); if (e?.closest('[data-ga-action]') !== el) out.push(`${key} ${a.id} örtülü: ${e?.dataset.gaAction || e?.className} ${Math.round(x)},${Math.round(y)}`); } }
    G.step(G.legalActions().find((a) => a.id === id));
  } return [seen.size, ...out]; }, [from, to]);
console.log(`${w}×${h}: ${out[0]} durum, ${out.length - 1} sorun`); console.log(out.slice(1).join('\n')); await b.close(); srv.kill(); process.exit(out.length > 1 ? 1 : 0);
