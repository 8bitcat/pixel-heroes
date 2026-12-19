// Tornprovet (rapporten 19 dec, grupp B2): tornet och veckans boss i en riktig webbläsare.
//   node tools/tornprov.mjs [port] [delar]   delar = rutor,torn,vecka (standard alla)   bilder i shots/torn-*.png
// rutor: kartan låst och öppen, veckans boss på sv/de/fi, tornets ruta, lappen för båda lägena.
// torn:  klättrar 12 våningar på Auto (trappan mellan våningarna, salen för varje tiotal) och faller.
// vecka: ett försök på veckans boss (entrén, skademätaren som passerar målet, draken som flyger bort när tiden är ute).
// Inga sidfel får finnas: exit 1 vid pageerror.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const PORT = +(process.argv[2] || 9121), DELAR = (process.argv[3] || 'rutor,torn,vecka').split(',');
fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const errs = [];
let pg = null, lang = 'sv', n = 0;
async function open(l) {
  if (pg) await pg.close();
  lang = l;
  pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true });
  pg.on('pageerror', (e) => errs.push(`[${lang}] ${e.message} @ ${(e.stack || '').split('\n')[1]?.trim()}`));
  await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${l}&notch=1`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
  await pg.evaluate(() => { const { S } = window.__sh; S.seen.guide = 99; S.seen.frost = 1; });
}
const ev = (f, a) => pg.evaluate(f, a);
const shot = async (name, wait = 350) => { await pg.waitForTimeout(wait); await pg.screenshot({ path: path.join(ROOT, `shots/torn-${String(++n).padStart(2, '0')}-${lang}-${name}.png`) }); };
async function tapR(k) {
  const r = await ev((k) => window.__sh.G.rects[k], k); if (!r) throw new Error('ingen ruta ' + k);
  const box = await ev(() => { const r = document.getElementById('game').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  const V = await ev(() => ({ W: window.__sh.V.W, H: window.__sh.V.H }));
  await pg.mouse.click(box.l + (r.x + r.w / 2) * box.w / V.W, box.t + (r.y + r.h / 2) * box.h / V.H); await pg.waitForTimeout(200);
}
const setup = (q, lvl) => ev(([q, lvl]) => {
  const { S } = window.__sh; S.stats.quests = q; S.parties = []; S.battle = null;
  S.heroes.forEach((h) => { h.lvl = lvl; h.hurt = 0; h.train = null; });
  while (S.heroes.length < 3) S.heroes.push({ ...S.heroes[0], id: 900 + S.heroes.length, name: 'Prov' + S.heroes.length });
}, [q, lvl]);

if (DELAR.includes('rutor')) {
  await open('sv');
  await setup(5, 6);
  await ev(() => window.__sh.G.go('map')); await shot('karta-last');
  await tapR('map_boss');
  await shot('karta-last-text', 200);
  await setup(12, 9);
  await ev(() => window.__sh.G.go('map')); await shot('karta-oppen', 900);
  for (const l of ['sv', 'de', 'fi']) {
    if (l !== lang) { await open(l); await setup(12, 9); }
    await ev(() => window.__sh.G.show('veckoboss')); await shot('veckoboss', 600);
  }
  await open('sv'); await setup(12, 9);
  await ev(() => window.__sh.G.show('torn')); await shot('tornet', 600);
  await ev(() => { window.__sh.G.close(); window.__sh.G.show('veckoboss'); }); await pg.waitForTimeout(400);
  await tapR('boss_go');
  await shot('lappen-vecka', 500);
}

console.log(errs.length ? 'SIDFEL:\n' + errs.join('\n') : 'inga sidfel');
await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
