// Prov för bestiariet (rapporten 19 dec, s206): segrarna räknas per monster efter striden, sidorna öppnas vid 1, 10
// och 50 segrar, ett helt område ger en fana, boken på kuriosahyllan och knappen i kuriosahyllans ruta.
// Inga sidfel får finnas. Skärmbilder i iPhone-mått (390×844, skala 3).
//   node tools/bestiarieprov.mjs [utmapp] [port]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';

const OUT = path.resolve(process.argv[2] || 'shots/bestiarium'), PORT = +(process.argv[3] || 9154);
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const fel = [], ok = [];
const prov = (namn, villkor, extra = '') => { (villkor ? ok : fel).push(namn + (extra ? ' (' + extra + ')' : '')); };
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

// ---------- 1. reglerna ----------
const regler = await pg.evaluate(async () => {
  const { S, G } = window.__sh, B = await import('/js/bestiarium.js'), ST = await import('/js/state.js'), D = await import('/js/data.js'), BR = await import('/js/berattelser.js');
  S.seen.guide = 99; S.seen.towerNews = 1; S.seen.weeklyNews = 1; S.stats.quests = 12; G.queue.length = 0; G.close();
  S.kills = {}; S.bestSeen = 0;
  const o = {};
  o.alla = B.CHAP.flat().length; o.finns = B.CHAP.flat().every((t) => D.MONSTERS[t]); o.bossar = D.BOSS.every((t) => B.CHAP.flat().includes(t));
  o.saknas = Object.keys(D.MONSTERS).filter((t) => B.inBook(t) && !B.CHAP.flat().includes(t));
  // hjältarnas berättelsebossar (s210) är omfärgade varianter och står inte i boken
  const sb = Object.values(BR.STORY).map((x) => x.boss.id);
  o.berattelse = { n: sb.length, alla: sb.every((t) => D.MONSTERS[t] && !B.inBook(t)), iBoken: sb.filter((t) => B.CHAP.flat().includes(t)) };
  o.kapitel = B.CHAP.length; o.omraden = D.REGIONS.length;
  // en strid: två vågor klara, i den tredje föll en av två
  const strid = { q: { id: 'x', r: 0, d: 1 }, waves: [['jelly', 'goblin'], ['jelly'], ['boar', 'bee']], wave: 2, units: [{ side: 'm', ko: true, type: 'boar' }, { side: 'm', ko: false, type: 'bee' }, { side: 'h', ko: true, type: undefined }] };
  ST.countKills(strid);
  o.efter = { ...S.kills };
  o.steg = [B.stage('jelly'), B.stage('bee')];
  S.kills.jelly = 9; ST.countKills({ q: {}, waves: [['jelly']], wave: 1, units: [] });
  o.steg10 = B.stage('jelly');
  S.kills.jelly = 50; o.steg50 = B.stage('jelly');
  // ett helt område: alla sex i Ängsmarken med 10 segrar
  o.fanaFore = ST.bannerOwned('best0');
  for (const t of B.CHAP[0]) S.kills[t] = Math.max(S.kills[t] | 0, 10);
  o.fanaEfter = ST.bannerOwned('best0'); o.klar = B.regionDone(0); o.annan = ST.bannerOwned('best1');
  o.nya = B.hasNew();
  o.fanor = D.BANNERS.filter((b) => /^best/.test(b.id)).length;
  return o;
});
await pg.waitForTimeout(3500);   // prestationsrutan från uppställningen hinner gå bort
prov('32 monster i boken, alla finns och alla bossar är med', regler.alla === 32 && regler.finns && regler.bossar && !regler.saknas.length, regler.alla + ' ' + regler.saknas.join(','));
prov('ett kapitel per område (sex med Glödgruvorna)', regler.kapitel === 6 && regler.omraden === 6, regler.kapitel + '/' + regler.omraden);
prov('berättelsebossarna räknas bort och står inte i boken', regler.berattelse.n > 0 && regler.berattelse.alla && !regler.berattelse.iBoken.length, JSON.stringify(regler.berattelse));
prov('segrarna räknas efter striden (klarade vågor + fallna)', regler.efter.jelly === 2 && regler.efter.goblin === 1 && regler.efter.boar === 1 && !regler.efter.bee, JSON.stringify(regler.efter));
prov('1 seger öppnar bilden', regler.steg[0] === 1 && regler.steg[1] === 0);
prov('10 segrar öppnar berättelsen, 50 den svaga punkten', regler.steg10 === 2 && regler.steg50 === 3);
prov('ett helt område ger fanan', !regler.fanaFore && regler.fanaEfter && regler.klar && !regler.annan);
prov('sex nya fanor', regler.fanor === 6);
prov('nya sidor syns som en prick', regler.nya);

