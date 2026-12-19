// Prov för rullsmedjan (rapporten 19 dec, s201): reglerna (tre extra → en av nästa sällsynthet, helst en som saknas,
// fyra legendariska → fanan Smedmästaren), knappen i albumet och raden på marknaden, smidesanimationen och fanan i salen.
// Inga sidfel får finnas. Skärmbilder i iPhone-mått (390×844, skala 3).
//   node tools/smedjaprov.mjs [utmapp] [port]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';

const OUT = path.resolve(process.argv[2] || 'shots/smedja'), PORT = +(process.argv[3] || 9151);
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
// tryck på en yta som spelet har anmält i G.rects (logiska bildpunkter → CSS-bildpunkter)
const tryck = async (key) => {
  const p = await pg.evaluate((key) => { const { G, V } = window.__sh, r = G.rects[key]; if (!r) return null; const b = document.getElementById('game').getBoundingClientRect(), k = b.width / V.W; return { x: b.left + (r.x + r.w / 2) * k, y: b.top + (r.y + r.h / 2) * k }; }, key);
  if (!p) { fel.push('ingen yta ' + key); return false; }
  await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(120); return true;
};

// ---------- ställ upp: en spelare med extra rullar i alla sällsyntheter ----------
const fore = await pg.evaluate(async () => {
  const { S, G, persist } = window.__sh, R = await import('/js/rullar.js');
  S.seen.guide = 99; S.seen.towerNews = 1; S.seen.weeklyNews = 1; S.stats.quests = 12; S.gold = 5000; G.queue.length = 0; G.close();
  S.scrolls = {};
  const by = (rar) => R.allScrolls().filter((id) => R.skillRar(id) === rar);
  const [c1, c2] = by('common'); S.scrolls[c1] = 3; S.scrolls[c2] = 3;          // 4 extra Common
  by('rare').slice(0, 2).forEach((id, i) => { S.scrolls[id] = i ? 2 : 3; });        // 3 extra Rare
  S.scrolls[by('vrare')[0]] = 2;                                                    // 1 extra Very rare
  by('legendary').slice(0, 2).forEach((id) => { S.scrolls[id] = 3; });              // 4 extra Legendary
  persist();
  return { common: by('common').length, rare: by('rare').length, owned: R.albumCount() };
});

// ---------- 1. reglerna i node-lika körningar i sidan ----------
const regler = await pg.evaluate(async () => {
  const { S } = window.__sh, R = await import('/js/rullar.js'), F = await import('/js/smedja.js');
  const out = {};
  out.spares = { common: F.sparesOf('common'), rare: F.sparesOf('rare'), vrare: F.sparesOf('vrare'), legendary: F.sparesOf('legendary') };
  out.can = { common: F.canForge('common'), rare: F.canForge('rare'), vrare: F.canForge('vrare'), legendary: F.canForge('legendary') };
  out.pick = F.forgePick('common');
  // takeSpares: allt eller inget
  const snap = JSON.stringify(S.scrolls);
  out.tooMany = R.takeSpares([out.pick[0], out.pick[0], out.pick[0], out.pick[0], out.pick[0]]);
  out.same = JSON.stringify(S.scrolls) === snap;
  return out;
});
prov('extra rullar räknas per sällsynthet', regler.spares.common === 4 && regler.spares.rare === 3 && regler.spares.vrare === 1 && regler.spares.legendary === 4, JSON.stringify(regler.spares));
prov('kan smida Common, Rare och Legendary men inte Very rare', regler.can.common && regler.can.rare && !regler.can.vrare && regler.can.legendary);
prov('tre rullar väljs, flest extra först', regler.pick.length === 3, regler.pick.join(','));
prov('takeSpares tar inget när det inte räcker', !regler.tooMany && regler.same);

// ---------- 2. albumet med knappen Smid ----------
await pg.evaluate(() => { const { G } = window.__sh; G.show('album'); });
await pg.waitForTimeout(400);
await bild('1-album');
prov('knappen Smid i albumet', await tryck('albumforge'));
await pg.waitForTimeout(400);
prov('albumet öppnar smedjan', await pg.evaluate(() => window.__sh.G.modal === 'forge'));
await bild('2-smedjan');

