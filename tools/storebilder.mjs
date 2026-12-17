// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de,fr,…] [iphone69|iphone65|ipad]   (utan språk: alla 15)
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
// Bilderna: 1 striden med en blixt över alla monster, 2 färdighetslistan i striden, 3 gillesalen, 4 lappen med gruppen och
// monstren, 5 kartan, 6 hjälten med utrustning och färdigheter.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = process.argv[2] ? process.argv[2].split(',') : ALLA;
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 } };
const ENHETER = process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const DAG = '2026-12-14';
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&dag=${DAG}${enh.startsWith('iphone') ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const tapR = async (name) => {
    const p = await ev((k) => { const r = window.__sh.G.rects[k]; if (!r) return null; const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + (r.x + r.w / 2) * b.width / v.W, b.top + (r.y + r.h / 2) * b.height / v.H]; }, name);
    if (!p) return false; await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150); return true;
  };
  // en spelare en bit in: sex hjältar med utrustning, fyra områden öppna, sex dagar i rad, gåvan tagen
  await ev((DAG) => {
    const { S, ST, G } = window.__sh;
    S.heroes = []; S.nextId = 1; S.parties = []; S.log = []; S.battle = null;
    const mk = (cls, lvl, name, skin, hair, gear) => { const h = ST.addHero(cls, lvl, name, { skin, hair }); h.seenLvl = lvl; h.xp = Math.floor(ST.xpNeed(lvl) * 0.6); Object.assign(h.gear, gear); h.done = lvl * 3; return h; };
    mk('guardian', 9, 'Brannock', 0, 2, { w: 'w2a', a: 'a2a', t: 't1b' });
    mk('mage', 9, 'Pip', 1, 5, { w: 'w3b', a: 'a2c', t: 't1a' });
    mk('cleric', 8, 'Sela', 2, 1, { w: 'w2b', a: 'a1c', t: 't2b' });
    mk('rogue', 7, 'Wren', 3, 0, { w: 'w1a', a: 'a2b', t: 't0c' });
    mk('ranger', 6, 'Tamsin', 4, 4, { w: 'w2c', a: 'a1b', t: '' });
    mk('berserker', 5, 'Hrodna', 2, 3, { w: 'w3a', a: 'a1a', t: '' });
    Object.assign(S, { gold: 2480, rep: 260, potions: 4, inv: ['t1b', 'w2a'], up: { board: 1, stable: 1, yard: 1, infirmary: 0, barracks: 1 } });
    Object.assign(S, { gift: { i: 5, last: DAG }, streak: { n: 6, last: DAG, best: 6, freeze: '' }, days: [DAG], sessions: 9, offer: 1, hardWin: true, nick: 'Merry Badger' });
    S.seen = { ...(S.seen || {}), guide: 99, shop11: 1, frost: 1, autoOn: 0 };
    S.stats = { ...S.stats, quests: 41, great: 17, fails: 2, boss: 2, today: { d: DAG, n: 2 } };
    // prestationerna räknas som redan sedda, så att ingen ruta om dem täcker bilderna
    const A = ['first_quest', 'quests_25', 'great_10', 'mistwood', 'saltcoast', 'ashpeaks', 'week_quest', 'boss_1', 'streak_7', 'daily_all']; S.ach = A.slice(); S.seen.ach = A.slice();
    S.board = { day: '', notes: [], refill: [] }; S.qn = 3;
    ST.refreshBoard(); ST.persist(); G.go('guild');
  }, DAG);
  await pg.waitForTimeout(700);
  const mapp = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  let n = 0;
  const bild = async (namn, vanta = 400) => { await pg.waitForTimeout(vanta); n++; await pg.screenshot({ path: path.join(mapp, `${enh}-${namn}.png`) }); };
  // striden: väktaren, magikern och prästen mot ett uppdrag på Vrakkusten
  await ev(() => {
    const { S, ST, G } = window.__sh;
    const q = S.board.notes.filter((x) => !x.chain && x.r === 2)[0] || S.board.notes.filter((x) => !x.chain).sort((a, b) => b.r - a.r)[0];
    q.d = Math.max(q.d, 3);
    ST.startBattle(q, [1, 2, 3], null); G.close?.(); G.go('battle');
  });
  await pg.waitForTimeout(1600);
  // vänta på magikerns tur (andra hjältar anfaller under tiden), kasta sedan första färdigheten på första monstret
  let kastat = false;
  for (let k = 0; k < 60 && !kastat; k++) {
    const st = await ev(() => { const B = window.__sh.S.battle; if (!B || B.over) return 'slut'; const u = B.units.find((x) => x.id === B.cur); if (u?.side !== 'h' || !window.__sh.G.rects.cmd0) return 'vanta'; return u.id; });
    if (process.env.DBG) console.log(k, st);
    if (st === 'slut') break;
    if (st === 'vanta') { await pg.waitForTimeout(200); continue; }
    if (st === 'h2') {
      await tapR('cmd1'); await pg.waitForTimeout(250);
      await bild('2');   // färdighetslistan öppen
      await tapR('skill2'); await pg.waitForTimeout(200);   // kedjegnista: blixt på alla monster
      await tapR('tgt0'); await bild('1', 380);   // formeln i luften
      kastat = true;
    } else { await tapR('cmd0'); await pg.waitForTimeout(150); await tapR('tgt0'); await pg.waitForTimeout(400); }
  }
  if (!kastat) fel.push(`${lang} ${enh}: hann inte kasta formeln`);
  // tillbaka till gillet utan striden
  await ev(() => { const { S, ST, G } = window.__sh; S.battle = null; S.board.refill = []; ST.refreshBoard(); ST.persist(); G.go('guild'); });
  await bild('3', 1200);
  // lappen med en vald grupp: det svåraste uppdraget på tavlan
  await ev(() => { const { S, G } = window.__sh; const q = S.board.notes.filter((x) => !x.chain).sort((a, b) => b.r * 10 + b.d - a.r * 10 - a.d)[0]; G.show('quest', { q, ids: [1, 2, 3], guest: null }); });
  await bild('4', 600);
  // kartan
  await ev(() => { const { G } = window.__sh; G.close?.(); G.modal = null; G.queue && (G.queue.length = 0); G.bark = null; G.mapPage = null; G.go('map'); });
  await bild('5', 1000);
  // hjälten: magikern med utrustning och färdigheter
  await ev(() => { const { G } = window.__sh; G.go('heroes'); G.show('hero', { id: 2 }); });
  await bild('6', 600);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
process.exit(0);
