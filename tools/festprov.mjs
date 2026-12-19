// Provar de fyra festerna (rapporten s208). Först reglerna i node (inbyggda datum, serverdatum, gamla serverdatum),
// sedan spelet i en webbläsare med ?dag=: Vårfesten utan server, Midsommarnatten flyttad av servern, Skördefesten,
// Lyktfesten via /handelse och en dag utan fest. Festlappen spelas till slut (finishBattle), fanan och husdjuret delas ut.
// node tools/festprov.mjs [port] [sv|en]   (bilder i shots/fest-*.png)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.argv[2] || 9163), lang = process.argv[3] || 'sv';
fs.mkdirSync('shots', { recursive: true });
let fel = 0, n = 0;
const ok = (v, what) => { console.log((v ? 'OK   ' : 'FEL  ') + what); if (!v) fel++; };

// ---------- reglerna i node ----------
const FE = await import('../js/fester.js');
const on = (d) => (FE.festOn(d) || {}).id || '';
ok(on('2026-12-19') === '' && on('2026-12-20') === 'lyktfest' && on('2027-01-10') === 'lyktfest' && on('2027-01-11') === '', 'Lyktfesten 20/12–10/1 över nyår (inbyggt)');
ok(on('2027-03-20') === 'varfest' && on('2027-04-02') === 'varfest' && on('2027-04-03') === '', 'Vårfesten 20/3–2/4');
ok(on('2027-06-18') === 'midsommar' && on('2027-06-28') === 'midsommar' && on('2027-06-29') === '', 'Midsommarnatten 18/6–28/6');
ok(on('2027-09-22') === 'skord' && on('2027-10-05') === 'skord' && on('2031-09-30') === 'skord', 'Skördefesten 22/9–5/10, varje år');
FE.setFestList([{ id: 'midsommar', start: '2027-06-25', end: '2027-07-03' }, { id: 'okand', start: '2027-01-01', end: '2027-01-02' }, { id: 'varfest', start: 'trasig', end: '2027-04-01' }]);
ok(on('2027-06-20') === '' && on('2027-07-01') === 'midsommar' && on('2027-03-21') === 'varfest', 'serverns datum gäller, okända och trasiga hoppas över');
ok(on('2028-06-20') === 'midsommar', 'ett serverdatum som har passerat stänger inte nästa års fest');
FE.clearFestList();
ok((FE.festNext('2026-12-19') || {}).f?.id === 'lyktfest' && (FE.festNext('2027-01-11') || {}).f?.id === 'varfest', 'nästa fest räknas fram');

