// Prov för Glödgruvorna, vägarna och berättelserna (rapporten s211, s209, s210): node tools/glodprov.mjs [port]
// Ritar området och monstren (glodprov.html) och tar bilder i spelet i iPhone-mått. Bilderna hamnar i shots/glod/.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = +(process.argv[2] || 9171), OUT = 'shots/glod'; fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(PORT), fel = [];
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 1200, height: 2400 } });
pg.on('pageerror', (e) => fel.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });
await pg.goto(`http://127.0.0.1:${PORT}/tools/glodprov.html`); await pg.waitForFunction(() => window.klar, null, { timeout: 15000 }).catch(() => fel.push('glodprov.html blev inte klar'));
await pg.screenshot({ path: `${OUT}/0-omrade-och-monster.png` });
await pg.goto(`http://127.0.0.1:${PORT}/tools/vagarprov.html`); await pg.waitForFunction(() => window.klar, null, { timeout: 15000 }).catch(() => fel.push('vagarprov.html blev inte klar'));
await pg.screenshot({ path: `${OUT}/0b-vagar-mantlar-bossar.png` });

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
// hjältens väg (s209): hjälterutan, valet, figuren i vägens färger
const H0 = () => window.__sh.S.heroes[0];
await steg(() => { const { S, G } = window.__sh; S.battle = null; S.parties = []; S.gold = 5000; S.heroes.forEach((h) => { h.hurt = 0; h.path = ''; h.story = 0; h.mantle = 0; }); G.go('guild'); G.show('hero', { id: S.heroes[0].id }); });
await bild('8-hjalte-utan-vag');
await steg(() => { const { S, G } = window.__sh; G.swap('path', { id: S.heroes[0].id }); });
await bild('9-vagval');
await steg(() => { const { S, G } = window.__sh; S.heroes[0].path = 'bastion'; G.swap('path', { id: S.heroes[0].id }); });
await bild('10-vagval-vald');
await steg(() => { const { S, G } = window.__sh; G.swap('hero', { id: S.heroes[0].id }); });
await bild('11-hjalte-med-vag');
await steg(() => { const { S, G } = window.__sh; S.heroes[1].lvl = 26; G.swap('path', { id: S.heroes[1].id }); });
await bild('12-vagval-magiker');
// berättelsen (s210): rutan, lappen på tavlan, uppdraget och striden mot bossen
await steg(() => { const { S, G } = window.__sh; S.heroes[0].story = 2; G.swap('story', { id: S.heroes[0].id }); });
await bild('13-berattelse');
await steg(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.go('guild'); });
await bild('14-tavlan-med-berattelse');
await steg(() => { const { G } = window.__sh; const q = G.storyNotes()[0]; G.show('quest', { q, ids: [q.story.h], guest: null }); });
await bild('15-uppdrag-berattelse');
await steg(() => { const s = window.__sh, { S, G } = s; const q = G.storyNotes()[0]; G.close(); S.seen.autoOn = 1; s.ST.startBattle(q, S.heroes.slice(0, 3).map((h) => h.id), null); G.go('battle'); });
await bild('16-strid-berattelseboss', 1800);
await steg(() => { const { S } = window.__sh; const u = S.battle.units.find((x) => x.side === 'h' && x.cls === 'guardian'); if (u) u.lim = 100; });
for (let i = 0; i < 4; i++) await bild('17-genombrott-bastion-' + i, 650);
// striden spelas klart (hjältarna förstärkta) och belöningen ska föra berättelsen framåt: del 3 klar ger manteln
await steg(() => { const { S } = window.__sh; S.battle.units.filter((u) => u.side === 'h').forEach((u) => { u.atk *= 4; u.mag *= 4; u.mhp *= 8; u.hp = u.mhp; u.def *= 4; }); window.__fart = 6; });
for (let k = 0; k < 600; k++) { await sp.waitForTimeout(250); if (await steg(() => !window.__sh.S.battle || !!window.__sh.S.battle.over)) break; }
const utfall = await steg(() => { const s = window.__sh, h = s.S.heroes[0], B = s.S.battle; window.__fart = 1; if (B && !B.over) return 'striden blev inte klar'; const e = B ? s.ST.finishBattle() : s.S.log[0]; return { story: e?.story || null, del: h.story, mantel: h.mantle }; });
console.log('berättelsens strid:', JSON.stringify(utfall));
if (!utfall?.story?.mantle || utfall.del !== 3) fel.push('berättelsen gick inte framåt: ' + JSON.stringify(utfall));
await steg(() => { const { S } = window.__sh; S.seen.autoOn = 0; S.battle = null; S.heroes[0].story = 3; S.heroes[0].mantle = 0x2c4c9a; });
await steg(() => { const { S, G } = window.__sh; G.go('guild'); G.show('story', { id: S.heroes[0].id }); });
await bild('18-berattelse-klar');
await steg(() => { const { S, G } = window.__sh; const h = S.heroes[0]; G.queue.length = 0; G.close(); G.show('result', { e: { t: 0, qi: 0, r: 4, d: 5, res: 'win', si: 0, names: [h.name, h.name, h.name], gold: 1400, rep: 8, item: null, potion: 0, trophy: null, ups: [], chainDone: false, curio: null, curiosDone: false, festN: 0, heroes: [h.id], story: { cls: h.cls, p: 2, hid: h.id, name: h.name, mantle: h.mantle, gold: 600 } } }); });
await bild('19-resultat-mantel', 3500);
await steg(() => { const { S, G } = window.__sh; G.close(); S.battle = null; G.go('guild'); });
await br.close(); srv.close();
console.log(fel.length ? 'SIDFEL:\n' + fel.join('\n') : 'inga sidfel'); process.exit(fel.length ? 1 : 0);
