// Prov för rullarnas färdigheter (rapporten s102–s104, s111): varje ny färdighet spelas i en riktig strid i webbläsaren
// (en gång rakt av och en gång mot fiender som redan har statusar, så att kombinationerna går) och i träningen på alla
// fyra nivåer, utan sidfel. Färdigheterna låses bara upp i provets egna stridsenheter, inte i spelet.
//   node tools/rullprov.mjs [utmapp] [port]
// Med en utmapp filmas också varje Legendary och en färdighet per sällsynthet: film-<id>.mp4 (30 bilder/s, spelets egen
// tid stegas, så filmen går i rätt fart) och remsa-<id>.png (åtta bilder ur numret).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { startServer } from './serve.mjs';

const OUT = process.argv[2] ? path.resolve(process.argv[2]) : '', PORT = +(process.argv[3] || 8998);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const fel = [];
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('konsol: ' + m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });

// ---------- ställ upp: en egen duk, och en strid med lösa hjältar som kan de nya färdigheterna ----------
await pg.evaluate(async () => {
  const { S, G, V } = window.__sh, BT = await import('/js/battle.js'), D = await import('/js/data.js'), ST = await import('/js/strid.js');
  S.seen.guide = 99; G.queue.length = 0; G.close(); window.__tl = {};
  const duk = Object.assign(document.createElement('canvas'), { width: V.W, height: V.H }), c = duk.getContext('2d'); c.imageSmoothingEnabled = false;
  const WPN = { guardian: 'blade', mage: 'staff', cleric: 'staff', rogue: 'blade', ranger: 'bow', berserker: 'blade', bard: 'staff', alchemist: 'staff', harpooner: 'bow', shadow: 'blade', tinker: 'bow' };
  const gear = (cls) => ({ w: D.ITEMS.find((i) => i.s === 'w' && i.f === WPN[cls] && i.t === 2)?.id || '', a: '', t: '' });
  const P = window.__rp = {
    ids: Object.keys(D.NEW_SKILLS), info: (id) => ({ cls: D.SKILLS[id].cls, rar: D.SKILLS[id].rar, t: D.SKILLS[id].t, n: D.SKILLS[id].n[1] }),
    // en ny strid: klassen som ska visa sin färdighet först, och två vänner
    strid(cls, seed = 7) {
      const med = ['cleric', 'guardian', 'ranger'].filter((k) => k !== cls).slice(0, 2);
      const hs = [cls, ...med].map((k, i) => ({ ...S.heroes[i % S.heroes.length], id: 900 + i, name: k, cls: k, lvl: 16, gear: gear(k), hurt: 0, train: undefined }));
      S.battle = P.B = BT.newBattle({ ...S.board.notes[0], id: 'rullprov' + seed, r: 2, d: 3 }, hs, null, 0, seed);
      P.me = P.B.units.find((u) => u.side === 'h' && u.cls === cls);
      P.steg(70);   // vågens skylt hinner försvinna
    },
    sett: new Set(),
    steg(n) { for (let i = 0; i < n; i++) { G.t += 1 / 30; c.clearRect(0, 0, V.W, V.H); ST.drawBattle(c, 1 / 30); for (const e of P.B.ev) P.sett.add(e.e + (e.tag ? ':' + e.tag : '')); } },
    // vänta tills scenen står still (monstren gör sina drag under tiden)
    vila(max = 400) { for (let i = 0; i < max; i++) { P.steg(1); const cur = P.B.units.find((u) => u.id === P.B.cur); if (window.__tl.idle && (P.B.over || cur?.side === 'h')) return true; } return false; },
    // gör i ordning: alla lever, fienderna tål allt, och det är provhjältens tur med full kraft
    redo(id, status) {
      const B = P.B, me = P.me;
      if (B.over || !B.units.some((u) => u.side === 'm' && !u.ko)) return false;
      for (const u of B.units) { if (u.ko) continue; if (u.side === 'm') { u.mhp = Math.max(u.mhp, 9000); u.hp = u.mhp; if (status) Object.assign(u.b, { poison: 3, slow: 3, weak: 3 }); } else { u.hp = u.mhp; } }
      if (me.ko) return false;
      if (status) me.b.brave = 3;
      me.sk = [id]; me.mp = me.mmp = 99; me.used = {}; B.cur = me.id;
      return true;
    },
    kor(id) {
      const B = P.B, me = P.me, t = D.SKILLS[id].t, foe = B.units.find((u) => u.side === 'm' && !u.ko), van = B.units.find((u) => u.side === 'h' && !u.ko && u !== me);
      window.__tl.cmd({ k: 'skill', id, tgt: t === 'foe' ? foe?.id : t === 'ally' ? van?.id : undefined });
      const a = B.ev.find((e) => e.e === 'act');
      return a && a.id === id ? B.ev.map((e) => e.e + (e.tag ? ':' + e.tag : '')).join(' ') : '';
    },
    // scenens utsnitt som en bild i skala k
    bild(k) {
      const s = window.__tl.scene, x = V.cx, w = V.cw, y = s.top, h = s.bot - s.top, ut = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }), u = ut.getContext('2d');
      u.imageSmoothingEnabled = false; u.drawImage(duk, x, y, w, h, 0, 0, w * k, h * k); return ut;
    },
    slut() { S.battle = null; },
  };
});

