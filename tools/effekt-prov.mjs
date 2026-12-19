// Prov för ljudeffekterna (BESLUT.md 17 dec, tools/effekter.py): spelet startas i Chromium, första trycket låser upp
// ljudet, och sedan kontrolleras att
//   1. varje effekt i SFX laddas från audio/sfx/ (ingen 404, ingen i `missing`),
//   2. ingen effekt faller tillbaka på syntljud (räknar OscillatorNode: ska vara 0 när alla effekter och blip spelats,
//      och när spelet självt öppnar och stänger rutor),
//   3. varje fil är kort (≤ 1,5 s, tap ≤ 0,15 s, de nya AI-ljuden i ALT ≤ 3,5 s) och börjar direkt (≤ 15 ms tystnad).
// De nya ljuden (nycklarna i _sound.ALT) får saknas tills Carl valt dem, men då ska reservkedjan sluta i en fil som finns.
//   node tools/effekt-prov.mjs   → exit 1 vid fel
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const srv = await startServer(8989);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [], ok = [], saknas = [], nyaSaknas = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
pg.on('response', (r) => { if (/\/audio\/sfx\//.test(r.url()) && r.status() >= 400) saknas.push(r.url().split('/').pop()); });
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.addInitScript(() => {
  window.__osc = 0;
  const C = window.AudioContext || window.webkitAudioContext;
  const orig = C.prototype.createOscillator;
  C.prototype.createOscillator = function () { window.__osc++; return orig.call(this); };
});
await pg.goto('http://127.0.0.1:8989/?lang=sv&notch');
await pg.waitForFunction(() => window.__sh?.ready);
await pg.evaluate(() => { window.__sh.G.close?.(); window.__sh.S.tips = 99; });
await pg.mouse.click(200, 300);   // första trycket låser upp ljudet och förladdar effekterna
await pg.waitForTimeout(2500);

const r = await pg.evaluate(async () => {
  const { _sound, play, blip } = await import('/js/sound.js');
  const info = {};
  for (const n of _sound.SFX) {
    const bb = _sound.bufs.get(`audio/sfx/${n}_1.m4a`) || _sound.bufs.get(`audio/sfx/${n}.m4a`);   // variant 1 om ljudet har varianter (19 dec)
    if (!bb) { info[n] = null; continue; }
    const d = bb.getChannelData(0); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v));
    let i = 0; while (i < d.length && Math.abs(d[i]) < pk * 0.01) i++;
    info[n] = { langd: +bb.duration.toFixed(3), lead: +(i / bb.sampleRate * 1000).toFixed(1), ai: _sound.bufs.has(`audio/sfx/${n}_1.m4a`) };
  }
  const fore = window.__osc;
  for (const n of _sound.SFX) { play(n, 0.5); await new Promise((ok) => setTimeout(ok, 30)); }
  play('klick'); for (const p of ['lag', 'mellan', 'hog']) { blip(p); await new Promise((ok) => setTimeout(ok, 80)); }
  const reserv = {};
  for (const n of Object.keys(_sound.ALT)) { let k = n; while (k && !_sound.bufs.get(`audio/sfx/${k}_1.m4a`) && !_sound.bufs.get(`audio/sfx/${k}.m4a`)) k = _sound.ALT[k]; reserv[n] = k || null; }
  return { info, reserv, alt: Object.keys(_sound.ALT), missing: [..._sound.missing], osc: window.__osc - fore, fore };
});
// spelet självt: öppna och stäng en ruta (oppna/stang), gå mellan skärmar (tap)
await pg.evaluate(() => { const { G } = window.__sh; G.show('reward', { icon: 'star', title: 'Prov', body: 'Prov' }); G.close(); G.go('guild'); });
await pg.waitForTimeout(400);
const oscSpel = await pg.evaluate(() => window.__osc);
await b.close(); srv.close();

const nytt = new Set(r.alt), fil = (p) => p.split('/').pop().replace(/\.m4a$/, '');
for (const [n, x] of Object.entries(r.info)) {
  if (!x && nytt.has(n)) { (r.reserv[n] ? ok : fel).push(`${n}: saknas ännu, spelas som ${r.reserv[n] || 'syntljud'}`); nyaSaknas.push(n); continue; }
  if (!x) { fel.push(`${n}: laddades inte`); continue; }
  const max = n === 'tap' ? 0.15 : nytt.has(n) || x.ai ? 3.5 : 1.5;   // AI-varianterna (19 dec) får vara längre än de gamla CC0-ljuden
  (x.langd <= max && x.lead <= 15 ? ok : fel).push(`${n}: ${x.langd} s, ${x.lead} ms tystnad i början`);
}
const mfx = r.missing.filter((p) => p.includes('/sfx/') && !nytt.has(fil(p)));
const saknas2 = saknas.filter((p) => !nytt.has(fil(p)));
(mfx.length ? fel : ok).push(`missing i audio/sfx (syntreserv): ${JSON.stringify(mfx)}`);
(saknas2.length ? fel : ok).push(`404 i audio/sfx (utom nya ljud som inte valts än): ${JSON.stringify(saknas2)}`);
(r.osc === 0 ? ok : fel).push(`syntljud när alla ${Object.keys(r.info).length} effekter + blip spelades: ${r.osc} oscillatorer`);
(oscSpel === r.fore + r.osc ? ok : fel).push(`syntljud när spelet öppnade/stängde en ruta: ${oscSpel - r.fore - r.osc} oscillatorer`);
console.log(ok.map((s) => '✓ ' + s).join('\n'));
if (fel.length) { console.log(fel.map((s) => '✗ ' + s).join('\n')); process.exit(1); }
console.log(`\nAlla ${Object.keys(r.info).length} effekter laddas från fil eller reserv (${nyaSaknas.length} nya saknas ännu), inget syntljud.`);
