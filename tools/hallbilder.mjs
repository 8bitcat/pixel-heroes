// Hallbilderna: träningsplatserna i fyra nivåer (js/hallar.js), ritade med spelets egen scen (M.trainscene).
// Nivån tvingas med window.__hallLv. Ger ett ark (rader = plats, kolumner = nivå), en bild per ruta, och för
// nivå 4 en bildremsa och bildrutor till en film per plats (hjälten lyckas: gnistor, guldregn, publiken hejar).
//   node tools/hallbilder.mjs [utmapp] [port] [skala] [ark|film] [plats]   → <utmapp>/hallar-4x4.png, hall-<plats>-<nivå>.png,
//                                                            remsa-<plats>.png, film/<plats>/f0001.png …
// Film: ffmpeg -framerate 15 -i film/<plats>/f%04d.png -c:v libx264 -crf 18 -pix_fmt yuv420p film-<plats>.mp4
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(ROOT, 'package.json'))('playwright');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'shots', 'hallar')), PORT = +(process.argv[3] || 8997), K = +(process.argv[4] || 3);
const bara = process.argv[5] || '';   // 'ark' = bara arket, 'film' = bara filmerna
const plats = process.argv[6] || '';  // bara den här platsen (t.ex. music)
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
const pg = await ctx.newPage();
const fel = [];
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=sv&notch=1`); await pg.waitForFunction(() => window.__sh?.ready);
const spara = (namn, url) => fs.writeFileSync(path.join(OUT, namn), Buffer.from(url.split(',')[1], 'base64'));

// en hjälte per plats som tränar, och en funktion som ritar scenen till en egen duk och klipper ut den
await pg.evaluate(async (plats) => {
  const { S, G, V, now } = window.__sh, T = await import('/js/traning.js'), D = await import('/js/data.js'), { M } = await import('/js/modals.js');
  S.seen.guide = 99; S.stats.quests = 3; G.queue.length = 0; G.close();
  for (const k of ['library', 'weaponyard', 'range', 'workshop', 'musichall']) S.up[k] = 2;
  const KL = { library: 'mage', yard: 'guardian', range: 'ranger', workshop: 'alchemist', music: 'bard' }, h = S.heroes[0];
  const duk = Object.assign(document.createElement('canvas'), { width: V.W, height: V.H }), c = duk.getContext('2d'); c.imageSmoothingEnabled = false;
  window.__hb = {
    platser: T.PLACE_ORDER.filter((p) => !plats || p === plats),
    // ställ upp: plats, nivå och hur det ska gå (lvl 0–3)
    stall(pl, lv, lvl) {
      const cls = KL[pl]; h.cls = cls; h.lvl = 12; h.hurt = 0; h.gear = { w: cls === 'alchemist' || cls === 'mage' || cls === 'bard' ? 'w0b' : cls === 'guardian' ? 'w0a' : 'w0c', a: '', t: '' };
      const t = now(); h.train = { id: D.CLASSES[cls].sk[0][0], t0: t - 5e6, t1: t + 5e6, pl };
      window.__hallLv = lv; G.modal = 'trainscene'; G.mdata = { id: h.id, force: { lvl, v: 0 } };
    },
    // stega scenen dt sekunder och ge utsnittet som en duk i skala k
    bild(dt, k) {
      G.t += dt; c.clearRect(0, 0, V.W, V.H); M.trainscene(c);
      const r = G.rects.trainscene, ut = Object.assign(document.createElement('canvas'), { width: r.w * k, height: r.h * k }), u = ut.getContext('2d');
      u.imageSmoothingEnabled = false; u.drawImage(duk, r.x, r.y, r.w, r.h, 0, 0, r.w * k, r.h * k); return ut;
    },
    fas: () => { const st = G.mdata.st; return st ? [st.ph, +st.t.toFixed(2)] : ['', 0]; },
    slut() { delete h.train; delete window.__hallLv; G.close(); },
  };
}, plats);

if (bara !== 'film') {
  // arket: varje ruta efter 2,4 s i scenen (hjälten läser, rummet rör sig)
  const ark = await pg.evaluate((k) => {
    const hb = window.__hb, W = 204 * k, H = 124 * k, g = 2 * k, ut = Object.assign(document.createElement('canvas'), { width: 4 * (W + g) + g, height: hb.platser.length * (H + g) + g }), u = ut.getContext('2d');
    u.fillStyle = '#1c1218'; u.fillRect(0, 0, ut.width, ut.height);
    const rutor = {};
    hb.platser.forEach((pl, i) => { for (let lv = 1; lv <= 4; lv++) { hb.stall(pl, lv, 2); let b; for (let n = 0; n < 72; n++) b = hb.bild(1 / 30, k); u.drawImage(b, g + (lv - 1) * (W + g), g + i * (H + g)); rutor[`hall-${pl}-${lv}.png`] = b.toDataURL('image/png'); } });
    hb.slut();
    return { ark: ut.toDataURL('image/png'), rutor };
  }, K);
  spara('hallar-4x4.png', ark.ark);
  for (const [n, u] of Object.entries(ark.rutor)) spara(n, u);
  console.log('ark: ' + path.join(OUT, 'hallar-4x4.png'));
}

if (bara !== 'ark') {
  // nivå 4, hjälten lyckas fullt ut (lvl 3): en remsa med sex bilder och bildrutor till en film (15 bilder/s)
  const platser = await pg.evaluate(() => window.__hb.platser);
  for (const pl of platser) {
    const r = await pg.evaluate(([pl, k]) => {
      const hb = window.__hb; hb.stall(pl, 4, 3);
      const rutor = [], faser = [];
      for (let n = 0; n < 420; n++) { const b = hb.bild(1 / 30, k); if (n % 2 === 0) { rutor.push(b.toDataURL('image/png')); faser.push(hb.fas()); } if (n > 120 && hb.fas()[0] === 'back') break; }
      hb.slut();
      return { rutor, faser };
    }, [pl, 2]);
    const dir = path.join(OUT, 'film', pl); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    r.rutor.forEach((u, i) => fs.writeFileSync(path.join(dir, `f${String(i + 1).padStart(4, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')));
    // remsan: rummet i vila, försöket, och fyra bilder ur glädjen
    const hitta = (ph, t) => { let b = -1; r.faser.forEach(([p, tt], i) => { if (p === ph && (b < 0 || Math.abs(tt - t) < Math.abs(r.faser[b][1] - t))) b = i; }); return b < 0 ? 0 : b; };
    const val = [hitta('study', 1.2), hitta('try', 0.6), hitta('react', 0.1), hitta('react', 0.35), hitta('react', 0.7), hitta('react', 1.2)];
    const remsa = await pg.evaluate(async (urls) => {
      const ims = await Promise.all(urls.map((u) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = u; })));
      const w = ims[0].width, h = ims[0].height, g = 4, ut = Object.assign(document.createElement('canvas'), { width: 3 * (w + g) + g, height: 2 * (h + g) + g }), u = ut.getContext('2d');
      u.fillStyle = '#1c1218'; u.fillRect(0, 0, ut.width, ut.height); ims.forEach((im, i) => u.drawImage(im, g + (i % 3) * (w + g), g + Math.floor(i / 3) * (h + g)));
      return ut.toDataURL('image/png');
    }, val.map((i) => r.rutor[i]));
    spara(`remsa-${pl}.png`, remsa);
    console.log(`film: ${pl} ${r.rutor.length} bilder, remsa-${pl}.png (${val.map((i) => r.faser[i].join(' ')).join(' | ')})`);
  }
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
process.exit(fel.length ? 1 : 0);