// ---------- 1. striden: varje ny färdighet två gånger ----------
const ids = await pg.evaluate(() => window.__rp.ids.map((id) => ({ id, ...window.__rp.info(id) })));
let spelade = 0; const handelser = {};
for (const pass of [0, 1]) {
  let cls = '';
  for (const s of ids) {
    const r = await pg.evaluate(([s, cls, pass]) => {
      const P = window.__rp;
      if (s.cls !== cls || !P.vila() || !P.redo(s.id, pass)) { P.strid(s.cls, 7 + pass * 3 + s.id.length); if (!P.vila() || !P.redo(s.id, pass)) return { fel: 'kunde inte ställa upp' }; }
      const ev = P.kor(s.id); if (!ev) return { fel: 'färdigheten gick inte att använda' };
      P.steg(200);   // 6,7 s: hela numret, monstrens drag och spåret som ligger kvar
      // följderna: skuggkopian upprepar nästa hugg, och ängeln räddar den som får ett dödligt slag
      if (s.id === 'shadowclone' && P.vila() && !P.me.ko) { P.me.b.clone = 3; P.B.cur = P.me.id; window.__tl.cmd({ k: 'attack', tgt: P.B.units.find((u) => u.side === 'm' && !u.ko)?.id }); P.steg(90); }
      const monster = (n) => { for (let i = 0; i < n; i++) { const m = P.B.units.find((u) => u.side === 'm' && !u.ko); if (!m || P.B.over) return; delete m.b.stun; delete m.b.sleep; P.B.cur = m.id; P.steg(90); } };
      if (s.id === 'angel') { for (const u of P.B.units) if (u.side === 'h' && !u.ko) { u.hp = 1; u.b.angel = 3; } monster(3); }
      if (s.id === 'fortress') { for (const u of P.B.units) if (u.side === 'h' && !u.ko && u !== P.me) u.hp = 40; monster(4); }
      return { ev };
    }, [s, cls, pass]);
    cls = s.cls;
    if (r.fel) fel.push(`strid ${s.id} (${pass ? 'med statusar' : 'rakt av'}): ${r.fel}`); else { spelade++; handelser[s.id] = r.ev; }
  }
}
console.log(`strid: ${spelade} av ${ids.length * 2} nummer spelade`);
const sett = await pg.evaluate(() => [...window.__rp.sett]);
const sakn = ['saved', 'extra', 'turret', 'dmg:clone', 'dmg:cover', 'dmg:turret', 'dmg:bounce', 'dmg:then', 'dmg:echo'].filter((k) => !sett.includes(k));
console.log('mekanik som inte syntes i provet: ' + (sakn.join(', ') || 'ingen'));
if (sakn.length) fel.push('mekanik som aldrig spelades: ' + sakn.join(', '));
await pg.evaluate(() => window.__rp.slut());

