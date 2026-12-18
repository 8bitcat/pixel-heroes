// Skärmbilder av gränssnittets skärmar och rutor, en bild per skärm med samma namn varje gång (01-gille … 26-toast),
// för att jämföra före och efter när gränssnittet ritas om.
//   node tools/uibilder.mjs <utmapp> [bredd höjd] [lang] [bara: 02,07,…]
// Servern och stats fångas och släpps aldrig igenom. Skriver ut fel från sidan, annars «inga fel».
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const ut = process.argv[2] || 'shots/ui', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), lang = process.argv[5] || 'sv';
const bara = process.argv[6] ? process.argv[6].split(',') : null;
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
fs.mkdirSync(ut, { recursive: true });
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push(m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Brave Otter","rang":3,"streak":4,"inne":true,"idag":null,"lanad":{"namn":"Tamsin","klass":"ranger","niva":6}},{"kod":"555111","namn":"Quiet Heron","rang":1,"streak":0,"inne":false,"idag":null,"lanad":null}]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
const ev = (f, a) => pg.evaluate(f, a);
let n = 0;
const vill = (name) => !bara || bara.includes(name.slice(0, 2));
// toasten (prestationer m.m.) hinner försvinna innan bilden tas: klockan G.t flyttas fram
const shot = async (name, toast) => {
  if (!vill(name)) return;
  if (!toast) for (let i = 0; i < 3; i++) { await pg.waitForTimeout(150); await ev(() => { window.__sh.G.t += 3; }); }
  await pg.waitForTimeout(350); await pg.screenshot({ path: `${ut}/${name}.png` }); n++;
};
// en spelare som kommit en bit: rykte 130, guld, hjältar i nivå 4–7, ett vapen i väskan och ett par kuriosa
await ev(async () => {
  const { S, persist, refreshBoard } = window.__sh, D = await import('/js/data.js');
  S.seen.guide = 99; S.seen.shop11 = 1; S.rep = 130; S.gold = 2450; S.potions = 4; S.stats.quests = 12;
  S.heroes.forEach((h, i) => { h.lvl = 4 + (i % 4); });
  const ids = Object.keys(D.ITEM), vapen = ids.filter((k) => D.ITEM[k].s === 'w').slice(0, 3), rust = ids.filter((k) => D.ITEM[k].s === 'a').slice(0, 2), amu = ids.filter((k) => D.ITEM[k].s === 't').slice(0, 1);
  S.inv = [...vapen, ...rust, ...amu];
  D.CURIOS.slice(0, 3).forEach((cu) => { S.curios[cu.id] = 1; });
  persist(); refreshBoard();
});
const go = async (s, name) => { if (!vill(name)) return; await ev((s) => { window.__sh.G.close?.(); window.__sh.G.go(s); }, s); await shot(name); };
const modal = async (m, d, name) => { if (!vill(name)) return; await ev(([m, d]) => { const G = window.__sh.G; G.close?.(); G.show(m, d); }, [m, d]); await shot(name); };
await go('guild', '01-gille');
await go('heroes', '02-hjaltar');
await go('map', '03-karta');
await go('shop', '04-butik');
if (vill('04b')) { await ev(() => { window.__sh.G.shopTab = 'marknad'; }); await shot('04b-marknad'); await ev(() => { window.__sh.G.shopTab = 'kista'; }); }
await go('friends', '05-vanner');
const hid = await ev(() => window.__sh.S.heroes[0].id);
await modal('hero', { id: hid }, '07-hjalte');
await modal('items', { id: hid, s: 'w' }, '08-utrustning');
await modal('recruit', {}, '09-recruit');
await modal('upgrades', {}, '10-upgrades');
await modal('log', {}, '11-log');
await modal('region', { r: 1 }, '12-region');
if (vill('12')) { await modal('region', { r: 3 }, '12b-region-last'); await modal('region', { r: 0 }, '12c-region-ang'); }
await modal('lend', {}, '13-lend');
await modal('more', {}, '14-more');
await modal('lang', {}, '15-lang');
await modal('guide', {}, '16-guide');
await modal('daily', {}, '17-daily');
await modal('curios', {}, '18-curios');
await modal('decor', {}, '19-decor');
await modal('ach', {}, '20-ach');
await modal('offer', {}, '21-offer');
await modal('notis', {}, '22-notis');
await modal('gift', {}, '25-gava');
await ev(() => window.__sh.G.close?.());
if (vill('26')) { await ev(async () => { const A = await import('/js/app.js'); window.__sh.G.go('guild'); A.say1(document.documentElement.lang === 'en' ? '2 achievements! +150 gold' : '2 prestationer! +150 guld'); }); await shot('26-toast', true); await ev(() => { window.__sh.G.t += 5; }); }
// lappen (tom och med grupp)
if (vill('23') || vill('24') || vill('27')) {
  await ev(() => { const s = window.__sh; s.G.go('guild'); s.G.show('quest', { q: s.S.board.notes[2] || s.S.board.notes[0], ids: [], guest: null }); });
  await shot('23-lappen');
  const tap = async (rr) => { const p = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [rr.x + rr.w / 2, rr.y + rr.h / 2]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(200); };
  const r = await ev(() => window.__sh.G.rects.best);
  if (r) { await tap(r); await shot('24-lappen-grupp'); }
  // striden med kistan: första vågen rensas direkt så att kistan står framme
  if (vill('27')) {
    const s = await ev(() => window.__sh.G.rects.send);
    if (s) { await tap(s); await pg.waitForTimeout(2500); await shot('27-strid', true); }
  }
}
console.log(fel.length ? fel.join('\n') : `inga fel (${n} bilder)`);
await br.close(); srv.close();
process.exit(0);