// ---------- 3. smid Common: animationen och resultatet ----------
const fore2 = await pg.evaluate(() => JSON.stringify(window.__sh.S.scrolls));
await tryck('forge_common');
for (const [ms, n] of [[150, '3a-rullarna-flyger'], [500, '3b-forsta-slaget'], [400, '3c-tredje-slaget'], [450, '3d-gloden'], [900, '3e-ny-rulle']]) { await pg.waitForTimeout(ms); await pg.screenshot({ path: path.join(OUT, n + '.png') }); }
const efter = await pg.evaluate(async () => {
  const { S, G } = window.__sh, R = await import('/js/rullar.js'), F = await import('/js/smedja.js');
  const an = G.mdata?.an, got = an?.res?.got;
  return { got, used: an?.res?.used, spares: F.sparesOf('common'), rareOf: got ? R.skillRar(got.id) : '', n: S.smedja.n, scrolls: S.scrolls };
});
const b0 = JSON.parse(fore2);
prov('smidningen tog tre Common', efter.spares === 1 && efter.used?.length === 3, `kvar ${efter.spares}`);
prov('den nya rullen är Rare', efter.rareOf === 'rare', efter.got?.id);
prov('den nya rullen saknades i albumet', efter.got && !b0[efter.got.id] && !efter.got.dup, efter.got?.id);
prov('smidningen räknas', efter.n === 1);

// ---------- 4. fyra legendariska ger fanan Smedmästaren ----------
await pg.waitForTimeout(1500);
await tryck('forge_legendary');
await pg.waitForTimeout(2600);
await bild('4-fanan-smidd');
const fana = await pg.evaluate(async () => { const { S } = window.__sh, ST = await import('/js/state.js'), F = await import('/js/smedja.js'); return { ban: S.smedja.ban, owned: ST.bannerOwned('smith'), cur: ST.banner(), again: F.canForge('legendary'), leg: F.sparesOf('legendary') }; });
prov('fanan Smedmästaren är smidd och vald', fana.ban === 1 && fana.owned && fana.cur === 'smith');
prov('fanan smids bara en gång', !fana.again && fana.leg === 0);

// ---------- 5. marknaden, salen och utseenderutan ----------
await pg.evaluate(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.close(); G.shopTab = 'marknad'; G.go('shop'); });
await pg.waitForTimeout(500);
await pg.evaluate(async () => { const UI = await import('/js/ui.js'); UI.scrollTo('shop_marknad', 9999); });
await pg.waitForTimeout(500);
await bild('5-marknaden');
prov('raden Rullsmedjan på marknaden', await tryck('marketforge'));
await pg.waitForTimeout(300);
prov('marknaden öppnar smedjan', await pg.evaluate(() => window.__sh.G.modal === 'forge'));
await pg.evaluate(() => { const { G } = window.__sh; G.close(); G.go('guild'); });
await pg.waitForTimeout(400);
await pg.evaluate(() => window.__sh.G.hallTo('fire'));
await pg.waitForTimeout(500);
await bild('6-salen-fanan');
await pg.evaluate(() => { const { G } = window.__sh; G.show('decor'); });
await pg.waitForTimeout(500);
await bild('7-utseende');

// ---------- 6. gammal sparfil utan smedja ----------
const gammal = await pg.evaluate(async () => { const { S } = window.__sh, F = await import('/js/smedja.js'); delete S.smedja; return { done: F.masterDone(), can: typeof F.canForge('common') }; });
prov('gammal sparfil utan S.smedja fungerar', gammal.done === false && gammal.can === 'boolean');

console.log(`\nSmedjan: ${ok.length} godkända, ${fel.length} fel. Bilder i ${OUT}`);
for (const o of ok) console.log('  ok   ' + o);
for (const f of fel) console.log('  FEL  ' + f);
await br.close(); srv.close();
process.exit(fel.length ? 1 : 0);
