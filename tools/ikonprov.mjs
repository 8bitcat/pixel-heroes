// Ett ark med alla ikoner (16×16) förstorade, för att granska dem: node tools/ikonprov.mjs <utfil.png>
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const ut = process.argv[2] || 'shots/ikoner.png';
const PORT = 9100 + Math.floor(Math.random() * 400), srv = await startServer(PORT);
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1040, height: 1700 } });
const fel = [];
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
await pg.evaluate(async () => {
  const A = await import('/js/art.js'), D = await import('/js/data.js'), names = [...A.iconNames(), ...new Set(A.itemNames(D.ITEMS))], Z = 5, per = 12;
  const cv = Object.assign(document.createElement('canvas'), { width: per * 17 * Z, height: Math.ceil(names.length / per) * 2 * 18 * Z }), c = cv.getContext('2d');
  cv.id = 'ark'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99'; document.body.appendChild(cv);
  const t = Object.assign(document.createElement('canvas'), { width: per * 17, height: cv.height / Z }), g = t.getContext('2d');
  names.forEach((n, i) => { const x = (i % per) * 17, y = Math.floor(i / per) * 36; g.fillStyle = '#3c4a7a'; g.fillRect(x, y, 17, 18); g.fillStyle = '#f2e0b8'; g.fillRect(x, y + 18, 17, 18); A.icon(g, n, x, y + 1); A.icon(g, n, x, y + 19); });
  { const n = names.length, x = (n % per) * 17, y = Math.floor(n / per) * 36; g.drawImage(A.chestSpr(false), x + 20, y); g.drawImage(A.chestSpr(true), x + 46, y); g.drawImage(A.chestSpr(false), x + 20, y + 18); g.drawImage(A.chestSpr(true), x + 46, y + 18); }   // kistan, stängd och öppen
  c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, t.width * Z, t.height * Z);
});
await (await pg.$('#ark')).screenshot({ path: ut });
console.log(fel.length ? fel.join('\n') : 'inga fel');
await br.close(); srv.close(); process.exit(0);
