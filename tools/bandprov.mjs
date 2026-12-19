// Prov för gillets band (rapporten 19 dec, s205): reglerna (tio par, vilka band en grupp har och vilka den nästan har),
// samma strider med och utan band (globalThis.__NOBAND) så att balansen syns, raden på lappen och rutan med alla band.
// Inga sidfel får finnas. Skärmbilder i iPhone-mått (390×844, skala 3).
//   node tools/bandprov.mjs [utmapp] [port] [antal strider per fall]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';
import { newBattle, autoStep, recLevel } from '../js/battle.js';
import { ITEMS } from '../js/data.js';
import { BANDS, bandsOf, nearBands, bandsWith } from '../js/band.js';

const OUT = path.resolve(process.argv[2] || 'shots/band'), PORT = +(process.argv[3] || 9152), N = +(process.argv[4] || 200);
fs.mkdirSync(OUT, { recursive: true });
const fel = [], ok = [];
const prov = (namn, villkor, extra = '') => { (villkor ? ok : fel).push(namn + (extra ? ' (' + extra + ')' : '')); };

// ---------- 1. reglerna ----------
prov('tio band', BANDS.length === 10);
prov('inget par finns två gånger', new Set(BANDS.map((b) => [b.a, b.b].sort().join('+'))).size === 10);
prov('väktare + präst ger Sköldbandet', bandsOf(['guardian', 'cleric', 'mage']).map((b) => b.id).join() === 'shield');
prov('väktare + präst + bärsärk ger två band', bandsOf(['guardian', 'cleric', 'berserker']).length === 2);
prov('en ensam klass ger inget band', bandsOf(['mage']).length === 0);
prov('nästan-band: magiker + väktare saknar en hjälte till fyra band', nearBands(['mage', 'guardian']).map((b) => b.id).sort().join() === 'shield,spark,storm,wrath', nearBands(['mage', 'guardian']).map((b) => b.id).join());
prov('alla elva klasser har minst ett band', ['guardian', 'mage', 'cleric', 'rogue', 'ranger', 'berserker', 'bard', 'alchemist', 'harpooner', 'shadow', 'tinker'].every((c) => bandsWith(c).length > 0));
prov('varje band har namn och text på två språk', BANDS.every((b) => b.n?.length === 2 && b.d?.length === 2));

// ---------- 2. samma strider med och utan band ----------
const wpn = { guardian: 'blade', mage: 'staff', cleric: 'staff', rogue: 'blade', ranger: 'bow', berserker: 'blade', bard: 'staff', alchemist: 'staff', harpooner: 'bow', shadow: 'blade', tinker: 'bow' };
const arm = { guardian: 'heavy', mage: 'robe', cleric: 'robe', rogue: 'light', ranger: 'light', berserker: 'heavy', bard: 'light', alchemist: 'robe', harpooner: 'light', shadow: 'light', tinker: 'light' };
const gearFor = (cls, t) => t < 0 ? {} : { w: ITEMS.find((i) => i.s === 'w' && i.f === wpn[cls] && i.t === t)?.id || '', a: ITEMS.find((i) => i.s === 'a' && i.f === arm[cls] && i.t === t)?.id || '', t: ITEMS.find((i) => i.s === 't' && i.t === t)?.id || '' };
// svåra fall (fyra nivåer under rekommenderat), där vinsten inte är 100 % och skillnaden syns
function kor(party, r, d, dl) {
  const q = { id: '', r, d, kind: ['slime', 'beast', 'goblin', 'ghost', 'star'][d - 1] };
  const lvl = Math.max(1, recLevel(q) + dl), tier = Math.max(-1, Math.min(4, r - (d <= 2 ? 1 : 0)));
  const hs = party.map((cls, i) => ({ id: i + 1, name: cls, cls, lvl, gear: gearFor(cls, tier) }));
  let win = 0, turns = 0, hp = 0;
  for (let k = 0; k < N; k++) {
    q.id = `${r}${d}-${k}`;
    const B = newBattle(q, hs, null, 1, k * 7919 + 1);
    let g = 0; while (!B.over && g++ < 3000) autoStep(B);
    if (B.over === 'win') { win++; const H = B.units.filter((u) => u.side === 'h'); hp += H.reduce((a, u) => a + u.hp / u.mhp, 0) / H.length; }
    turns += B.turns;
  }
  return { win: win / N, turns: turns / N, hp: hp / Math.max(1, win) };
}
const fall = BANDS.map((b) => [b.id, [b.a, b.b, b.a === 'cleric' || b.b === 'cleric' ? 'ranger' : 'cleric']]).concat([['två: shield+wrath', ['guardian', 'cleric', 'berserker']], ['två: venom+night', ['rogue', 'alchemist', 'shadow']], ['två: storm+spark', ['mage', 'bard', 'tinker']]]);
const rader = [];
let storst = 0;
for (const [namn, party] of fall) {
  for (const [r, d] of [[1, 4], [3, 3]]) {
    globalThis.__NOBAND = true; const a = kor(party, r, d, -4);
    globalThis.__NOBAND = false; const b = kor(party, r, d, -4);
    const dv = (b.win - a.win) * 100; storst = Math.max(storst, dv);
    rader.push(`${namn.padEnd(18)} ${party.join('+').padEnd(28)} r${r} d${d} -4  vinst ${String(Math.round(a.win * 100)).padStart(3)}% → ${String(Math.round(b.win * 100)).padStart(3)}% (${dv >= 0 ? '+' : ''}${dv.toFixed(0)})  turer ${a.turns.toFixed(0)} → ${b.turns.toFixed(0)}  hp kvar ${Math.round(a.hp * 100)}% → ${Math.round(b.hp * 100)}%`);
  }
}
delete globalThis.__NOBAND;
console.log('Samma strider utan och med band (' + N + ' per fall, fyra nivåer under rekommenderat):\n' + rader.join('\n'));
fs.writeFileSync(path.join(OUT, 'balans.txt'), rader.join('\n') + '\n');
prov('inget band höjer vinsten i svåra fall med mer än 12 procentenheter', storst <= 12, 'störst +' + storst.toFixed(0));
const B0 = newBattle({ id: 'x', r: 1, d: 2, kind: 'beast' }, [{ id: 1, cls: 'guardian', lvl: 5, gear: {} }, { id: 2, cls: 'cleric', lvl: 5, gear: {} }], null, 0, 3);
globalThis.__NOBAND = true; const B1 = newBattle({ id: 'x', r: 1, d: 2, kind: 'beast' }, [{ id: 1, cls: 'guardian', lvl: 5, gear: {} }, { id: 2, cls: 'cleric', lvl: 5, gear: {} }], null, 0, 3); delete globalThis.__NOBAND;
const def0 = B0.units.find((u) => u.cls === 'guardian').def, def1 = B1.units.find((u) => u.cls === 'guardian').def;
prov('Sköldbandet ger +10 % försvar i striden', B0.band?.ids?.includes('shield') && Math.abs(def0 / def1 - 1.1) < 0.06, `${def1} → ${def0}`);
prov('striden utan band har inget B.band', !B1.band);

