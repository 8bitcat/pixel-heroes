// Skärmbilder av kartan i tre lägen: hemlandet med bara Ängsmarken öppen, hemlandet med allt öppet (uppdragslappar
// och grupper på väg) och Himlaruinernas sida (öppen och låst).
//   node tools/kartbild.mjs <utmapp> <förled> [bredd höjd] [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const ut = process.argv[2] || 'shots', pre = process.argv[3] || 'karta', W = +(process.argv[4] || 390), H = +(process.argv[5] || 844), lang = process.argv[6] || 'sv';
const PORT = 9500 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
fs.mkdirSync(ut, { recursive: true });
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push(m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
const ev = (f, a) => pg.evaluate(f, a);
// prestationsrutorna hinner blinka förbi innan bilden tas (klockan G.t flyttas fram)
const shot = async (name) => { for (let i = 0; i < 8; i++) { await pg.waitForTimeout(200); await ev(() => { window.__sh.G.t += 3; }); } await pg.waitForTimeout(400); await pg.screenshot({ path: `${ut}/${pre}-${name}-${W}.png` }); };
// 1: en ny spelare efter guiden, bara Ängsmarken öppen
await ev(() => { const { S, G, persist, refreshBoard } = window.__sh; S.seen.guide = 99; S.seen.shop11 = 1; S.rep = 8; S.gold = 240; S.stats.quests = 3; persist(); refreshBoard(); G.close?.(); G.mapPage = 'home'; G.go('map'); });
await shot('hem-ny');
await ev(() => { window.__sh.G.mapPage = 'frost'; });
await shot('himmel-last');
// 2: allt öppet, lappar i alla områden, en grupp på väg i hemlandet och en i Himlaruinerna
await ev(async () => {
  const { S, G, persist, refreshBoard, now } = window.__sh, D = await import('/js/data.js');
  S.rep = 520; S.gold = 3450; S.seen.frost = 1; S.board.day = ''; refreshBoard();
  while (S.heroes.length < 6) S.heroes.push({ ...S.heroes[0], id: 'x' + S.heroes.length, cls: ['ranger', 'rogue', 'berserker', 'bard', 'cleric', 'mage'][S.heroes.length % 6], name: 'Prov' + S.heroes.length });
  const base = S.board.notes[0], mk = (r, k, d) => { const qs = D.QUESTS.map((q, i) => [q, i]).filter(([q]) => q[3] === r); return { ...base, id: String(100 + r * 10 + k), r, qi: qs[k % qs.length][1], d, chain: null, fest: null }; };
  S.board.notes = [mk(0, 0, 1), mk(0, 1, 2), mk(0, 3, 4), mk(1, 0, 2), mk(1, 2, 5), mk(2, 1, 3), mk(2, 3, 1), mk(3, 0, 4), mk(3, 2, 2), mk(4, 0, 3), mk(4, 2, 5), mk(4, 5, 1)];
  const t = now(), ids = S.heroes.map((h) => h.id);
  S.parties = [
    { id: 'p1', q: mk(2, 2, 2), heroes: ids.slice(0, 3), guest: null, t0: t - 2.7e5, t1: t + 7.3e5, res: 'ok', seed: 1, paid: true },
    { id: 'p2', q: mk(1, 1, 2), heroes: ids.slice(3, 5), guest: null, t0: t - 7.6e5, t1: t + 2.4e5, res: 'ok', seed: 2, paid: true },
    { id: 'p3', q: mk(4, 3, 2), heroes: ids.slice(5, 6), guest: null, t0: t - 3.5e5, t1: t + 6.5e5, res: 'ok', seed: 3, paid: true },
  ];
  G.mapPage = 'home'; G.go('map'); void persist;
});
await shot('hem-alla');
await ev(() => { window.__sh.G.mapPage = 'frost'; });
await shot('himmel');
// tryckytorna som proven använder
const rects = await ev(() => { const { G } = window.__sh; G.mapPage = 'home'; return new Promise((ok) => setTimeout(() => ok({ sign0: G.rects.sign0, frostsign: G.rects.frostsign }), 300)); });
console.log(JSON.stringify(rects), fel.length ? fel.join('\n') : 'inga fel');
await br.close(); srv.close(); process.exit(0);
