// Tornprovet (rapporten 19 dec, grupp B2): tornet och veckans boss i en riktig webbläsare.
//   node tools/tornprov.mjs [port] [delar]   delar = rutor,torn,vecka (standard alla)   bilder i shots/torn-*.png
// rutor: kartan låst och öppen (tornet och fanan lockar när det finns försök kvar), veckans boss på sv/de/fi, tornets ruta, lappen för båda lägena.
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
  // a212: tornets fönster lyser och fanorna vajar när det finns försök kvar, stilla när de är slut
  await shot('karta-lockar-2', 130); await shot('karta-lockar-3', 130);
  await ev(() => { const { S } = window.__sh; S.torn.got = [5, 10, 15]; S.vecka.tries = 3; }); await shot('karta-slut', 400);
  await ev(() => { const { S } = window.__sh; S.torn.got = []; S.vecka.tries = 0; });
  for (const l of ['sv', 'de', 'fi']) {
    if (l !== lang) { await open(l); await setup(12, 9); }
    await ev(() => window.__sh.G.show('veckoboss')); await shot('veckoboss', 600);
    if (l === 'de') { await ev(() => { window.__sh.G.close(); window.__sh.G.show('torn'); }); await shot('tornet', 600); }
  }
  await open('sv'); await setup(12, 9);
  await ev(() => window.__sh.G.show('torn')); await shot('tornet', 600);
  await ev(() => { window.__sh.G.close(); window.__sh.G.show('veckoboss'); }); await pg.waitForTimeout(400);
  await tapR('boss_go');
  await shot('lappen-vecka', 500);
}

// en strid i ett läge: rutan → Välj gruppen → Bästa gruppen → Till strid!
async function toBattle(modal, btn) {
  await ev((m) => { window.__sh.G.close(); window.__sh.G.show(m); }, modal); await pg.waitForTimeout(400);
  await tapR(btn); await pg.waitForTimeout(300); await tapR('best'); await tapR('send');
}
const waitB = async (fn, max = 600, a) => { for (let i = 0; i < max; i++) { if (await ev(fn, a).catch(() => false)) return true; await pg.waitForTimeout(100); } return false; };

if (DELAR.includes('torn')) {
  await open('sv'); await setup(12, 14);
  await ev(() => { const { S } = window.__sh; S.seen.autoOn = 1; S.torn = null; });
  await toBattle('torn', 'torn_1');
  await ev(() => { window.__fart = 0; }); await pg.waitForTimeout(300);
  // salen för varje tiotal (bara bilden: våningen byts i uppdraget, striden rörs inte)
  for (const f of [1, 11, 21, 31, 41]) { await ev((f) => { window.__sh.S.battle.q.from = f; }, f); await shot('sal-' + f, 250); }
  await ev(() => { const B = window.__sh.S.battle; B.q.from = 1; B.units.filter((u) => u.side === 'h').forEach((u) => { u.mhp *= 10; u.hp = u.mhp; u.def *= 3; u.atk *= 4; u.mag *= 4; }); window.__fart = 3; });
  // klättringen: bilder när gruppen går upp till våning 2, 5 och 11
  for (const f of [1, 4, 10]) {
    await waitB((n) => { const k = window.__klattring; return k && k.n >= n && k.k < 1.2; }, 3000, f + 1);
    await ev(() => { window.__fart = 0.4; });
    for (let i = 1; i <= 5; i++) await shot(`trappa-${f + 1}-${i}`, 380);
    await ev(() => { window.__fart = 3; });
  }
  await waitB(() => { const B = window.__sh.S.battle; return B && B.wave >= 11; }, 4000);
  await shot('vaning-12', 1500);
  // gruppen orkar inte mer: alla hjältar får 1 liv och inget försvar
  await ev(() => { const B = window.__sh.S.battle; B.units.filter((u) => u.side === 'h').forEach((u) => { u.hp = 1; u.mhp = Math.max(1, Math.round(u.mhp / 10)); u.def = 0; }); });
  await waitB(() => { const B = window.__sh.S.battle; return !B || B.over; }, 3000);
  await ev(() => { window.__fart = 1; });
  await shot('slut', 1600);
  console.log('tornet:', await ev(() => { const B = window.__sh.S.battle; return B ? `${B.over} på våning ${B.q.from + B.wave}` : 'ingen strid'; }));
}

if (DELAR.includes('vecka')) {
  await open('sv'); await setup(12, 10);
  // veckans skada strax under målet, så att mätaren passerar målet i det här försöket
  await ev(() => { const { S } = window.__sh; S.vecka = null; S.seen.autoOn = 1; });
  await ev(() => window.__sh.G.show('veckoboss')); await pg.waitForTimeout(200);
  await ev(() => { const v = window.__sh.S.vecka; v.dmg = Math.max(0, v.goal - 120); v.tries = 1; });
  await toBattle('veckoboss', 'boss_go');
  await ev(() => { const B = window.__sh.S.battle; B.units.filter((u) => u.side === 'h').forEach((u) => { u.mhp *= 8; u.hp = u.mhp; u.def *= 2; u.atk *= 1.3; u.mag *= 1.3; }); });
  await ev(() => { window.__fart = 1; });
  await shot('entre-1', 150); await shot('entre-2', 450); await shot('entre-3', 600); await shot('entre-4', 900);
  await ev(() => { window.__fart = 3; });
  await waitB(() => { const B = window.__sh.S.battle; return B && B.units.some((u) => u.boss && u.mhp - u.hp > 60); });
  await shot('matare', 100);
  await waitB(() => { const B = window.__sh.S.battle, v = window.__sh.S.vecka; const b = B && B.units.find((u) => u.boss); return b && v.dmg + b.mhp - b.hp >= v.goal; }, 900);
  await ev(() => { window.__fart = 1; }); await shot('malet', 500); await shot('malet-2', 700);
  await ev(() => { const B = window.__sh.S.battle; if (B && !B.over) B.turns = Math.max(B.turns, B.q.turns - 6); window.__fart = 3; });   // provet: hoppa fram till de sista turerna
  await waitB(() => { const B = window.__sh.S.battle; return !B || B.turns >= (B.q.turns - 1) || B.over; }, 3000);
  await ev(() => { window.__fart = 1; });
  await waitB(() => { const B = window.__sh.S.battle; return !B || B.over; }, 600);
  await ev(() => { window.__fart = 0.3; });   // bilderna: draken som flyger bort, i slow motion
  const sc = await ev(() => window.__sh.S.battle?.score);
  console.log('veckans boss: score', sc, 'turer', await ev(() => window.__sh.S.battle?.turns));
  for (let i = 1; i <= 9; i++) await shot('bort-' + i, 280);
  await ev(() => { window.__fart = 1; }); await shot('tiden-ute', 900);
}

console.log(errs.length ? 'SIDFEL:\n' + errs.join('\n') : 'inga sidfel');
await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
