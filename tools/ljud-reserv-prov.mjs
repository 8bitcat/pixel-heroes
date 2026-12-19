// Prov för reservljuden (de nya AI-ljuden 19 dec; varianterna <namn>_<k>.m4a svarar också 404 här): ett nytt ljud som Carl inte valt saknas i audio/sfx/, och då ska
// spelet spela reserven i ALT (sound.js) i stället, inte bli tyst och inte syntljud. Här låtsas servern att crit.m4a,
// bark_guardian.m4a, skill_up.m4a och page.m4a saknas (404), och provet kollar vad som hördes via _sound.spelat:
//   crit → hit, bark_guardian → bark_knight, skill_up → levelup, page med reserv tap → tap,
//   monster_hit med reserv null (läggs ovanpå slaget) → tyst, och att ett ljud som finns (hit) spelas som sig självt.
//   node tools/ljud-reserv-prov.mjs [port]   → exit 1 vid fel
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const PORT = +(process.argv[2] || 19100 + Math.floor(Math.random() * 300));   // slumpad, så att parallella sessioner inte krockar
const SAKNAS = ['crit', 'bark_guardian', 'skill_up', 'page', 'monster_hit'];
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [], ok = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
for (const n of SAKNAS) { await pg.route(`**/audio/sfx/${n}.m4a`, (r) => r.fulfill({ status: 404, body: '' })); await pg.route(`**/audio/sfx/${n}_*.m4a`, (r) => r.fulfill({ status: 404, body: '' })); }   // också varianterna (19 dec)
await pg.addInitScript(() => {
  window.__osc = 0;
  const C = window.AudioContext || window.webkitAudioContext;
  const orig = C.prototype.createOscillator;
  C.prototype.createOscillator = function () { window.__osc++; return orig.call(this); };
});
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch`);
await pg.waitForFunction(() => window.__sh?.ready);
await pg.evaluate(() => { window.__sh.G.close?.(); window.__sh.S.tips = 99; });
await pg.mouse.click(200, 300);   // första trycket låser upp ljudet och förladdar effekterna
await pg.waitForTimeout(2500);

const r = await pg.evaluate(async () => {
  const { _sound, play } = await import('/js/sound.js');
  const vila = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const fore = window.__osc, ut = {};
  const prov = async (nyckel, ...arg) => { _sound.spelat.length = 0; play(...arg); await vila(500); ut[nyckel] = _sound.spelat.map((x) => ({ ...x })); };
  await prov('crit', 'crit', 0.9, 1);
  await prov('crit_ar', 'crit', 0.9, 1, 0.85);
  await prov('bark_guardian', 'bark_guardian', 0.5, 1);
  await prov('skill_up', 'skill_up', 0.7);
  await prov('page', 'page', 0.8, 1, 1, 'tap');
  await prov('monster_hit', 'monster_hit', 0.4, 1, 1, null);
  await prov('hit', 'hit', 0.6, 1);
  return { ut, osc: window.__osc - fore, missing: [..._sound.missing] };
});
await b.close(); srv.close();

const fil = (k) => r.ut[k].map((x) => x.fil);
const vant = (k, ska, txt) => {
  const f = fil(k);
  (JSON.stringify(f) === JSON.stringify(ska) ? ok : fel).push(`${txt}: hördes ${JSON.stringify(f)} (väntat ${JSON.stringify(ska)})`);
};
vant('crit', ['hit'], "play('crit') utan crit.m4a");
const ar = r.ut.crit_ar[0];
(ar && ar.fil === 'hit' && Math.abs(ar.rate - 0.85) <= 0.85 * 0.06 ? ok : fel).push(`play('crit', 0.9, 1, 0.85) spelar hit i reservfarten 0,85: ${JSON.stringify(ar)}`);
vant('bark_guardian', ['bark_knight'], "play('bark_guardian') (väktarens rop, filen heter bark_knight)");
vant('skill_up', ['levelup'], "play('skill_up') utan skill_up.m4a");
vant('page', ['tap'], "play('page', …, 'tap') utan page.m4a (bladet i guiden låter som trycket förut)");
vant('monster_hit', [], "play('monster_hit', …, null) utan fil (lager ovanpå slaget, tyst)");
vant('hit', ['hit'], "play('hit') när filerna finns");
const m = SAKNAS.filter((n) => r.missing.includes(`audio/sfx/${n}.m4a`));
(m.length === SAKNAS.length ? ok : fel).push(`404-filerna hamnade i missing: ${JSON.stringify(m)}`);
(r.osc === 0 ? ok : fel).push(`syntljud: ${r.osc} oscillatorer`);
console.log(ok.map((s) => '✓ ' + s).join('\n'));
if (fel.length) { console.log(fel.map((s) => '✗ ' + s).join('\n')); process.exit(1); }
console.log('\nReservljuden fungerar: saknade nya ljud spelas som det gamla ljudet på samma ställe.');