// ---------- 2. salen: boken på kuriosahyllan ----------
await pg.evaluate(() => { const { G } = window.__sh; G.close(); G.go('guild'); });
await pg.waitForTimeout(400);
await pg.evaluate(() => window.__sh.G.hallTo?.('door'));
await pg.waitForTimeout(900);
await bild('1-salen-boken');
prov('bokpulpeten står vid kuriosahyllan', !!(await pg.evaluate(() => window.__sh.G.rects.bestbook)));
await tryck('bestbook'); await pg.waitForTimeout(400);
const ar = await pg.evaluate(() => !!window.__sh.G.rects.bestok);
prov('trycket på boken öppnar bestiariet', ar);
await bild('2-boken-angsmarken');
prov('prick borta när boken öppnats', !(await pg.evaluate(async () => (await import('/js/bestiarium.js')).hasNew())));
// en sida med allt öppet (Pölgelé, 50 segrar) och en med bara bilden
await tryck('best_jelly'); await bild('3-polgele-alla-sidor');
await pg.evaluate(() => { window.__sh.S.kills.boar = 3; });
await tryck('best_boar'); await bild('4-taggsvin-bara-bild');
await pg.evaluate(() => { window.__sh.S.kills.boar = 10; });
// nästa kapitel: inget mött än (skuggor)
await tryck('bestnext'); await pg.waitForTimeout(200); await bild('5-dystermyren-skuggor');
// en boss med berättelse
await pg.evaluate(() => { const S = window.__sh.S; S.kills.dragon = 12; S.kills.imp = 55; });
await tryck('bestnext'); await tryck('bestnext'); await tryck('best_dragon'); await bild('6-sotdraken');
await tryck('best_imp'); await bild('7-sotdjavul');
// det sjätte kapitlet: Glödgruvorna med Lyktormen (s211), alla mötta och fanan ännu låst
await pg.evaluate(async () => { const S = window.__sh.S, B = await import('/js/bestiarium.js'); for (const t of B.CHAP[5]) S.kills[t] = 10; S.kills.lyktorm = 55; S.kills.wraith = 3; });
await tryck('bestnext'); await tryck('bestnext'); await pg.waitForTimeout(150);
prov('sjätte kapitlet har Glödgruvornas sex monster', !!(await pg.evaluate(() => ['sparkbat', 'crawler', 'kobold', 'wraith', 'mole', 'lyktorm'].every((t) => window.__sh.G.rects['best_' + t]))));
await tryck('best_lyktorm'); await bild('7b-lyktormen');
await tryck('best_kobold'); await bild('7c-gruvkobold');
await tryck('best_wraith'); await bild('7d-lyktvalnad-fana-last');
await tryck('bestok'); await pg.waitForTimeout(200);

// ---------- 3. kuriosahyllans ruta och gillets utseende ----------
await pg.evaluate(() => { const { G } = window.__sh; G.close(); G.show('curios'); });
await pg.waitForTimeout(300);
prov('knappen Bestiariet i kuriosahyllans ruta', !!(await pg.evaluate(() => window.__sh.G.rects.curiobest)));
await bild('8-kuriosahyllan');
await tryck('curiobest'); await pg.waitForTimeout(300);
prov('knappen öppnar bestiariet', !!(await pg.evaluate(() => window.__sh.G.rects.bestok)));
await pg.evaluate(() => { const { G } = window.__sh; G.close(); G.close(); G.close(); G.show('decor'); });
await pg.waitForTimeout(300); await bild('9-gillets-utseende');
const satt = await pg.evaluate(async () => { const ST = await import('/js/state.js'); return ST.setBanner('best0') && ST.banner() === 'best0'; });
prov('fanan Ekbladet går att välja', satt);
// Glödådran: alla sex i Glödgruvorna med 10 segrar
const g5 = await pg.evaluate(async () => { const { S } = window.__sh, ST = await import('/js/state.js'), B = await import('/js/bestiarium.js'); for (const t of B.CHAP[5]) S.kills[t] = Math.max(S.kills[t] | 0, 10); return B.regionDone(5) && ST.bannerOwned('best5') && ST.setBanner('best5') && ST.banner() === 'best5'; });
prov('fanan Glödådran går att få och välja', g5);
await pg.waitForTimeout(200); await bild('9b-gillets-utseende-glodadran');
await pg.evaluate(() => { const { G } = window.__sh; G.close(); G.go('guild'); });
await pg.waitForTimeout(300);
await pg.evaluate(() => window.__sh.G.hallTo('fire'));
await pg.waitForTimeout(900); await bild('9c-salen-glodadran');
await pg.evaluate(async () => { const ST = await import('/js/state.js'); ST.setBanner('best0'); });
await pg.evaluate(() => { const { G } = window.__sh; G.close(); G.go('guild'); });
await pg.waitForTimeout(300);
await pg.evaluate(() => window.__sh.G.hallTo('fire'));
await pg.waitForTimeout(900); await bild('10-salen-fanan');

// ---------- 4. ny sida-notisen och gammal sparfil ----------
const notis = await pg.evaluate(async () => { const { S } = window.__sh, ST = await import('/js/state.js'); S.kills.toad = 9; ST.countKills({ q: {}, waves: [['toad']], wave: 1, units: [] }); return S.kills.toad; });
prov('den tionde segern räknas', notis === 10);
await pg.waitForTimeout(200); await bild('11-notis-ny-sida');
const gammal = await pg.evaluate(async () => { const { S } = window.__sh, B = await import('/js/bestiarium.js'); delete S.kills; delete S.bestSeen; return { st: B.stage('jelly'), nya: B.hasNew(), done: B.regionDone(0) }; });
prov('gammal sparfil utan S.kills fungerar', gammal.st === 0 && gammal.nya === false && gammal.done === false);
await pg.evaluate(() => { const { G } = window.__sh; G.show('bestiary', {}); });
await pg.waitForTimeout(300); await bild('12-gammal-sparfil');

await br.close(); srv.close?.();
console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
if (fel.length) { console.log('\nFEL (' + fel.length + '):\n  ' + fel.join('\n  ')); process.exit(1); }
console.log('\nInga fel. Bilder i ' + OUT);
process.exit(0);
