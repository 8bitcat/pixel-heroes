// Ritar de två extra appikonerna för ikontestet (PPO, rapporten p210) ur tools/ikon-ppo.html: 1024×1024, RGB utan alfa,
// i samma mått och skala som huvudikonen (tools/ikon.mjs). Skriver assets/ui/appicon-<namn>.png och de alternativa
// ikonuppsättningarna i app/ios/App/App/Assets.xcassets (AppIcon-Rulle, AppIcon-Hjalte), som bygget tar med
// (ios-linux/paketera.sh: accord --include-all-app-icons). node tools/ikon-ppo.mjs [port]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
import { execFileSync } from 'child_process';
const PORT = +(process.argv[2] || 9104); const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }); const pg = await b.newPage();
const fel = []; pg.on('pageerror', (e) => fel.push(e.message));
await pg.goto(`http://127.0.0.1:${PORT}/tools/ikon-ppo.html`); await pg.waitForFunction(() => window.__ut || window.klar === false, null, { timeout: 20000 }).catch(() => {});
if (fel.length) { console.log('SIDFEL', fel.join('\n')); process.exit(1); }
const SET = { rulle: 'AppIcon-Rulle', hjalte: 'AppIcon-Hjalte' };
for (const [n, set] of Object.entries(SET)) {
  const d = await pg.evaluate((f) => window.__ut[f](), n);
  const fil = `assets/ui/appicon-${n}.png`;
  fs.writeFileSync(fil, Buffer.from(d.split(',')[1], 'base64'));
  execFileSync('python', ['-c', `from PIL import Image\nImage.open('${fil}').convert('RGB').save('${fil}')`]);
  const dir = `app/ios/App/App/Assets.xcassets/${set}.appiconset`;
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(fil, `${dir}/${set}-1024.png`);
  fs.writeFileSync(`${dir}/Contents.json`, JSON.stringify({ images: [{ filename: `${set}-1024.png`, idiom: 'universal', platform: 'ios', size: '1024x1024' }], info: { author: 'xcode', version: 1 } }, null, 2) + '\n');
  console.log(`✓ ${fil} → ${dir}`);
}
await b.close(); srv.close();
