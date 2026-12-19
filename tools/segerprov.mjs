// Segerprovet (rapporten 19 dec: m204, u202, m201, a202, m203, a201, a211, m217, m218, a210, m205):
// en ny spelare går igenom guiden, får sin första rulle ur bosskistan och sedan en andra, och en sparfil får en
// legendarisk rulle. Provet trycker som en spelare (kistan, Fortsätt, Underbart!, guidens pilar) och kollar ordningen:
// resultatet före startpaketet, mätningen (strid_slut, rulle_hittad), att rutor för uppgifter och prestationer väntar
// tills striden är slut, att betygsfrågan kommer först när den legendariska rutan är stängd eller delad, och att guiden
// pekar på hjälten och den nya färdigheten. Bilder i iPhone-mått 390×844.
//   node tools/segerprov.mjs [port] [utmapp] [--snabb]     (standard 9111, shots/seger)
// --snabb hoppar över guiden och läser sparfilen som förra körningen sparade efter guiden (utmapp/efter-guiden.json).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';

const ARG = process.argv.slice(2).filter((a) => !a.startsWith('--')), SNABB = process.argv.includes('--snabb');
const PORT = +(ARG[0] || 9111), OUT = path.resolve(ARG[1] || 'shots/seger'), SPAR = path.join(OUT, 'efter-guiden.json');
fs.mkdirSync(OUT, { recursive: true });
const sparfil = SNABB && fs.existsSync(SPAR) ? fs.readFileSync(SPAR, 'utf8') : '';
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const fel = [], logg = [];
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('konsol: ' + m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
if (sparfil) await pg.addInitScript((j) => { if (!sessionStorage.getItem('lagd')) { sessionStorage.setItem('lagd', 1); localStorage.setItem('pixelheroes.save', j); } }, sparfil);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
// mätningen och betygsfrågan loggas i sidan
await pg.evaluate(() => {
  window.__h = []; const h0 = window.stats8?.h?.bind(window.stats8);
  if (window.stats8) window.stats8.h = (x) => { window.__h.push(x); try { h0?.(x); } catch { /* ok */ } };
  window.__rate = []; window.__rateTest = { requestReview: () => { window.__rate.push({ t: window.__sh.G.t, modal: window.__sh.G.modal }); return Promise.resolve(); } };
  window.__dela = null; window.__delaTest = (o) => { window.__dela = o; };
});
const ev = (f, a) => pg.evaluate(f, a);
const vanta = (ms) => pg.waitForTimeout(ms);
let n = 0;
const bild = async (namn) => { const f = path.join(OUT, `${String(++n).padStart(2, '0')}-${namn}.png`); await pg.screenshot({ path: f }); return f; };
const toPage = (lx, ly) => ev(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
const tap = async (lx, ly) => { const p = await toPage(lx, ly); await pg.mouse.click(p[0], p[1]); };
const ruta = (k) => ev((k) => window.__sh.G.rects[k] || null, k);
const tryck = async (k) => { const r = await ruta(k); if (!r) throw new Error('ingen ruta ' + k); await tap(r.x + r.w / 2, r.y + r.h / 2); await vanta(250); };
const vantaPa = async (f, a, max = 120000, steg = 150) => { const t0 = Date.now(); while (Date.now() - t0 < max) { const v = await ev(f, a); if (v) return v; await vanta(steg); } return null; };
const krav = (ok, msg) => { if (!ok) fel.push(msg); logg.push((ok ? '✓ ' : '✗ ') + msg); };

// ---------- en strid på tavlan, med starka hjältar på Auto, fram till kistan ----------
async function stridTillKistan(namn) {
  await ev(() => { const { S, G, now, refreshBoard } = window.__sh; S.battle = null; for (const p of S.parties) p.t1 = now() - 1; S.heroes.forEach((h) => { h.hurt = 0; }); refreshBoard(); G.close(); G.queue.length = 0; });
  await vanta(400);
  const ok = await ev(() => {
    const s = window.__sh, { S, G } = s; s.refreshBoard();
    const note = S.board.notes.find((x) => !x.chain && !x.fest) || S.board.notes[0];
    const hem = S.heroes.filter((h) => !h.train && !(h.hurt > s.now())).slice(0, 3).map((h) => h.id);
    const B = s.ST.startBattle({ ...note, d: Math.max(2, note.d | 0) }, hem, null);
    if (!B) return false;
    B.units.filter((u) => u.side === 'h').forEach((u) => { u.atk *= 4; u.mag *= 4; u.mhp *= 8; u.hp = u.mhp; u.def *= 4; });
    S.seen.autoOn = 1; G.go('battle'); window.__fart = 8;
    return true;
  });
  if (!ok) { fel.push(namn + ': striden gick inte att starta'); return false; }
  await vanta(600);
  const over = await vantaPa(() => window.__sh.S.battle?.over, null, 240000);
  if (over !== 'win') { fel.push(namn + ': striden slutade ' + over); return false; }
  await ev(() => { window.__fart = 1; });
  // m203: «Tryck på kistan!» ska stå så fort kistan går att trycka på
  const t0 = Date.now();
  await vantaPa(() => !!window.__sh.G.rects.chest, null, 30000, 50);
  const ms = Date.now() - t0;
  await vanta(120);
  await bild(namn + '-kistan-vantar');
  logg.push(`  ${namn}: kistan gick att trycka på ${(ms / 1000).toFixed(1)} s efter att striden tog slut`);
  return true;
}
// kistan öppnas; bilder medan bytet kommer upp
async function oppnaKistan(namn, tider) {
  await tryck('chest');
  let t = 0;
  for (const ms of tider) { await vanta(ms - t); t = ms; await bild(`${namn}-kista-${ms}`); }
}
async function fortsatt(namn) {
  const r = await vantaPa(() => window.__sh.G.rects.cont || null, null, 20000);
  if (!r) { fel.push(namn + ': ingen Fortsätt'); return; }
  await bild(namn + '-fortsatt');
  await tryck('cont');
  await vanta(500);
}

// ================= 1. ny spelare genom guiden =================
const W = { 0: ['note0'], 1: ['send'], 2: ['cmd0', 'tgt0'], 3: ['cmd1', 'skill0', 'tgt0'], 4: ['cont', 'chest', 'cmd0', 'tgt0'], 5: ['result_ok'], 6: ['recruit'], 7: ['hire0'], 8: ['tab_heroes'], 9: ['tab_map'], 10: ['guide_at'], 11: ['guide_at'], 12: ['guide_at'], 13: ['guide_at'] };
for (let k = 0; k < 400; k++) {
  const g = await ev(() => window.__sh.S.seen.guide | 0);
  if (g >= 99) break;
  const gear = g === 9 && await ev(() => { const { S } = window.__sh, h = S.heroes.find((x) => x.id === S.seen.gearHero); return h && !h.gear.w && S.inv.includes(S.seen.gearItem) ? h.id : 0; });
  const r = await ev((names) => { const R = window.__sh.G.rects; for (const nm of names) if (R[nm]) return { nm, ...R[nm] }; return null; }, gear ? ['equip_sel', 'gear_w', 'hero_' + gear] : W[g] || []);
  if (!r) { await vanta(200); continue; }
  await vanta(200);
  await tap(r.x + r.w / 2, r.y + r.h / 2);
  await vanta(400);
}
krav(await ev(() => (window.__sh.S.seen.guide | 0) >= 99), 'guiden gick igenom');
if (!sparfil) fs.writeFileSync(SPAR, await ev(() => JSON.stringify(window.__sh.S)));
await ev(() => { const s = window.__sh; s.G.close(); s.G.queue.length = 0; s.S.gold = 40; s.persist(); });   // guldet räcker inte till hallen (startpaketet visas)

// ---------- 2. första rullen ----------
await ev(() => { window.__h.length = 0; });
if (await stridTillKistan('rulle1')) {
  await oppnaKistan('rulle1', [400, 1200, 2200, 3200]);
  await fortsatt('rulle1');
  const m = await ev(() => window.__sh.G.modal);
  krav(m === 'result', `m204: resultatet visas efter Fortsätt (${m})`);
  await vanta(2600); await bild('rulle1-resultat');
  const h = await ev(() => window.__h.slice());
  krav(h.includes('strid_slut') && h.includes('rulle_hittad'), 'm204: strid_slut och rulle_hittad mäts');
  await tryck('result_ok'); await vanta(500);
  const m2 = await ev(() => window.__sh.G.modal);
  krav(m2 === 'offer', `m204: startpaketet kommer efter Underbart! (${m2})`);
  await bild('rulle1-startpaket');
  await ev(() => window.__sh.G.close()); await vanta(400);
  krav(await ev(() => !!window.__sh.G.nextBark || !!window.__sh.G.bark), 'm204: hjältens replik kommer');
  // m205: guiden väntar tills hjälten är hemma, och pekar sedan på HJÄLTAR, hjälten och den nya färdigheten
  const borta = await ev(async () => { const { S } = window.__sh, R = await import('/js/rullar.js'), ST = await import('/js/state.js'); const h = S.heroes.find((x) => x.cls === R.classOf(S.seen.rullTipId)); return h && ST.heroState(h) !== 'home'; });
  if (borta) { await vanta(500); krav(!(await ruta('guide_at')), 'm205: guiden väntar medan hjälten är borta'); }
  await ev(() => { const { S, now, refreshBoard } = window.__sh; for (const p of S.parties) p.t1 = now() - 1; refreshBoard(); });
  await vanta(600);
  const sett = [];
  for (let k = 0; k < 14; k++) {
    const r = await ruta('guide_at');
    const lage = await ev(() => `${window.__sh.G.screen}/${window.__sh.G.modal || ''}/${window.__sh.S.seen.rullTip | 0}`);
    if (lage.startsWith('guild//') || lage.includes('/train/')) { /* ok */ }
    if (await ev(() => window.__sh.G.modal === 'train')) break;
    if (!r) { await vanta(300); continue; }
    sett.push(lage); await bild('rulle1-guide-' + sett.length);
    await tap(r.x + r.w / 2, r.y + r.h / 2); await vanta(500);
  }
  const tr = await ev(() => { const { G, S } = window.__sh; return G.modal === 'train' ? { sel: G.mdata.sel, nya: Object.keys(S.scrolls || {}) } : null; });
  krav(!!tr && tr.nya.includes(tr.sel), `m205: valet öppnas med den nya rullen förvald (${tr && tr.sel})`);
  await vanta(300); await bild('rulle1-valet');
  logg.push('  guidens steg: ' + sett.join(' → '));
  await ev(() => { const { G } = window.__sh; G.close(); G.queue.length = 0; }); await vanta(300);
  krav(await ev(() => !window.__sh.G.rects.guide_at || window.__sh.G.screen === 'battle'), 'm205: guiden pekar bara en gång');
}

// ---------- 3. andra rullen, och a202: uppgifter och prestationer väntar tills striden är slut ----------
await ev(async () => { const R = await import('/js/rullar.js'); window.__sh.S.rull.day = ''; window.__giv = R.give; });
await ev(async () => { const ST = await import('/js/state.js'); window.__pending = ST.pending; });
if (await stridTillKistan('rulle2')) {
  await ev(() => { window.__pending.push({ t: 'daily', k: Object.keys(window.__dl || {})[0] || 'send3', gold: 60 }); });
  await vanta(800);
  krav(await ev(() => window.__pending.length > 0), 'a202: dagens uppgift väntar medan striden visas');
  await oppnaKistan('rulle2', [600, 2000]);
  await fortsatt('rulle2');
  await vanta(400);
  krav(await ev(() => window.__pending.length === 0), 'a202: rutan visas efter Fortsätt');
  await bild('rulle2-resultat-ruta');
  await vanta(2600); await tryck('result_ok'); await vanta(400);
  krav(await ev(() => window.__sh.G.modal !== 'offer'), 'andra rullen: inget startpaket');
}

// ---------- 4. en legendarisk rulle (sparfil: tredje gången appen öppnas) ----------
await ev(async () => {
  const { S } = window.__sh, ST = await import('/js/state.js'), R = await import('/js/rullar.js');
  S.sessions = Math.max(3, S.sessions | 0); S.seen.rullBetyg = 0; localStorage.removeItem('pixelheroes.rate');
  const cls = S.heroes.map((h) => h.cls), id = cls.includes('guardian') ? 'titan' : cls.includes('mage') ? 'meteor' : 'titan';
  ST.setRewardHook((o) => { const g = R.give(id); return { scroll: g ? { ...g, src: 'boss' } : null, swarm: null }; });
  window.__rate.length = 0;
});
if (await stridTillKistan('legend')) {
  await oppnaKistan('legend', [300, 700, 1100, 1500, 2000, 2600, 3400]);
  await fortsatt('legend');
  krav(await ev(() => window.__sh.G.modal === 'result'), 'm204: resultatet visas före den legendariska rutan');
  await vanta(2600); await tryck('result_ok'); await vanta(100);
  krav(await ev(() => window.__sh.G.modal === 'legend'), 'den legendariska rutan kommer efter resultatet');
  { let t = 0; for (const ms of [150, 600, 1100, 1700, 2600]) { await vanta(ms - t); t = ms; await bild('legend-ruta-' + ms); } }
  krav(await ev(() => window.__rate.length === 0), 'm217: ingen betygsfråga medan rutan visas');
  await vantaPa(() => !!window.__sh.G.rects.legend_dela, null, 8000);
  await tryck('legend_dela'); await vanta(400);
  const d = await ev(() => window.__dela);
  krav(!!d, 'a210: delningsbilden gjordes');
  if (d) fs.writeFileSync(path.join(OUT, 'delningsbild.png'), Buffer.from(d.url.split(',')[1], 'base64'));
  await vanta(2200);
  const rt = await ev(() => window.__rate.slice());
  krav(rt.length === 1, `m217: betygsfrågan kommer efter delningen (${rt.length})`);
  await bild('legend-efter-dela');
  await tryck('legend_ok'); await vanta(400);
  await bild('legend-stangd');
}

// ---------- 5. en mycket sällsynt rulle: en kortare stund i lila ----------
await ev(async () => {
  const { S } = window.__sh, ST = await import('/js/state.js'), R = await import('/js/rullar.js'), D = await import('/js/data.js');
  const cls = S.heroes.map((h) => h.cls), id = Object.keys(D.SKILLS).find((k) => D.SKILLS[k].rar === 'vrare' && cls.includes(D.SKILLS[k].cls));
  ST.setRewardHook((o) => { const g = R.give(id); return { scroll: g ? { ...g, src: 'boss' } : null, swarm: null }; });
});
if (await stridTillKistan('vrare')) {
  await oppnaKistan('vrare', [1900, 3800]);
  await fortsatt('vrare');
  krav(await ev(() => window.__sh.G.modal === 'result'), 'mycket sällsynt: resultatet visas');
}

await br.close(); srv.close();
console.log(logg.join('\n'));
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
process.exit(fel.length ? 1 : 0);