// ---------- spelet ----------
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const errs = [];
async function open(dag, fester, handelse) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(dag + ' ' + m.text()); });
  pg.on('pageerror', (e) => errs.push(dag + ' PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  await pg.route('**/pixelheroes.8bitcat.io/fester', (r) => (fester ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ fester }) }) : r.fulfill({ status: 404, body: '{"ok":false}' })));
  await pg.route('**/pixelheroes.8bitcat.io/handelse', (r) => (handelse ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(handelse) }) : r.abort()));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=${dag}`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  await pg.evaluate(() => { const { S, ST, persist } = window.__sh; S.seen.guide = 99; S.seen.towerNews = 1; S.seen.weeklyNews = 1; S.seen.buildTip = 3; S.stats.quests = 6; S.gold = 500; if (S.heroes.length < 3) ST.addHero('rogue', 3, 'Wren'); persist(); });
  await pg.waitForTimeout(1500);   // svaren från servern hinner fram
  const ev = (f, a) => pg.evaluate(f, a);
  const shot = async (name) => { await pg.waitForTimeout(400); await pg.screenshot({ path: `shots/fest-${lang}-${String(++n).padStart(2, '0')}-${name}.png` }); };
  return { pg, ev, shot };
}
// spelar dagens festlapp till slut (vinst) och svarar med resultatet
const playNote = (ev) => ev(() => {
  const { S, ST } = window.__sh;
  const q = ST.festNote(); if (!q) return null;
  const B = ST.startBattle(q, ST.homeHeroes().slice(0, 3).map((h) => h.id)); if (!B) return null;
  B.units.filter((u) => u.side === 'm').forEach((u) => { u.ko = true; u.hp = 0; }); B.over = 'win';
  const e = ST.finishBattle(); S.parties.length = 0; return { festN: e.festN, festId: e.festId, f: S.fest.f, n: S.fest.n, title: q.festId };
});

// 1) Vårfesten utan svar från servern (inbyggda datum)
{
  const { pg, ev, shot } = await open('2027-03-25', null, null);
  ok(await ev(async () => (await import('/js/state.js')).festNow()?.id) === 'varfest', 'Vårfesten pågår utan server (inbyggda datum)');
  await ev(() => window.__sh.G.go('guild'));
  await shot('var-salen');
  ok(await ev(() => !!window.__sh.G.rects.bar_fest), 'festknappen syns i salen');
  await ev(() => window.__sh.G.show('fest'));
  await shot('var-rutan');
  const e1 = await playNote(ev);
  ok(e1 && e1.festN === 1 && e1.festId === 'varfest' && e1.f?.varfest === 1 && (e1.n | 0) === 0, `en vårlapp räknas för Vårfesten, inte Lyktfesten (${JSON.stringify(e1)})`);
  await ev(() => { const { S } = window.__sh; S.fest.f.varfest = 2; S.fest.day = ''; });
  const e3 = await playNote(ev);
  ok(e3 && e3.festN === 3 && (await ev(() => window.__sh.S.cos.banner)) === 'blossom', 'tre vårlappar ger fanan Vårblomman');
  await ev(() => { const { G, S } = window.__sh; while (G.modal) G.close(); G.show('result', { e: S.log[0] }); });
  ok(/3\/5/.test(await ev(() => window.__sh.G.festRow(window.__sh.S.log[0]))), 'resultatet visar festlapparna och fanan');
  await shot('var-resultat');
  await ev(() => { const { S, G } = window.__sh; G.close(); S.fest.f.varfest = 4; S.fest.day = ''; });
  const e5 = await playNote(ev);
  ok(e5 && e5.festN === 5 && (await ev(() => window.__sh.S.cos.pet)) === 'hare', 'fem vårlappar ger husdjuret Vårharen');
  await ev(() => { const { G } = window.__sh; while (G.modal) G.close(); G.go('guild'); });
  await pg.waitForTimeout(400); await ev(() => { const r = window.__sh.G.rects.hallmap_fire; return r; }).then(async (r) => { if (r) { const p2 = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [r.x + r.w / 2, r.y + r.h / 2]); await pg.mouse.click(p2[0], p2[1]); } });
  await pg.waitForTimeout(3500);
  await shot('var-salen-hare');
  await ev(() => window.__sh.G.show('decor'));
  await shot('utseende');
  ok(await ev(async () => { const st = await import('/js/state.js'); return st.bannerOwned('blossom') && st.petOwned('hare') && !st.bannerOwned('sun') && !st.petOwned('squirrel'); }), 'utseenderutan: Vårfestens fana och husdjur är dina, de andras låsta');
  await pg.close();
}
// 2) Midsommarnatten flyttad av servern till 25/6–3/7
{
  const { pg, ev, shot } = await open('2027-07-01', [{ id: 'midsommar', start: '2027-06-25', end: '2027-07-03' }], null);
  ok(await ev(async () => (await import('/js/state.js')).festNow()?.id) === 'midsommar', 'servern flyttar Midsommarnatten (1/7 är fest)');
  await ev(() => { const { S, persist } = window.__sh; S.fest.f = { midsommar: 5 }; S.cos.banner = 'sun'; S.cos.pet = 'frog'; persist(); window.__sh.G.go('guild'); });
  await pg.waitForTimeout(400); await ev(() => window.__sh.G.rects.hallmap_fire).then(async (r) => { if (r) { const p2 = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [r.x + r.w / 2, r.y + r.h / 2]); await pg.mouse.click(p2[0], p2[1]); } });
  await pg.waitForTimeout(3500);
  await shot('midsommar-salen');
  await ev(() => window.__sh.G.show('fest'));
  await shot('midsommar-rutan');
  await pg.close();
}
// 3) Skördefesten
{
  const { pg, ev, shot } = await open('2027-09-28', null, null);
  ok(await ev(async () => (await import('/js/state.js')).festNow()?.id) === 'skord', 'Skördefesten pågår 28/9');
  await ev(() => { const { S, persist } = window.__sh; S.fest.f = { skord: 5 }; S.cos.banner = 'wheat'; S.cos.pet = 'squirrel'; persist(); window.__sh.G.go('guild'); });
  await pg.waitForTimeout(400); await ev(() => window.__sh.G.rects.hallmap_fire).then(async (r) => { if (r) { const p2 = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [r.x + r.w / 2, r.y + r.h / 2]); await pg.mouse.click(p2[0], p2[1]); } });
  await pg.waitForTimeout(3500);
  await shot('skord-salen');
  await ev(() => window.__sh.G.show('fest'));
  await shot('skord-rutan');
  const lapp = await ev(async () => { const st = await import('/js/state.js'), sc = await import('/js/screens.js'); window.__sh.S.fest.day = ''; const q = st.festNote(), pre = (await import('/js/i18n.js')).L(['Harvest note: {0}', 'Skördelapp: {0}'], ''); return q && { t: sc.qTitle(q), ok: sc.qTitle(q).startsWith(pre) }; });
  ok(lapp && lapp.ok, `festlappen heter som festen («${lapp && lapp.t}»)`);
  await pg.close();
}
// 4) Lyktfesten via /handelse, som förut
{
  const { pg, ev, shot } = await open('2026-12-24', null, { id: 'lyktfest-2026', start: '2026-12-20', end: '2027-01-10' });
  ok(await ev(async () => (await import('/js/state.js')).festNow()?.id) === 'lyktfest', 'Lyktfesten pågår 24/12 (via /handelse)');
  const e1 = await playNote(ev);
  ok(e1 && e1.festN === 1 && e1.n === 1 && e1.festId === 'lyktfest', 'en festlapp räknas för Lyktfesten som förut (S.fest.n)');
  await ev(() => window.__sh.G.show('fest'));
  await shot('lykt-rutan');
  await pg.close();
}
// 5) en dag utan fest
{
  const { pg, ev, shot } = await open('2027-02-10', null, null);
  ok(await ev(async () => !(await import('/js/state.js')).festActive()) && !(await ev(() => !!window.__sh.G.rects.bar_fest)), 'ingen fest 10/2, ingen festknapp');
  await ev(() => window.__sh.G.show('fest'));
  await shot('ingen-fest');
  ok(await ev(async () => { const s = window.__sh; const old = s.S.fest; s.S.fest = { n: 0, day: '', gift: '' }; const st = await import('/js/state.js'); const r = st.festCount('varfest') === 0 && !st.bannerOwned('blossom'); s.S.fest = old; return r; }), 'en sparfil utan S.fest.f fungerar');
  await pg.close();
}
console.log(errs.length ? errs.join('\n') : 'inga sidfel');
await br.close(); srv.close();
process.exit(fel || errs.length ? 1 : 0);
