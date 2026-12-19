// Prov: i en riktig strid hörs varje besegrat monsters eget dödsljud (md_<typ>, Carl 19 dec «rätt ljud till rätt
// monster»), och träffarna turas om mellan varianterna. Gillet → lappen → bästa gruppen → till strid → auto.
//   node tools/ljud-strid-prov.mjs [port]   → exit 1 vid fel
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = +(process.argv[2] || 19700 + Math.floor(Math.random() * 200));
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const fel = [], ok = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
const ev = (f, a) => pg.evaluate(f, a);
const tapR = async (k) => {
  const r = await ev((k) => window.__sh.G.rects[k], k); if (!r) throw new Error('ingen ruta ' + k);
  const p = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [r.x + r.w / 2, r.y + r.h / 2]);
  await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(250);
};
await ev(() => { const { S } = window.__sh; S.seen.guide = 99; S.seen.towerNews = 1; S.seen.weeklyNews = 1; });
await pg.mouse.click(200, 300); await pg.waitForTimeout(1500);   // låser upp ljudet
await ev(() => { const s = window.__sh; s.G.show('quest', { q: s.S.board.notes[0], ids: [], guest: null }); });
await pg.waitForTimeout(400); await tapR('best'); await tapR('send'); await pg.waitForTimeout(1500);
await ev(async () => {   // samla allt som hörs (spelat håller bara de 40 senaste)
  const { _sound } = await import('/js/sound.js'); window.__hort = [];
  const push = _sound.spelat.push.bind(_sound.spelat);
  _sound.spelat.push = (...x) => { window.__hort.push(...x.map((y) => ({ ...y }))); return push(...x); };
});
if (await ev(() => !!window.__sh.G.rects.auto)) await tapR('auto');
for (let k = 0; k < 400; k++) { if (await ev(() => !window.__sh.S.battle || window.__sh.S.battle.over)) break; if (await ev(() => !!window.__sh.G.rects.auto && !window.__sh.S.battle?.auto)) await tapR('auto').catch(() => {}); await pg.waitForTimeout(250); }
// striden är slut i tillståndet innan sista fallet har spelats upp: vänta tills resultatet visas (eller 15 s)
for (let k = 0; k < 60 && !(await ev(() => !!window.__sh.G.rects.cont || !!window.__sh.G.rects.chest)); k++) await pg.waitForTimeout(250);
await pg.waitForTimeout(800);
const r = await ev(async () => {
  const B = window.__sh.S.battle, { MONSTERS } = await import('/js/data.js');
  const doda = (B?.units || []).filter((u) => u.side === 'm' && u.ko).map((u) => ({ typ: u.type, bas: MONSTERS[u.type]?.base }));
  return { over: B?.over, doda, hort: window.__hort, typer: Object.keys(MONSTERS) };
});
await br.close(); srv.close();
const dod = r.hort.filter((x) => x.namn.startsWith('md_') || x.namn === 'monster_die');
const hit = r.hort.filter((x) => x.namn === 'hit' && x.fil === 'hit').map((x) => x.v);
ok.push(`striden slutade: ${r.over}, besegrade: ${JSON.stringify(r.doda.map((d) => d.typ))}`);
(r.doda.length ? ok : fel).push(`minst ett monster besegrat (${r.doda.length})`);
// units har bara sista vågen: varje besegrad där ska höras, och varje dödsljud ska höra till ett monster som finns
const vantat = [...new Set(r.doda.map((d) => 'md_' + (d.bas || d.typ)))], hordes = new Set(dod.map((x) => x.namn));
(vantat.every((n) => hordes.has(n)) ? ok : fel).push(`sista vågens besegrade hördes: ${JSON.stringify(vantat)} i ${JSON.stringify(dod.map((x) => `${x.fil}#${x.v || '-'}`))}`);
(dod.every((x) => r.typer.includes(x.namn.slice(3))) ? ok : fel).push('varje dödsljud hör till ett monster i spelet');
(dod.every((x) => x.fil === x.namn) ? ok : fel).push('dödsljuden spelades från monstrets egna filer, inte reserven');
(new Set(hit).size > 1 ? ok : fel).push(`träffarna turas om: varianter ${JSON.stringify(hit.slice(0, 12))}`);
console.log(ok.map((s) => '✓ ' + s).join('\n'));
if (fel.length) { console.log(fel.map((s) => '✗ ' + s).join('\n')); process.exit(1); }
console.log('\nI striden hörs varje monsters eget dödsljud.');