// ---------- 2. träningen: varje ny färdighet på alla nivåer (0 = de tre sätten att misslyckas) ----------
const trn = await pg.evaluate(async () => {
  const { S, G, now } = window.__sh, D = await import('/js/data.js'), { M } = await import('/js/modals.js');
  const c = document.createElement('canvas').getContext('2d'), fel = []; let n = 0;
  const h = S.heroes[0], spar = { cls: h.cls, gear: h.gear, lvl: h.lvl, train: h.train };
  const W = { guardian: 'w0a', rogue: 'w0a', berserker: 'w0a', shadow: 'w0a', mage: 'w0b', cleric: 'w0b', bard: 'w0b', alchemist: 'w0b', ranger: 'w0c', harpooner: 'w0c', tinker: 'w0c' };
  G.queue.length = 0; G.close();
  for (const [id, s] of Object.entries(D.NEW_SKILLS)) for (let lvl = 0; lvl < 4; lvl++) for (let v = 0; v < (lvl ? 1 : 3); v++) {
    h.cls = s.cls; h.lvl = 16; h.gear = { w: W[s.cls], a: '', t: '' };
    const t = now(); h.train = { id, t0: t - 5e6, t1: t + 5e6 };
    G.modal = 'trainscene'; G.mdata = { id: h.id, force: { lvl, v } };
    try { for (let i = 0; i < 110; i++) { G.t += 0.1; M.trainscene(c); } n++; } catch (e) { fel.push('träning ' + id + ' nivå ' + lvl + '.' + v + ': ' + e.message); }
  }
  Object.assign(h, spar); if (!spar.train) delete h.train; G.close();
  return { fel, n };
});
fel.push(...trn.fel);
console.log(`träning: ${trn.n} försök spelade`);

// ---------- 3. filmerna ----------
if (OUT) {
  const lista = [['ember', 'mage'], ['firewall', 'mage'], ['ricochet', 'ranger'], ...ids.filter((s) => s.rar === 'legendary').map((s) => [s.id, s.cls])];
  for (const [id, cls] of lista) {
    const r = await pg.evaluate(([id, cls]) => {
      const P = window.__rp; P.strid(cls, 11); if (!P.vila() || !P.redo(id, id !== 'ember' && id !== 'firewall')) return null;
      for (const u of P.B.units) if (u.side === 'm' && !u.ko) u.hp = u.mhp = 9000;
      P.steg(8); const rutor = [P.bild(1).toDataURL('image/png')];
      if (!P.kor(id)) return null;
      let still = 0;
      for (let n = 0; n < 150; n++) { P.steg(1); rutor.push(P.bild(1).toDataURL('image/png')); still = window.__tl.idle ? still + 1 : 0; if (n > 30 && still > 12) break; }
      return rutor;
    }, [id, cls]);
    if (!r) { fel.push('film ' + id + ': kunde inte ställa upp'); continue; }
    const dir = path.join(OUT, 'rutor', id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    r.forEach((u, i) => fs.writeFileSync(path.join(dir, `f${String(i + 1).padStart(4, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')));
    try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%04d.png'), '-vf', 'scale=iw*2:ih*2:flags=neighbor,pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, `film-${id}.mp4`)]); } catch (e) { fel.push('ffmpeg ' + id + ': ' + String(e.message).slice(0, 200)); }
    const n = r.length - 12, val = Array.from({ length: 8 }, (_, i) => Math.min(r.length - 1, Math.round(2 + i * (n - 3) / 7)));
    const remsa = await pg.evaluate(async (urls) => {
      const ims = await Promise.all(urls.map((u) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = u; })));
      const w = ims[0].width, h = ims[0].height, g = 3, ut = Object.assign(document.createElement('canvas'), { width: 4 * (w + g) + g, height: 2 * (h + g) + g }), u = ut.getContext('2d');
      u.fillStyle = '#1c1218'; u.fillRect(0, 0, ut.width, ut.height); ims.forEach((im, i) => u.drawImage(im, g + (i % 4) * (w + g), g + Math.floor(i / 4) * (h + g)));
      return ut.toDataURL('image/png');
    }, val.map((i) => r[i]));
    fs.writeFileSync(path.join(OUT, `remsa-${id}.png`), Buffer.from(remsa.split(',')[1], 'base64'));
    console.log(`film: ${id} ${r.length} bilder (${(r.length / 30).toFixed(1)} s)`);
  }
  await pg.evaluate(() => window.__rp.slut());
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : `inga fel: ${spelade} nummer i strid och ${trn.n} träningsförsök`);
process.exit(fel.length ? 1 : 0);
