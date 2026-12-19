// Prov för ljudvarianterna (Carl 19 dec: «lägg på alla ljudeffekterna som du har och cirkla mellan dem, förutom
// stridsrop där ska du ha ljud 1, på monster besegrat rätt ljud till rätt monster»). Kollar via _sound.spelat:
//   – hit, tap och bark_guardian spelas i tur och ordning 1, 2, 3, 4, 1 …
//   – shout har ingen rotation och spelar audio/sfx/shout.m4a (variant 1)
//   – dodsljud(typ) ger md_<typ> för varje monster i MONSTERS när dödsljuden finns, och det ljudet hörs
//   – en variant som saknas (404) hoppas över, och rotationen fortsätter med de andra
//   node tools/ljud-variant-prov.mjs [port]   → exit 1 vid fel
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const PORT = +(process.argv[2] || 19400 + Math.floor(Math.random() * 300));
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [], ok = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/audio/sfx/coins_2.m4a', (r) => r.fulfill({ status: 404, body: '' }));   // en saknad variant
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch`);
await pg.waitForFunction(() => window.__sh?.ready);
await pg.evaluate(() => { window.__sh.G.close?.(); window.__sh.S.tips = 99; });
await pg.mouse.click(200, 300);
await pg.waitForTimeout(2500);

const r = await pg.evaluate(async () => {
  const { _sound, play, dodsljud } = await import('/js/sound.js');
  const { VAR } = await import('/js/ljudvar.js');
  const { MONSTERS } = await import('/js/data.js');
  const vila = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const serie = async (n, ggr, ...arg) => {
    play(n, ...arg); await vila(900);   // första: laddar alla varianter
    _sound.spelat.length = 0;
    for (let i = 0; i < ggr; i++) { play(n, ...arg); await vila(450); }
    return _sound.spelat.map((x) => `${x.fil}#${x.v || '-'}`);
  };
  const ut = {};
  ut.hit = await serie('hit', 5, 0.6);
  ut.tap = await serie('tap', 5, 0.3);
  ut.bark = await serie('bark_guardian', 5, 0.5);
  ut.coins = await serie('coins', 4, 0.5);
  ut.shout = await serie('shout', 2, 0.6);
  const typer = Object.keys(MONSTERS);
  ut.md = typer.map((t) => [t, dodsljud(t, MONSTERS[t].base), MONSTERS[t].base]);
  ut.okand = dodsljud('finns_inte');
  const t0 = typer.find((t) => VAR['md_' + t]);
  ut.mdSpelat = t0 ? await serie(dodsljud(t0), 2, 0.55, 1, 0.7, 'monster_die') : null;
  ut.t0 = t0;
  ut.VAR = VAR;
  return ut;
});
await b.close(); srv.close();

const vant = (txt, fick, ska) => (JSON.stringify(fick) === JSON.stringify(ska) ? ok : fel).push(`${txt}: ${JSON.stringify(fick)}${JSON.stringify(fick) === JSON.stringify(ska) ? '' : ' (väntat ' + JSON.stringify(ska) + ')'}`);
// rotationen fortsätter där uppvärmningen slutade (variant 1 hördes där), så serien börjar på 2
const rot = (n, f, ggr) => Array.from({ length: ggr }, (_, i) => `${f}#${(i + 1) % r.VAR[n] + 1}`);
vant('hit turas om', r.hit, rot('hit', 'hit', 5));
vant('tap turas om', r.tap, rot('tap', 'tap', 5));
vant('väktarens rop turas om', r.bark, rot('bark_guardian', 'bark_guardian', 5));
vant('coins hoppar över den saknade variant 2', r.coins, ['coins#3', 'coins#4', 'coins#1', 'coins#3']);
vant('shout: bara variant 1 (shout.m4a, ingen rotation)', r.shout, ['shout#-', 'shout#-']);
(!r.VAR.shout ? ok : fel).push('shout står inte i ljudvar.js');
const md = Object.keys(r.VAR).filter((n) => n.startsWith('md_'));
if (md.length) {
  const utan = r.md.filter(([t, n, bas]) => n !== 'md_' + (bas || t)).map(([t]) => t);   // berättelsebossarna låter som sitt grundmonster
  vant('monster utan eget dödsljud', utan, []);
  vant(`dödsljudet för ${r.t0} hörs och turas om`, r.mdSpelat, [`md_${r.t0}#2`, `md_${r.t0}#3`]);
} else ok.push('(dödsljuden per monster är inte inlagda än, bara det allmänna provas)');
vant('okänt monster får det allmänna dödsljudet', r.okand, 'monster_die');
console.log(ok.map((s) => '✓ ' + s).join('\n'));
if (fel.length) { console.log(fel.map((s) => '✗ ' + s).join('\n')); process.exit(1); }
console.log('\nVarianterna turas om, stridsropet är variant 1 och monstren har sina egna dödsljud.');
