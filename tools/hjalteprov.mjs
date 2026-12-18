import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const sida = process.argv[2] || 'hjalteprov', ut = process.argv[3] || 'shots/hjalteprov.png';
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: +(process.env.VW || 1800), height: +(process.env.VH || 2700) } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto(`http://127.0.0.1:${PORT}/tools/${sida}.html${process.env.Q || ""}`); await pg.waitForFunction(() => window.klar, null, { timeout: 8000 }).catch(() => {});
await pg.locator('canvas').first().screenshot({ path: ut }); console.log(errs.join('\n') || 'ok'); await br.close(); srv.close();
