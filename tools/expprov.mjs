// Provar expeditionerna (rapporten s203) i en riktig webbläsare: knappen Utforska i salen → rutan → skicka en hjälte
// i 8 timmar → hjältelistan → tiden spolas fram → hemkomsten med guld, dryck och erfarenhet → Mästarens timglas →
// notisen i planen. node tools/expprov.mjs [port] [sv|en]   (bilder i shots/exp-*.png)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.argv[2] || 9161), lang = process.argv[3] || 'sv';
fs.mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&testnotis=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
let n = 0, fel = 0;
const ok = (v, what) => { console.log((v ? 'OK   ' : 'FEL  ') + what); if (!v) fel++; };
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/exp-${lang}-${String(++n).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const toPage = (lx, ly) => ev(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
const tap = async (lx, ly) => { const p = await toPage(lx, ly); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(180); };
const tapR = async (name) => { const r = await ev((k) => window.__sh.G.rects[k], name); if (!r) throw new Error('ingen ruta ' + name); await tap(r.x + r.w / 2, r.y + r.h / 2); };

// ett gille som har kommit en bit: fem uppdrag, fyra hjältar
await ev(() => { const { S, ST, persist } = window.__sh; S.seen.guide = 99; S.seen.towerNews = 1; S.seen.weeklyNews = 1; S.stats.quests = 5; S.gold = 300; S.potions = 1; ST.addHero('rogue', 4, 'Wren'); persist(); });
await pg.waitForTimeout(500);
await shot('salen');
ok(await ev(() => !!window.__sh.G.rects.exped), 'knappen Utforska syns i salen');
await tapR('exped');
await shot('rutan');
ok(await ev(() => window.__sh.G.modal === 'exped'), 'rutan Expeditioner öppnas');
await tapR('exp_k2'); await tapR('exp_hero0');
await shot('valt-8h');
const before = await ev(() => ({ gold: window.__sh.S.gold, pot: window.__sh.S.potions, hid: window.__sh.G.mdata.hid, xp: window.__sh.S.heroes.find((h) => h.id === window.__sh.G.mdata.hid).xp }));
await tapR('exp_send');
await shot('skickad');
const st = await ev((hid) => ({ list: window.__sh.S.exp.list.length, st: window.__sh.ST.heroState(window.__sh.ST.heroById(hid)), t: window.__sh.S.exp.list[0] && (window.__sh.S.exp.list[0].t1 - window.__sh.S.exp.list[0].t0) / 3600e3 }), before.hid);
ok(st.list === 1 && st.st === 'exp' && st.t === 8, `hjälten är ute i 8 timmar (${JSON.stringify(st)})`);
// notisen ligger i planen
const plan = await ev(async () => { const m = await import('/js/notify.js'); return m._notis.plan().filter((x) => x.id >= 440 && x.id < 450).map((x) => ({ h: new Date(x.t).getHours(), body: x.body })); });
ok(plan.length === 1 && plan[0].h >= 8 && plan[0].h < 21, `notisen «hemma från expeditionen» är planerad, aldrig 21–08 (${JSON.stringify(plan)})`);
// hjältelistan visar «Utforskar»
await ev(() => window.__sh.G.close());
await ev(() => window.__sh.G.go('heroes'));
await shot('hjaltelistan');
await ev(() => window.__sh.G.go('guild'));
// en hjälte på expedition kan inte väljas till ett uppdrag
const busy = await ev((hid) => window.__sh.ST.startBattle(window.__sh.S.board.notes[0], [hid]) === null, before.hid);
ok(busy, 'en hjälte på expedition kan inte gå på uppdrag');
// tiden spolas fram: hjälten kommer hem och rutan visas
await ev(() => window.__sh.skip(8 * 3600e3 + 5000));
await pg.waitForTimeout(1600);
await shot('hemkomst');
ok(await ev(() => window.__sh.G.modal === 'exphem'), 'rutan «Hemma från expeditionen» visas');
const after = await ev((hid) => ({ gold: window.__sh.S.gold, pot: window.__sh.S.potions, xp: window.__sh.S.heroes.find((h) => h.id === hid).xp, lvl: window.__sh.S.heroes.find((h) => h.id === hid).lvl, list: window.__sh.S.exp.list.length, st: window.__sh.ST.heroState(window.__sh.ST.heroById(hid)) }), before.hid);
ok(after.gold > before.gold && after.pot === before.pot + 1 && (after.xp > before.xp || after.lvl > 1) && after.list === 0 && after.st === 'home', `guld, dryck och erfarenhet, hjälten hemma (${JSON.stringify({ before, after })})`);
await tapR('exphem_ok');
// Mästarens timglas gör expeditionen klar
await ev(() => { const s = window.__sh; s.S.horses = 1; s.G.close(); });
await tapR('exped'); await tapR('exp_k0'); await tapR('exp_hero0'); await tapR('exp_send');
await shot('ute-igen');
await ev(() => window.__sh.G.hurry());
await pg.waitForTimeout(1600);
ok(await ev(() => window.__sh.S.horses === 0 && (window.__sh.G.modal === 'exphem' || window.__sh.G.queue.some((q) => q[0] === 'exphem'))), 'Mästarens timglas tar hem expeditionen');
await shot('timglas');
// dagens tak och de två platserna
const cap = await ev(() => { const s = window.__sh; s.G.close(); while (s.G.modal) s.G.close(); s.S.exp.list = []; s.S.exp.n = 4; return { hid: s.ST.homeHeroes()[0].id }; });
ok(await ev(async (hid) => { const m = await import('/js/expedition.js'); return m.expBlock(window.__sh.ST.heroById(hid)) === 'day' && m.sendExp(hid, 0) === null; }, cap.hid), 'fyra resor om dagen, sedan nya i morgon');
ok(await ev(async () => { const m = await import('/js/expedition.js'); const s = window.__sh; s.S.exp.n = 0; const hs = s.ST.homeHeroes(); m.sendExp(hs[0].id, 0); m.sendExp(hs[1].id, 0); return m.expBlock(s.ST.homeHeroes()[0]) === 'slots'; }), 'högst två expeditioner ute samtidigt');
await ev(() => window.__sh.G.show('exped'));
await shot('fullt');
// gamla sparfiler: utan S.exp går allt som förut
ok(await ev(async () => { const s = window.__sh; const old = s.S.exp; delete s.S.exp; const st0 = s.ST.heroState(s.S.heroes[0]); const m = await import('/js/expedition.js'); const e = m.exp(); s.S.exp = old; return st0 !== 'exp' && Array.isArray(e.list); }), 'en sparfil utan expeditioner fungerar');
console.log(errs.length ? errs.join('\n') : 'inga sidfel');
await br.close(); srv.close();
process.exit(fel || errs.length ? 1 : 0);
