// Prov för Glödgruvorna, vägarna och berättelserna (rapporten s211, s209, s210): node tools/glodprov.mjs [port]
// Ritar området och monstren (glodprov.html) och tar bilder i spelet i iPhone-mått. Bilderna hamnar i shots/glod/.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = +(process.argv[2] || 9171), OUT = 'shots/glod'; fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(PORT), fel = [];
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 1200, height: 1520 } });
pg.on('pageerror', (e) => fel.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });
await pg.goto(`http://127.0.0.1:${PORT}/tools/glodprov.html`); await pg.waitForFunction(() => window.klar, null, { timeout: 15000 }).catch(() => fel.push('glodprov.html blev inte klar'));
await pg.screenshot({ path: `${OUT}/0-omrade-och-monster.png` });

// i spelet, iPhone-mått
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
const sp = await ctx.newPage();
sp.on('pageerror', (e) => fel.push(String(e) + ' ' + (e.stack || '').split('\n')[1])); sp.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push(m.text()); });
await sp.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`); await sp.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 });
const bild = async (namn, ms = 700) => { await sp.waitForTimeout(ms); await sp.screenshot({ path: `${OUT}/${namn}.png` }); };
const steg = async (fn, arg) => sp.evaluate(fn, arg);
await steg(() => { const { S, G, refreshBoard } = window.__sh; S.seen.guide = 99; S.stats.quests = 20; S.rep = 820; S.heroes.forEach((h) => { h.lvl = 26; }); S.board.day = ''; refreshBoard(); G.go('map'); G.mapPage = 'home'; });
await bild('1-karta-hem');
await steg(() => { const { G } = window.__sh; G.mapPage = 'glod'; G.onMapPage?.('glod'); });
await bild('2-karta-glod');
await steg(() => { const { G } = window.__sh; G.show('region', { r: 5 }); });
await bild('3-omradesrutan');
await steg(() => { const { G, S } = window.__sh; G.close(); S.rep = 300; G.mapPage = 'glod'; });
await bild('4-karta-glod-last');
for (const [namn, waves] of [['5-strid-monster', [['sparkbat', 'kobold', 'crawler']]], ['6-strid-mullvad-valnad', [['mole', 'wraith']]], ['7-strid-boss', [['lyktorm', 'kobold']]]]) {
  await steg((w) => { const s = window.__sh, { S, G } = s; S.rep = 820; S.battle = null; S.parties = []; S.heroes.forEach((h) => { h.hurt = 0; }); const q = { id: 'g' + w[0][0], qi: 60, r: 5, d: 4, kind: 'ghost', min: 60, client: 'miner', gold: 100, xp: 50, rep: 9, waves: w }; s.ST.startBattle(q, S.heroes.slice(0, 3).map((h) => h.id), null); G.go('battle'); }, waves);
  await bild(namn, 1600);
}
await steg(() => { const { S, G } = window.__sh; S.battle = null; G.go('guild'); });
await br.close(); srv.close();
console.log(fel.length ? 'SIDFEL:\n' + fel.join('\n') : 'inga sidfel'); process.exit(fel.length ? 1 : 0);