// ---------- 3. lappen och rutan i spelet ----------
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('konsol: ' + m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
const bild = async (namn) => { await pg.waitForTimeout(250); await pg.screenshot({ path: path.join(OUT, namn + '.png') }); };
const tryck = async (key) => {
  const p = await pg.evaluate((key) => { const { G, V } = window.__sh, r = G.rects[key]; if (!r) return null; const b = document.getElementById('game').getBoundingClientRect(), k = b.width / V.W; return { x: b.left + (r.x + r.w / 2) * k, y: b.top + (r.y + r.h / 2) * k }; }, key);
  if (!p) { fel.push('ingen yta ' + key); return false; }
  await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(150); return true;
};
const ids = await pg.evaluate(() => {
  const { S, G, persist } = window.__sh;
  S.seen.guide = 99; S.stats.quests = 12; G.queue.length = 0; G.close();
  const names = ['Bror', 'Alva', 'Tore', 'Vide', 'Saga', 'Ebbe'], cls = ['guardian', 'cleric', 'mage', 'rogue', 'bard', 'berserker'];
  S.heroes = cls.map((c, i) => ({ ...S.heroes[0], id: 800 + i, name: names[i], cls: c, lvl: 8, gear: {}, hp: undefined }));
  for (const h of S.heroes) delete h.hurt;
  persist(); return S.heroes.map((h) => h.id);
});
await pg.waitForTimeout(4000);   // prestationsrutan från uppställningen hinner gå bort
const lapp = async (pick) => pg.evaluate((pick) => { const s = window.__sh; s.G.close(); s.G.show('quest', { q: s.S.board.notes[0], ids: pick, guest: null }); }, pick);
await lapp([]); await pg.waitForTimeout(300);
prov('tom grupp: ingen bandrad', !(await pg.evaluate(() => window.__sh.G.rects.bandrow)));
await lapp([ids[0], ids[1], ids[2]]); await pg.waitForTimeout(400);
prov('väktare + präst + magiker: bandraden syns', !!(await pg.evaluate(() => window.__sh.G.rects.bandrow)));
await bild('1-lappen-ett-band');
await lapp([ids[0], ids[1], ids[5]]); await pg.waitForTimeout(400);
await bild('2-lappen-tva-band');
await lapp([ids[2], ids[3]]); await pg.waitForTimeout(400);
await bild('3-lappen-inga-band');
await lapp([ids[0], ids[1], ids[2]]); await pg.waitForTimeout(300);
await tryck('bandrow'); await pg.waitForTimeout(400);
prov('trycket öppnar rutan med banden', (await pg.evaluate(() => window.__sh.G.modal?.name || window.__sh.G.modal)) === 'bands' || !!(await pg.evaluate(() => window.__sh.G.rects.bandsok)));
await bild('4-rutan-banden');
await tryck('bandsok'); await pg.waitForTimeout(300);
await bild('5-stangd');
// ett sparat spel från förut: lappen fungerar utan något nytt i sparfilen
await br.close(); srv.close?.();

console.log('\nOK (' + ok.length + '):\n  ' + ok.join('\n  '));
if (fel.length) { console.log('\nFEL (' + fel.length + '):\n  ' + fel.join('\n  ')); process.exit(1); }
console.log('\nInga fel. Bilder i ' + OUT);
process.exit(0);
