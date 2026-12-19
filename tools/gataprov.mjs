// Provar dagens taktikgåta (rapporten s204) i en riktig webbläsare: knappen i salen → rutan med dagens strid → striden på
// Auto (samma frö ger exakt Autos turer, alltså två stjärnor) → resultatrutan → delningsbilden → sju dagar i rad ger en
// dryck. Jämför också gåtan i webbläsaren med gåtan som node räknar fram för samma datum (samma för alla).
// node tools/gataprov.mjs [port] [sv|en]   (bilder i shots/gata-*.png)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.argv[2] || 9162), lang = process.argv[3] || 'sv';
fs.mkdirSync('shots', { recursive: true });
const mem = new Map(); globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const GN = await import('../js/gata.js');
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.addInitScript(() => { window.__delad = []; window.__delaTest = (d) => window.__delad.push(d); });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
let n = 0, fel = 0;
const ok = (v, what) => { console.log((v ? 'OK   ' : 'FEL  ') + what); if (!v) fel++; };
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/gata-${lang}-${String(++n).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const toPage = (lx, ly) => ev(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
const tap = async (lx, ly) => { const p = await toPage(lx, ly); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(180); };
const tapR = async (name) => { const r = await ev((k) => window.__sh.G.rects[k], name); if (!r) throw new Error('ingen ruta ' + name); await tap(r.x + r.w / 2, r.y + r.h / 2); };
const waitTurn = async () => { for (let k = 0; k < 60; k++) { const r = await ev(() => { const B = window.__sh.S.battle; const u = B && B.units.find((x) => x.id === B.cur); return (u?.side === 'h' && !!window.__sh.G.rects.auto) || (B && (B.gn | 0) > 0); }); if (r) return; await pg.waitForTimeout(200); } };
async function playAuto(tag) {
  await waitTurn();
  if (!(await ev(() => window.__sh.S.seen.autoOn))) await tapR('auto');   // Auto står kvar på från förra striden
  for (let k = 0; k < 400; k++) { const over = await ev(() => !window.__sh.S.battle || window.__sh.S.battle.over); if (over) break; await pg.waitForTimeout(200); if (k === 8 && tag) await shot(tag); }
  for (let k = 0; k < 40 && !(await ev(() => !!window.__sh.G.rects.cont)); k++) await pg.waitForTimeout(200);
  await tapR('cont');
  await pg.waitForTimeout(900);
}

// gåtan är stängd för en ny spelare och öppnas efter tre uppdrag
ok(await ev(() => { const s = window.__sh; s.S.seen.guide = 99; s.S.seen.towerNews = 1; s.S.seen.weeklyNews = 1; return !s.G.rects.gata; }), 'ingen gåta för en ny spelare');
await ev(() => { const { S, persist } = window.__sh; S.stats.quests = 5; S.gold = 300; S.potions = 0; persist(); });
await pg.waitForTimeout(500);
await shot('salen');
ok(await ev(() => !!window.__sh.G.rects.gata), 'knappen Dagens taktikgåta syns i salen under gåvan');
await tapR('gata');
await shot('rutan');
ok(await ev(() => window.__sh.G.modal === 'gata'), 'rutan med dagens gåta öppnas');
// samma gåta i webbläsaren och i node för samma datum
const web = await ev(async () => { const m = await import('/js/gata.js'); const st = await import('/js/state.js'); const P = m.puzzle(); return { day: st.today(), q: P.q, heroes: P.heroes.map((h) => [h.name, h.cls, h.lvl]), par2: P.par2, par3: P.par3, seed: P.seed }; });
const P = GN.puzzle(web.day);
const same = JSON.stringify({ q: P.q, heroes: P.heroes.map((h) => [h.name, h.cls, h.lvl]), par2: P.par2, par3: P.par3, seed: P.seed }) === JSON.stringify({ q: web.q, heroes: web.heroes, par2: web.par2, par3: web.par3, seed: web.seed });
ok(same, `samma gåta i webbläsaren och i node (${web.day}: ${web.heroes.map((h) => h[1]).join(', ')}, par ${web.par3}/${web.par2})`);
// striden
await tapR('gata_go');
await pg.waitForTimeout(1200);
await shot('striden');
ok(await ev(() => window.__sh.G.screen === 'battle' && window.__sh.S.battle?.q.mode === 'gata'), 'striden börjar med dagens hjältar');
const ids0 = await ev(() => window.__sh.S.heroes.map((h) => h.id).join(','));
await playAuto('auto');
await shot('resultat');
const e = await ev(() => window.__sh.G.mdata?.e);
ok(await ev(() => window.__sh.G.modal === 'gatares'), 'resultatrutan visas');
ok(e && e.win && e.turns === web.par2 && e.stars === 2, `Auto vinner på exakt par2 turer och får två stjärnor (${e && e.turns} turer, ${e && e.stars} stjärnor)`);
const g1 = await ev(() => window.__sh.S.gold);
ok(e.gold === 100 && g1 >= 400, `första vinsten i dag ger 100 guld (${g1})`);
ok(await ev(() => window.__sh.S.heroes.map((h) => h.id).join(',')) === ids0, 'gillets hjältar är orörda');
// delningsbilden
await tapR('gatares_dela');
await pg.waitForTimeout(400);
const del = await ev(() => window.__delad[0] || null);
ok(!!del && /^data:image\/png/.test(del.url), 'delningsbilden görs');
if (del) fs.writeFileSync(`shots/gata-${lang}-dela.png`, Buffer.from(del.url.split(',')[1], 'base64'));
const dim = await ev(async (u) => { const im = new Image(); im.src = u; await im.decode(); return [im.width, im.height]; }, del?.url || '');
ok(dim[0] === 960 && dim[1] === 1200, `bilden är 120×150 förstorad åtta gånger (${dim.join('×')})`);
// en andra vinst i dag ger inget mer guld, men sju dagar i rad ger en dryck
await ev(() => { const s = window.__sh; const t = new Date(s.now()); t.setDate(t.getDate() - 1); const y = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; Object.assign(s.S.gata, { won: 0, streak: 6, last: y }); s.persist(); });
await tapR('gatares_igen');
await pg.waitForTimeout(1000);
await playAuto('');
const e2 = await ev(() => window.__sh.G.mdata?.e);
ok(e2 && e2.potion === 1 && e2.streak === 7 && (await ev(() => window.__sh.S.potions)) === 1, `sju dagar i rad ger en dryck (svit ${e2 && e2.streak})`);
await shot('vecka');
await ev(() => window.__sh.G.close());
await tapR('gata');
await shot('rutan-klarad');
// gamla sparfiler: utan S.gata går allt som förut
ok(await ev(async () => { const s = window.__sh; const old = s.S.gata; delete s.S.gata; const m = await import('/js/gata.js'); const g = m.gata(); s.S.gata = old; return g.tries === 0 && g.day; }), 'en sparfil utan gåtan fungerar');
console.log(errs.length ? errs.join('\n') : 'inga sidfel');
await br.close(); srv.close();
process.exit(fel || errs.length ? 1 : 0);
