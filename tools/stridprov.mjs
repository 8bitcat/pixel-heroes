// Provar stridsflödet i en riktig webbläsare: gillet → lappen → bästa gruppen → till strid → kommandon → seger → berättelsen.
// node tools/stridprov.mjs [sv|en] [bredd höjd]   (bilder i shots/strid-*.png)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
const PORT = 9500 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
let n = 0;
const shot = async (name) => { await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/strid-${lang}-${String(++n).padStart(2, '0')}-${name}.png` }); };
const toPage = (lx, ly) => pg.evaluate(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
const tap = async (lx, ly) => { const p = await toPage(lx, ly); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(160); };
const tapR = async (name) => { const r = await pg.evaluate((k) => window.__sh.G.rects[k], name); if (!r) throw new Error('ingen ruta ' + name); await tap(r.x + r.w / 2, r.y + r.h / 2); };
const ev = (f, a) => pg.evaluate(f, a);
await ev(() => { window.__sh.S.seen.guide = 99; });
await shot('gillet');
await ev(() => { const s = window.__sh; s.G.show('quest', { q: s.S.board.notes[0], ids: [], guest: null }); });
await shot('lappen');
await tapR('best'); await shot('lappen-grupp');
await tapR('send'); await pg.waitForTimeout(1500);
await shot('strid-start');
// vänta på en hjältes tur och tryck Anfall, välj mål
for (let k = 0; k < 40; k++) { const t = await ev(() => { const B = window.__sh.S.battle; const u = B && B.units.find((x) => x.id === B.cur); return u?.side; }); const r = await ev(() => window.__sh.G.rects.cmd0); if (t === 'h' && r) break; await pg.waitForTimeout(250); }
await shot('kommandon');
await tapR('cmd0'); await pg.waitForTimeout(200); await shot('valj-mal');
// tryck på första monstret: pilarna har hit-ytor; använd motorns mål
const tg = await ev(() => { const B = window.__sh.S.battle; return B.units.find((u) => u.side === 'm' && !u.ko)?.id; });
await ev((id) => { /* klick via koordinat: hitta pilen */ }, tg);
const hits = await ev(() => (window.__tl?.hits || []));
await pg.waitForTimeout(100);
// klicka mitt i scenen till vänster där monstren står
const sc = await ev(() => { const V = window.__sh.V; return { x: V.cx + V.cw * 0.3, y: V.top + 2 + 24 + 26 + 128 - 12 }; });
if (await ev(() => !!window.__sh.G.rects.tgt0)) await tapR('tgt0');   // med ett enda monster går anfallet direkt, utan målval
await pg.waitForTimeout(400); await shot('anfall');
await pg.waitForTimeout(900); await shot('efter-anfall');
// färdighetslistan
for (let k = 0; k < 40; k++) { const r = await ev(() => { const B = window.__sh.S.battle; const u = B && B.units.find((x) => x.id === B.cur); return u?.side === 'h' && window.__sh.G.rects.cmd1; }); if (r) break; await pg.waitForTimeout(250); }
await tapR('cmd1'); await shot('fardigheter');
await tapR('skill0'); await pg.waitForTimeout(250); await shot('fardighet-mal');
if (await ev(() => !!window.__sh.G.rects.tgt0)) await tapR('tgt0');   // färdigheter på sig själv/alla behöver inget mål
await pg.waitForTimeout(1200); await shot('efter-fardighet');
// resten automatiskt
await tapR('auto');
for (let k = 0; k < 160; k++) { const over = await ev(() => !window.__sh.S.battle || window.__sh.S.battle.over); if (over) break; await pg.waitForTimeout(250); if (k === 20) await shot('auto'); }
await pg.waitForTimeout(1800); await shot('slut');
const V = await ev(() => ({ ...window.__sh.V }));
// kistan först (rapporten m103), sedan Fortsätt
if (await ev(() => !!window.__sh.G.rects.chest)) { await tapR('chest'); await pg.waitForTimeout(900); await shot('kistan'); await pg.waitForTimeout(1600); }
if (await ev(() => !!window.__sh.G.rects.cont)) await tapR('cont'); else await tap(V.W / 2, V.H - V.bot - 62 + 27);
await pg.waitForTimeout(1500);
await shot('berattelse');
console.log(errs.length ? errs.join('\n') : 'inga fel');
await br.close(); srv.close();
