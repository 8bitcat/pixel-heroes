// Vågprovet: strider med flera vågor och boss ska gå hela vägen till sista vågen utan att skärmen fryser.
// Bakgrund (17 dec): när sista fienden i en våg dog bytte motorn ut B.units innan händelserna spelades upp,
// och strid.js slog upp den döda fienden i B.units → undefined → frame() kastade och spelet stod still.
// Hjältarna görs starka så att striden faktiskt når nästa våg (annars mäts bara förluster i våg 1).
//   node tools/vagprov.mjs            → «inga fel» eller en rad per strid som fastnade
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const PORT = 18981;
const TYP = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': TYP[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise((ok) => srv.listen(PORT, '127.0.0.1', ok));
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
const pg = await ctx.newPage(); let err = '';
pg.on('pageerror', (e) => { err = e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim(); });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`); await pg.waitForFunction(() => window.__sh?.ready);
// [område, svårighet]: alla uppdrag har 5–10 svärmar och en boss sist (18 dec), så varje strid får vänta upp till 400 s
const FALL = [[0, 2], [2, 3], [0, 4], [1, 4], [2, 5], [3, 4], [3, 5], [4, 4], [4, 5]];
const fel = [];
for (const [rg, dd] of FALL) {
  err = '';
  const vagor = await pg.evaluate(([rg, dd]) => {
    const s = window.__sh, { S, G } = s; S.seen.guide = 99; S.seen.autoOn = 1; S.parties = []; S.battle = null; S.heroes.forEach((h) => { h.hurt = 0; h.lvl = 10 + rg * 4; }); s.refreshBoard();
    if (!S.board.notes.length) s.refreshBoard(); const base = S.board.notes.find((x) => x.qi != null && !x.chain) || S.board.notes[0] || { id: 'prov', qi: 0 };
    const B = s.ST.startBattle({ ...base, qi: base.qi ?? 0, r: rg, d: dd, chain: null }, S.heroes.slice(0, 3).map((h) => h.id), null);
    B.units.filter((u) => u.side === 'h').forEach((u) => { u.atk *= 3; u.mag *= 3; u.mhp *= 6; u.hp = u.mhp; u.def *= 3; });
    G.go('battle'); window.__fart = 6;
    return B.waves.length;
  }, [rg, dd]);
  let slut = null;
  for (let k = 0; k < 1600 && !err; k++) {
    await pg.waitForTimeout(250);
    slut = await pg.evaluate(() => { const B = window.__sh.S.battle; return B?.over ? { over: B.over, wave: B.wave } : null; });
    if (slut) break;
  }
  const ok = !err && slut?.over === 'win' && slut.wave === vagor - 1;
  console.log(`${ok ? '✓' : '✗'} område ${rg} svårighet ${dd}: ${vagor} vågor, ${err ? 'FEL ' + err : slut ? `${slut.over} i våg ${slut.wave + 1}` : 'tog aldrig slut'}`);
  if (!ok) fel.push(`${rg}/${dd}`);
  if (err) { await pg.reload(); await pg.waitForFunction(() => window.__sh?.ready); }
  else await pg.evaluate(() => { window.__sh.S.battle = null; window.__sh.G.go('guild'); });
}
console.log(fel.length ? `FEL i ${fel.length} strider: ${fel.join(', ')}` : 'inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
