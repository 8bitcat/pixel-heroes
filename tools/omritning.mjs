// Före- och efterbilder för omritningen (OMRITNING.md): alla skärmar, rutor, strider, träningssalar och ark i 390×844.
//   node tools/omritning.mjs fore|efter [regexp på scennamnet]     → tools/out/omritning/<scen>-<fas>.png
// Sidorna körs parallellt i en webbläsare. Slumpen har fast frö, så att före och efter visar samma sak.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const FAS = process.argv[2] || 'efter', BARA = new RegExp(process.argv[3] || '.'), OUT = 'tools/out/omritning', N = 7;
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(9300 + Math.floor(Math.random() * 500)), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const J = [];   // [namn, fn i sidan, argument, väntan]
const add = (n, f, a, ms = 500) => { if (BARA.test(n)) J.push([n, f, a, ms]); };
const skarm = (n, s, page) => add(n, ([s, p]) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.go(s); if (p) { G.mapPage = p; G.onMapPage?.(p); } }, [s, page]);
const ruta = (n, m, d = {}, ms = 700) => add(n, ([m, d]) => { const { G, S } = window.__sh; G.queue.length = 0; G.close(); G.go('guild'); if (d.hj != null) d = { ...d, id: S.heroes[d.hj].id }; G.show(m, d); }, [m, d], ms);
skarm('01-gillet', 'guild'); skarm('02-hjaltar', 'heroes'); skarm('03-karta', 'map', 'home'); skarm('04-karta-himlaruinerna', 'map', 'frost'); skarm('05-karta-glodgruvorna', 'map', 'glod'); skarm('06-butik', 'shop'); skarm('07-vanner', 'friends');
for (const [k, x] of [['a', 0], ['b', 170], ['c', 340], ['d', 510], ['e', 680], ['f', 850], ['g', 1020]]) add('08-salen-' + k, async (x) => { const { G, V } = window.__sh; G.queue.length = 0; G.close(); G.go('guild'); const m = await import('/js/sal.js'); (window.__salTill || m.salTill || (() => {}))(x); }, x);
ruta('10-hjalte', 'hero', { hj: 0 }); ruta('11-utrustning-vapen', 'items', { hj: 0, s: 'w' }); ruta('12-utrustning-rustning', 'items', { hj: 0, s: 'a' }); ruta('13-utrustning-smycke', 'items', { hj: 0, s: 't' });
for (const m of ['recruit', 'upgrades', 'log', 'more', 'lang', 'guide', 'daily', 'curios', 'decor', 'ach', 'offer', 'notis', 'lend', 'gift', 'album', 'forge', 'bestiary', 'exped', 'gata', 'bands', 'torn', 'veckoboss', 'trainhall', 'horses', 'flerspel', 'fest']) ruta('20-' + m, m);
ruta('21-omrade', 'region', { r: 1 }); ruta('22-vagval', 'path', { hj: 0 }); ruta('23-berattelse', 'story', { hj: 0 }); ruta('24-traning', 'train', { hj: 0 }); ruta('25-fardigheter', 'loadout', { hj: 0 });
add('26-lappen', () => { const s = window.__sh; s.G.queue.length = 0; s.G.close(); s.G.go('guild'); s.G.show('quest', { q: s.S.board.notes[0], ids: s.S.heroes.slice(0, 3).map((h) => h.id), guest: null }); });
for (const pl of ['library', 'yard', 'range', 'workshop', 'music']) { ruta('27-plats-' + pl, 'place', { pl }); }
const strid = (n, r, waves, mode, ms = 1800) => add(n, ([r, waves, mode]) => { const s = window.__sh, { S, G } = s; G.queue.length = 0; G.close(); S.battle = null; S.parties = []; S.heroes.forEach((h) => { h.hurt = 0; h.train = null; }); s.ST.startBattle({ id: 'o' + r, qi: 0, r, d: 3, kind: 'slime', min: 60, client: 'farmer', gold: 100, xp: 50, rep: 9, waves, ...mode }, S.heroes.slice(0, 3).map((h) => h.id), null); G.go('battle'); }, [r, waves, mode], ms);
strid('30-strid-angsmarken', 0, [['jelly', 'boar', 'goblin']]); strid('31-strid-dystermyren', 1, [['toad', 'wisp', 'sporecap']]); strid('32-strid-vrakkusten', 2, [['crab', 'sailor', 'gull']]);
strid('33-strid-sotodemarken', 3, [['imp', 'magma', 'scorpion']]); strid('34-strid-himlaruinerna', 4, [['sentinel', 'griffin', 'sprite']]); strid('35-strid-glodgruvorna', 5, [['sparkbat', 'kobold', 'crawler']]);
// arken: allt som ritas som egna bilder, tre gånger förstorat
const ark = (n, src) => add(n, async (src) => {
  document.getElementById('ark')?.remove();
  const A = await import('/js/art.js'), D = await import('/js/data.js'), MO = await import('/js/monster.js'), SJ = await import('/js/stridshjalte.js'), SAL = await import('/js/sal.js'), T = await import('/js/traningsvy.js');
  const L = await new Function('A', 'D', 'MO', 'SJ', 'SAL', 'T', 'return (' + src + ')')(A, D, MO, SJ, SAL, T);
  const W = 260, pos = []; let x = 3, y = 3, rh = 0; for (const im of L) { if (x + im.width + 3 > W) { x = 3; y += rh + 4; rh = 0; } pos.push([im, x, y]); x += im.width + 4; rh = Math.max(rh, im.height); }
  const H = y + rh + 3, cv = Object.assign(document.createElement('canvas'), { width: W, height: H, id: 'ark' }), c = cv.getContext('2d'); c.fillStyle = '#3c4a7a'; c.fillRect(0, 0, W, H); for (const [im, x, y] of pos) c.drawImage(im, x, y);
  cv.style.cssText = `position:absolute;left:0;top:0;z-index:99;width:${W * 3}px;height:${H * 3}px;image-rendering:pixelated`; document.body.appendChild(cv);
}, src, 200);
const ram = `const box=(w,h,f)=>{const k=Object.assign(document.createElement('canvas'),{width:w,height:h});f(k.getContext('2d'));return k;};`;
ark('40-ark-ikoner', `(()=>{${ram}return A.iconNames().map(n=>box(18,18,c=>A.icon(c,n,1,1)));})()`);
ark('41-ark-foremal', `(()=>{${ram}return [...new Set(A.itemNames(D.ITEMS))].map(n=>box(18,18,c=>A.icon(c,n,1,1)));})()`);
ark('42-ark-kuriosa', `D.CURIOS.map(k=>A.curioSpr(k.id)).concat(D.CURIOS.map(k=>A.curioSpr(k.id,true)))`);
ark('43-ark-husdjur', `D.PETS.flatMap(k=>[A.petSpr(k.id,0),A.petSpr(k.id,1)])`);
ark('44-ark-fanor', `D.BANNERS.map(k=>A.bannerSpr(k.id)).filter(Boolean).concat(D.BANNERS.map(k=>A.bannerIcon(k.id)))`);
ark('45-ark-trofeer', `['beast','ghost','sneak','hunt','sea','fire','escort','fetch','slime','goblin','bug','golem','plant','crab','bird','machine','star'].map(k=>SAL.trophySpr(k)).concat([A.chestSpr(false),A.chestSpr(true),A.noteSpr(3,false),A.noteSpr(4,true)],['common','uncommon','rare','veryrare','legendary'].map(r=>{try{return T.scrollSpr(r)}catch{return null}}).filter(Boolean))`);
ark('46-ark-fardigheter', `Object.keys(D.SKILLS).map(k=>T.skillIcon(k))`);
ark('47-ark-hjaltar', `Object.keys(D.CLASSES).flatMap((k,i)=>[0,1,2].map(s=>A.hero({cls:k,skin:(i+s)%5,hair:(i+s)%6,gear:{w:'',a:'',t:''}},s)))`);
ark('48-ark-kartfigurer', `Object.keys(D.CLASSES).flatMap(k=>[A.mini(k,0),A.mini(k,1),A.walker(k,0),A.walker(k,1)])`);
ark('49-ark-monster-1', `Object.keys(MO.MON).slice(0,16).map(k=>MO.monSpr(k,0))`);
ark('49-ark-monster-2', `Object.keys(MO.MON).slice(16).map(k=>MO.monSpr(k,0))`);
let i = 0; const t0 = Date.now();
async function arbeta() {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, bypassCSP: true });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Brave Otter","rang":3,"streak":4,"inne":true,"idag":null,"lanad":{"namn":"Tamsin","klass":"ranger","niva":6}},{"kod":"555111","namn":"Quiet Heron","rang":1,"streak":0,"inne":false,"idag":null,"lanad":null}]}' }));
  await ctx.addInitScript(() => { let s = 12345; window.__fro = () => { s = 12345; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  const pg = await ctx.newPage(); let namn = 'start';
  pg.on('pageerror', (e) => fel.push(`${namn}: ${e.message} ${(e.stack || '').split('\n')[1]?.trim()}`));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`); await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 60000 });
  await pg.evaluate(() => {
    const { S, ST, refreshBoard } = window.__sh; S.seen.guide = 99; S.seen.shop11 = S.seen.towerNews = S.seen.weeklyNews = S.seen.frost = 1; S.stats.quests = 40; S.rep = 820; S.gold = 2450; S.potions = 4;
    for (const [k, l] of [['berserker', 20], ['ranger', 14], ['bard', 9]]) if (S.heroes.length < 6) ST.addHero(k, l); S.heroes.forEach((h, i) => { h.lvl = 24 - i * 3; });
    for (const k of Object.keys(S.up)) S.up[k] = Math.max(1, S.up[k]); for (const k of ['library', 'weaponyard', 'range', 'workshop', 'musichall']) S.up[k] = 2; S.board.day = ''; refreshBoard();
  });
  while (i < J.length) {
    const [n, fn, arg, ms] = J[i++]; namn = n;
    try {
      await pg.evaluate(() => { document.getElementById('ark')?.remove(); window.__fro?.(); const { S } = window.__sh; if (S.battle) S.battle = null; });
      await pg.evaluate(fn, arg); await pg.waitForTimeout(ms);
      const el = await pg.$('#ark'); await (el || pg).screenshot({ path: `${OUT}/${namn}-${FAS}.png` });
    } catch (e) { fel.push(`${namn}: ${String(e.message).split('\n')[0]}`); }
  }
}
await Promise.all(Array.from({ length: N }, arbeta));
console.log(`${J.length} scener på ${Math.round((Date.now() - t0) / 1000)} s`); console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
