// Skärmbilder av alla skärmar, rutor och en strid, för en spelare som kommit en bit: shots/alla-<lang>-<w>-<namn>.png
//   node tools/allaskarmar.mjs [lang] [bredd höjd]      (390 844 och 430 932 enligt grundreglerna)
// Servern och stats fångas och släpps aldrig igenom. Skriver ut fel från sidan, annars «inga fel».
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
fs.mkdirSync('shots', { recursive: true });
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push(m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Brave Otter","rang":3,"streak":4,"inne":true,"idag":null,"lanad":{"namn":"Tamsin","klass":"ranger","niva":6}},{"kod":"555111","namn":"Quiet Heron","rang":1,"streak":0,"inne":false,"idag":null,"lanad":null}]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
const ev = (f, a) => pg.evaluate(f, a);
let n = 0;
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/alla-${lang}-${W}-${String(++n).padStart(2, '0')}-${name}.png` }); };
// en spelare som kommit en bit: rykte 130, guld, hjältar i nivå 4–7
await ev(() => {
  const { S, persist, refreshBoard } = window.__sh;
  S.seen.guide = 99; S.seen.shop11 = 1; S.rep = 130; S.gold = 2450; S.potions = 4;
  S.heroes.forEach((h, i) => { h.lvl = 4 + (i % 4); });
  persist(); refreshBoard();
});
const go = async (s, name) => { await ev((s) => { window.__sh.G.close?.(); window.__sh.G.go(s); }, s); await shot(name); };
await go('guild', 'gille');
await go('heroes', 'hjaltar');
await go('map', 'karta');
await go('shop', 'butik');
await go('friends', 'vanner');
await go('guild', 'gille2');
const modal = async (m, d, name) => {
  await ev(([m, d]) => { const G = window.__sh.G; G.close?.(); G.show(m, d); }, [m, d]);
  await shot(name || m);
};
const hid = await ev(() => window.__sh.S.heroes[0].id);
await modal('hero', { id: hid }, 'hjalte');
await modal('items', { id: hid, s: 'w' }, 'utrustning');
await modal('recruit', {});
await modal('upgrades', {});
await modal('log', {});
await modal('region', { r: 1 });
await modal('lend', {});
await modal('more', {});
await modal('lang', {});
await modal('guide', {});
await modal('daily', {});
await modal('curios', {});
await modal('decor', {});
await modal('ach', {});
await modal('offer', {});
await modal('notis', {});
await ev(() => window.__sh.G.close?.());
// lappen och striden
await ev(() => { const s = window.__sh; s.G.show('quest', { q: s.S.board.notes[2] || s.S.board.notes[0], ids: [], guest: null }); });
await shot('lappen');
const r = await ev(() => window.__sh.G.rects.best);
const tap = async (rr) => { const p = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [rr.x + rr.w / 2, rr.y + rr.h / 2]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(200); };
if (r) { await tap(r); await shot('lappen-grupp'); const s = await ev(() => window.__sh.G.rects.send); if (s) { await tap(s); await pg.waitForTimeout(1800); await shot('strid'); } }
for (let k = 0; k < 40; k++) { const ok = await ev(() => { const B = window.__sh.S.battle; const u = B && B.units.find((x) => x.id === B.cur); return u?.side === 'h' && !!window.__sh.G.rects.cmd1; }); if (ok) break; await pg.waitForTimeout(250); }
const c1 = await ev(() => window.__sh.G.rects.cmd1);
if (c1) { await tap(c1); await shot('strid-fardigheter'); }
console.log(fel.length ? fel.join('\n') : `inga fel (${n} bilder)`);
await br.close(); srv.close();
process.exit(0);
