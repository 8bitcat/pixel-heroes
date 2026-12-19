// Prov och film för färdigheternas animationer och stjärnrangen (rapport 19 dec: a207 a208 a209 a213 s202).
// Filmar striden bild för bild med Playwrights PAUSADE klocka (30 bilder/s i speltid) och grafikkortet, och gör en
// bildremsa per handling (ffmpeg). Ändrar inga spelfiler: allt läge sätts i sidan.
//   node tools/b3-filma.mjs <ut> [scen ...] [--port 9131]     scener: skugga kant farg rang stjarna
// Skriver <ut>/<scen>/f00001.jpg, <ut>/<scen>/logg.json och <ut>/remsor/<scen>-<klass>-<handling>.jpg
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const args = process.argv.slice(2), pi = args.indexOf('--port');
const PORT = pi >= 0 ? +args[pi + 1] : 9131;
if (pi >= 0) args.splice(pi, 2);
const OUT = path.resolve(args[0] || 'b3-film');
const WANT = new Set(args.slice(1));
const want = (s) => !WANT.size || WANT.has(s);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
await ctx.addInitScript(() => { window.__prov = 1; window.__tl = {}; });
const q = await ctx.newPage();
const errs = []; q.on('pageerror', (e) => errs.push(e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
await q.clock.install();
await q.goto('http://127.0.0.1:' + PORT + '/?lang=sv&notch=1');
for (let i = 0; i < 300; i++) { await q.clock.runFor(100); if (await q.evaluate(() => !!window.__sh?.ready)) break; }
await q.clock.runFor(800);
await q.evaluate(() => {
  const { S, persist, refreshBoard } = window.__sh;
  S.seen.guide = 99; S.seen.shop11 = 1; S.seen.buildTip = 3; S.seen.train = 1; S.seen.autoOn = 0; S.rep = 450; S.gold = 9450; S.potions = 6; S.sessions = 6; S.stats.quests = 12;
  const NAMN = ['Vide', 'Alva', 'Tore', 'Mira'];
  while (S.heroes.length < 4) S.heroes.push({ ...S.heroes[0], id: 900 + S.heroes.length, name: NAMN[S.heroes.length], gear: { w: '', a: '', t: '' }, skr: {} });
  S.heroes.forEach((h, i) => { h.lvl = 16; h.hurt = 0; h.skin = i % 5; h.hair = (i * 2 + 1) % 5; delete h.train; });
  persist(); refreshBoard();
});
await q.clock.pauseAt((await q.evaluate(() => Date.now())) + 1500);

let scen = '', n = 0, logg = [], lab = '', crop = null;
function start(s) { scen = s; n = 0; logg = []; lab = ''; fs.rmSync(path.join(OUT, s), { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, s), { recursive: true }); }
function stop() { fs.writeFileSync(path.join(OUT, scen, 'logg.json'), JSON.stringify({ crop, logg })); console.log(`${scen}: ${n} bildrutor (${(n / 30).toFixed(1)} s)`); remsor(scen); }
async function shoot(k = 1) {
  for (let i = 0; i < k; i++) {
    await q.clock.runFor(33.334);
    n++; await q.screenshot({ path: path.join(OUT, scen, `f${String(n).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 80 });
    logg.push({ n, lab });
  }
}
const rect = (k) => q.evaluate((k) => window.__sh.G.rects[k] || null, k);
const toPage = (x, y) => q.evaluate(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [x, y]);
async function tap(k) { const r = await rect(k); if (!r) return false; const p = await toPage(r.x + r.w / 2, r.y + r.h / 2); await q.mouse.click(p[0], p[1]); return true; }
const clearRects = () => q.evaluate(() => { const R = window.__sh.G.rects; for (const k of Object.keys(R)) delete R[k]; });
const home = () => q.evaluate(() => { const { S, G } = window.__sh; S.battle = null; G.queue.length = 0; G.modal = null; G.mdata = null; G.go('guild'); });

const WPN = { guardian: 'a', berserker: 'a', rogue: 'a', shadow: 'a', mage: 'b', cleric: 'b', bard: 'b', alchemist: 'b', ranger: 'c', harpooner: 'c', tinker: 'c' };
// o.waves = egna vågor, o.skr / o.sks = { klass: { färdighet: rang/stjärnor } } på stridsenheterna
async function newFight(cls, r, plans, o = {}) {
  if (!o.waves) o.waves = await q.evaluate(async (r) => {
    const BT = await import('/js/battle.js'), base = window.__sh.S.board.notes[0] || { id: 'b3', qi: 0, kind: 'slime' };
    const W = BT.plan({ ...base, r, d: 5, id: 'b3-' + r }, false), t = [...new Set(W.slice(0, -1).flat())];
    while (t.length < 4) t.push(t[t.length % Math.max(1, t.length)] || W[0][0]);
    return [t.slice(0, 4), W[W.length - 1]];
  }, r);
  await q.evaluate(({ cls, r, o, plans, WPN }) => {
    const s = window.__sh, { S, G, ST } = s;
    G.queue.length = 0; G.modal = null; G.mdata = null; S.battle = null; S.parties = [];
    S.heroes.forEach((h) => { h.hurt = 0; delete h.train; });
    const hs = S.heroes.slice(0, cls.length);
    cls.forEach((c, i) => { const h = hs[i]; h.cls = c; h.lvl = 16; h.gear = { w: 'w' + Math.min(4, r + (c === 'harpooner' ? 2 : 0)) + WPN[c], a: '', t: '' }; });
    s.refreshBoard();
    const base = S.board.notes.find((x) => x.qi != null && !x.chain) || S.board.notes[0] || { id: 'b3', qi: 0, kind: 'slime' };
    const B = ST.startBattle({ ...base, qi: base.qi ?? 0, r, d: 5, chain: null, waves: o.waves }, hs.map((h) => h.id), null);
    B.units.forEach((u) => {
      if (u.side === 'h') {
        const pl = plans[u.cls]; if (pl) { const sk = [...new Set(pl.filter((a) => !['attack', 'defend'].includes(a)))]; if (sk.length) u.sk = sk; }
        if (o.skr?.[u.cls]) u.skr = { ...u.skr, ...o.skr[u.cls] };
        if (o.sks?.[u.cls]) u.sks = { ...(u.sks || {}), ...o.sks[u.cls] };
        u.atk *= 2; u.mag *= 2; u.mhp *= 8; u.hp = u.mhp; u.def *= 2; u.mmp = 999; u.mp = 999; if (u.cls === 'shadow') u.dodge = 0;
      } else { u.mhp *= 25; u.hp = u.mhp; }
    });
    S.seen.autoOn = 0;
    G.go('battle');
  }, { cls, r, o, plans, WPN });
  await clearRects();
  await shoot(1); n--; logg.pop();
  crop = await q.evaluate(() => { const V = window.__sh.V, sc = window.__tl.scene || { top: 94, bot: 380 }; return { top: sc.top, bot: sc.bot, W: V.W, H: V.H }; });
}
async function fight(plans, max = 2500) {
  const left = Object.fromEntries(Object.entries(plans).map(([k, v]) => [k, v.slice()]));
  for (let i = 0; i < max; i++) {
    await clearRects(); await shoot(1);
    if (await rect('cont')) break;
    const info = await q.evaluate(() => { const s = window.__sh, B = s.S.battle; if (!B) return null; const u = B.units.find((x) => x.id === B.cur); const R = s.G.rects; return { cls: u?.cls, side: u?.side, cmd: !!R.cmd0 && !!R.cmd1, tgt: !!R.tgt0, over: B.over, sks: u?.sk || [] }; });
    if (!info || info.over) continue;
    if (info.tgt) { await tap('tgt0'); continue; }
    if (info.cmd && info.side === 'h') {
      if (Object.values(left).every((l) => !l.length)) { lab = 'slut'; await shoot(20); break; }
      const a = (left[info.cls] || []).shift() || 'defend';
      lab = info.cls + ':' + a;
      if (a === 'attack') await tap('cmd0');
      else if (a === 'defend') await tap('cmd2');
      else { await tap('cmd1'); await clearRects(); await shoot(1); const k = info.sks.indexOf(a); if (k < 0) { console.log('saknar färdighet', info.cls, a); await tap('cmd2'); } else await tap('skill' + k); }
    }
  }
  await home();
}
// bildremsor: 8 bilder jämnt fördelade över varje handling, scenen beskuren
function remsor(sc) {
  const D = path.join(OUT, 'remsor'); fs.mkdirSync(D, { recursive: true });
  const segs = []; let cur = null;
  for (const f of logg) { if (!cur || f.lab !== cur.lab) segs.push(cur = { lab: f.lab, a: f.n, b: f.n }); else cur.b = f.n; }
  for (const s of segs) {
    if (!s.lab.includes(':') || s.lab.endsWith(':defend')) continue;
    const a = s.a + 1, b = Math.min(s.b, s.a + 110), k = 8, ns = []; for (let i = 0; i < k; i++) ns.push(Math.round(a + (b - a) * i / (k - 1)));
    const cp = crop ? `crop=iw:${Math.round((crop.bot - crop.top) * 2 * 844 / crop.H)}:0:${Math.round(crop.top * 2 * 844 / crop.H)},` : '';
    const inp = []; ns.forEach((m) => inp.push('-i', path.join(OUT, sc, `f${String(m).padStart(5, '0')}.jpg`)));
    const f = ns.map((_, i) => `[${i}]${cp}scale=300:-2:flags=neighbor,pad=iw+4:ih:2:0:#141a33[s${i}]`).join(';') + ';' + ns.map((_, i) => `[s${i}]`).join('') + `hstack=${k}`;
    try { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inp, '-filter_complex', f, '-q:v', '4', path.join(D, `${sc}-${s.lab.replace(/[:]/g, '-')}-${s.a}.jpg`)]); } catch (e) { console.log('remsa misslyckades', s.lab, e.message.split('\n')[0]); }
  }
}

if (want('skugga')) {   // a207: skuggkopian hugger en halv sekund efter hjälten
  const P = { shadow: ['shadowclone', 'attack', 'needle', 'attack'], guardian: ['defend', 'defend', 'defend', 'defend'], cleric: ['defend', 'defend', 'defend', 'defend'] };
  start('skugga'); await newFight(['shadow', 'guardian', 'cleric'], 1, P); await fight(P); stop();
}
if (want('kant')) {   // a208: bakom Sotdraken stannar hon vid bossens rygg, inne i bilden
  const P = { shadow: ['shadowclone', 'needle', 'shadowstep', 'attack', 'backstab'], guardian: ['defend', 'defend', 'defend', 'defend', 'defend'], cleric: ['defend', 'defend', 'defend', 'defend', 'defend'] };
  start('kant'); await newFight(['shadow', 'guardian', 'cleric'], 3, P, { waves: [['dragon', 'scorpion']] }); await fight(P); stop();
}
if (want('farg')) {   // a209: ljusspåret och uppladdningen i elementets färg
  const P = { alchemist: ['frostflask', 'firebomb'], mage: ['chain', 'blizzard'], harpooner: ['tide', 'anchor'] };
  start('farg'); await newFight(['alchemist', 'mage', 'harpooner'], 2, P, { skr: { alchemist: { firebomb: 1 } } }); await fight(P); stop();
}
if (want('rang')) {   // a213: rang III, IV och V i träffen
  const P = { guardian: ['bash', 'bash'], mage: ['ember', 'ember'], ranger: ['aim', 'aim'] };
  start('rang'); await newFight(['guardian', 'mage', 'ranger'], 1, P, { skr: { guardian: { bash: 3 }, mage: { ember: 4 }, ranger: { aim: 5 } } }); await fight(P); stop();
}
if (want('stjarna')) {   // s202: rang V med stjärnor (2 och 5) syns som guldglimt och kant på namnskylten
  const P = { mage: ['ember', 'ember'], ranger: ['aim', 'aim'], guardian: ['defend', 'defend'] };
  start('stjarna'); await newFight(['mage', 'ranger', 'guardian'], 1, P, { skr: { mage: { ember: 5 }, ranger: { aim: 5 } }, sks: { mage: { ember: 2 }, ranger: { aim: 5 } } }); await fight(P); stop();
}

console.log(errs.length ? 'SIDFEL: ' + [...new Set(errs)].join(' | ') : 'inga sidfel');
await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
