// Prov utan nät (Apple 2.1a): alla anrop utanför den egna servern bryts. Spelet ska starta, alla flikar och rutor ska
// ritas och en strid ska gå att starta utan sidfel. node tools/utan-nat.mjs → exit 1 vid fel
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, bypassCSP: true }), pg = await ctx.newPage(), errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1`); await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 15000 });
const tom = async (namn) => { const n = await pg.evaluate(() => { const c = document.getElementById('game'), d = c.getContext('2d').getImageData(0, c.height * 0.45 | 0, c.width, c.height * 0.3 | 0).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size; }); if (n < 4) errs.push(`${namn}: ytan är tom (${n} färger)`); };
for (const s of ['guild', 'heroes', 'map', 'shop', 'friends']) { await pg.evaluate((s) => { const { G, S } = window.__sh; S.seen.guide = 99; G.queue.length = 0; G.close(); G.go(s); }, s); await pg.waitForTimeout(500); await tom(s); }
await pg.evaluate(() => { const { S, ST, G } = window.__sh; G.queue.length = 0; G.close(); ST.startBattle({ id: 'x', qi: 0, r: 0, d: 1, kind: 'slime', waves: [['jelly', 'boar']], lvl: 3, gold: 10, xp: 10 }, S.heroes.slice(0, 3).map((h) => h.id)); G.go('battle'); });
await pg.waitForTimeout(1500); await tom('battle');
await br.close(); srv.close(); console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel'); process.exit(errs.length ? 1 : 0);
