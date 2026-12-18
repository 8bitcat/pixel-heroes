// Spelar guiden som en ny spelare (grundregel 1c): trycker bara på det guiden pekar på och tar en bild per steg.
// node tools/guideprov.mjs [sv|en]   (bilder i shots/guide-*.png)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = 9900 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
const ev = (f, a) => pg.evaluate(f, a);
const toPage = (lx, ly) => ev(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
const tap = async (lx, ly) => { const p = await toPage(lx, ly); await pg.mouse.click(p[0], p[1]); };
const W = { 0: ['note0'], 1: ['send'], 2: ['cmd0', 'tgt0'], 3: ['cmd1', 'skill0', 'tgt0'], 4: ['cont', 'chest', 'cmd0', 'tgt0'], 5: ['result_ok'], 6: ['recruit'], 7: ['hire0'], 8: ['tab_heroes'], 9: ['tab_map'], 10: ['guide_at'], 11: ['guide_at'], 12: ['guide_at'], 13: ['guide_at'] };   // 10–13: bygget och träningen (m104)
let last = -1, n = 0;
for (let k = 0; k < 400; k++) {
  const g = await ev(() => window.__sh.S.seen.guide | 0);
  if (g >= 99) break;
  // steg 9: först vapnet från första vinsten (hjälten → Byt → Ta på), sedan KARTA
  const gear = g === 9 && await ev(() => { const { S } = window.__sh, h = S.heroes.find((x) => x.id === S.seen.gearHero); return h && !h.gear.w && S.inv.includes(S.seen.gearItem) ? h.id : 0; });
  const r = await ev((names) => { const R = window.__sh.G.rects; for (const nm of names) { const k = nm.endsWith('*') ? Object.keys(R).find((x) => x.startsWith(nm.slice(0, -1))) : nm; if (k && R[k]) return { nm: k, ...R[k] }; } return null; }, gear ? ['equip_sel', 'gear_w', 'hero_' + gear] : W[g] || []);
  if (!r) { await pg.waitForTimeout(250); continue; }
  await pg.waitForTimeout(250);
  await pg.screenshot({ path: `shots/guide-${lang}-${String(++n).padStart(2, '0')}-steg${g}-${r.nm}.png` });
  await tap(r.x + r.w / 2, r.y + r.h / 2);
  await pg.waitForTimeout(500);
  if (g !== last) last = g;
}
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/guide-${lang}-${String(++n).padStart(2, '0')}-klar.png` });
console.log('guide', await ev(() => window.__sh.S.seen.guide), 'tränar', await ev(() => window.__sh.S.heroes.filter((h) => h.train).length), 'nivå', await ev(() => window.__sh.S.heroes.map((h) => h.lvl).join('')), 'bilder', n, errs.length ? errs.join('\n') : 'inga fel');
await br.close(); srv.close(); process.exit(0);
