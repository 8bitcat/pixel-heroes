// Ritar Lyktfestens bilder till In-App Event (rapporten p207) ur tools/ikon-event.html och sparar dem som RGB utan alfa:
//   app/store/event/lyktfesten-kort.png  1920×1080 (eventkortet)
//   app/store/event/lyktfesten-sida.png  1080×1920 (eventsidan)
// node tools/ikon-event.mjs [port]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
import { execFileSync } from 'child_process';
const PORT = +(process.argv[2] || 9105); const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }); const pg = await b.newPage();
const fel = []; pg.on('pageerror', (e) => fel.push(e.message));
await pg.goto(`http://127.0.0.1:${PORT}/tools/ikon-event.html`); await pg.waitForFunction(() => window.__ut, null, { timeout: 20000 }).catch(() => {});
if (fel.length) { console.log('SIDFEL', fel.join('\n')); process.exit(1); }
fs.mkdirSync('app/store/event', { recursive: true });
for (const n of ['kort', 'sida']) {
  const d = await pg.evaluate((f) => window.__ut[f](), n);
  const fil = `app/store/event/lyktfesten-${n}.png`;
  fs.writeFileSync(fil, Buffer.from(d.split(',')[1], 'base64'));
  execFileSync('python', ['-c', `from PIL import Image\nim=Image.open('${fil}').convert('RGB'); im.save('${fil}'); print(im.size)`], { stdio: 'inherit' });
  console.log(`✓ ${fil}`);
}
await b.close(); srv.close();
