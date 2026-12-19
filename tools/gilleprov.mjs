// Prov för gillet, guiden och valet av färdighet (apprapporten 19 dec, grupp C):
// spelar guiden som en ny spelare (bara det guiden pekar på) och provar sedan tornets ruta, «Utmaningar», «Nytt i dag»,
// rullraden i valet, albumets flikar, handlarens rad och vilotiden. Bilder i shots/gille-<språk>-*.png (390×844).
// node tools/gilleprov.mjs [sv,de,fi] [port]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const langs = (process.argv[2] || 'sv,de,fi').split(',');
const PORT = +process.argv[3] || 9146;
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
for (const lang of langs) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  pg.on('pageerror', (e) => errs.push('sidfel: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const wait = (ms = 300) => pg.waitForTimeout(ms);
  let n = 0;
  const shot = async (nm) => { await wait(500); await pg.screenshot({ path: `shots/gille-${lang}-${String(++n).padStart(2, '0')}-${nm}.png` }); };
  const koll = (ok, vad) => { console.log(`${ok ? '✓' : '✗'} [${lang}] ${vad}`); if (!ok) fel.push(`[${lang}] ${vad}`); };
  const tapR = async (r) => { const p = await ev(([x, y]) => { const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + x * b.width / v.W, b.top + y * b.height / v.H]; }, [r.x + r.w / 2, r.y + r.h / 2]); await pg.mouse.click(p[0], p[1]); };
  const tap = async (nm) => { const r = await ev((k) => window.__sh.G.rects[k], nm); if (!r) { koll(false, 'ingen knapp: ' + nm); return false; } await tapR(r); await wait(500); return true; };

  // 1. guiden, som guideprov.mjs: tryck bara på det guiden pekar på
  const W = { 0: ['note0'], 1: ['send'], 2: ['cmd0', 'tgt0'], 3: ['cmd1', 'skill0', 'tgt0'], 4: ['cont', 'chest', 'cmd0', 'tgt0'], 5: ['result_ok'], 6: ['recruit'], 7: ['hire0'], 8: ['tab_heroes'], 9: ['tab_map'], 10: ['guide_at'], 11: ['guide_at'], 12: ['guide_at'], 13: ['guide_at'] };
  let rullSteg = false, varvaStangd = null, klasser = '';
  for (let k = 0; k < 400; k++) {
    const g = await ev(() => window.__sh.S.seen.guide | 0);
    if (g >= 99) break;
    const gear = g === 9 && await ev(() => { const { S } = window.__sh, h = S.heroes.find((x) => x.id === S.seen.gearHero); return h && !h.gear.w && S.inv.includes(S.seen.gearItem) ? h.id : 0; });
    const r = await ev((names) => { const R = window.__sh.G.rects; for (const nm of names) if (R[nm]) return { nm, ...R[nm] }; return null; }, gear ? ['equip_sel', 'gear_w', 'hero_' + gear] : W[g] || []);
    if (!r) { await wait(250); continue; }
    if (g === 7 && !klasser) klasser = await ev(() => (window.__sh.G.mdata?.list || window.__sh.S.recruits || []).map?.((x) => x.cls).join(',') || '');
    if (g === 13 && !rullSteg) { const sr = await ev(() => window.__sh.G.rects.trainscrolls); if (sr && Math.abs(sr.y - r.y) < 2) { rullSteg = true; await shot('guide-rullraden'); } }
    if (g === 7) await shot('guide-varva');
    await wait(250); await tapR(r); await wait(500);
    if (g === 7 && varvaStangd === null) varvaStangd = await ev(() => window.__sh.G.modal !== 'recruit');
  }
  koll(await ev(() => window.__sh.S.seen.guide) >= 99, 'guiden blir klar');
  koll(await ev(() => window.__sh.S.heroes.some((h) => h.train)), 'en hjälte tränar efter guiden');
  koll(varvaStangd === true, 'Värva stängs efter köpet i guiden (u205)');
  koll(rullSteg || await ev(() => !!window.__sh.S.seen.rullGuide), 'guiden pekar på raden med rullarna (m202)');
  await shot('guide-klar');

  // 2. tornet öppnas efter tre uppdrag: rutan, sedan pilen på kartan (u201)
  await ev(() => { const { S, G } = window.__sh; S.stats.quests = 3; S.stats.fled = 0; S.heroes.forEach((h) => { delete h.train; h.hurt = 0; }); S.parties = []; G.queue.length = 0; G.close(); G.go('guild'); });
  await wait(1200);
  koll(await ev(() => window.__sh.G.modal === 'modenews'), 'rutan «Det ändlösa tornet har öppnat!» visas');
  await shot('tornet-ruta');
  await tap('modenews_go');
  koll(await ev(() => window.__sh.G.screen === 'map'), 'knappen går till kartan');
  await shot('tornet-pil');
  koll(await ev(async () => { const { S } = window.__sh, T = await import('/js/torn.js'), q = S.stats.quests; S.stats.fled = 1; const stang = !T.towerOpen(); S.stats.fled = 0; const oppen = T.towerOpen(); S.stats.quests = q; return stang && oppen; }), 'en flykt räknas inte som klarat uppdrag för tornet');

  // 3. «Utmaningar» och «Nytt i dag» i gillet (m212)
  await ev(() => { const { S, G } = window.__sh; S.seen.weeklyNews = 1; S.seen.modeTip = 'done'; delete S.seen.newsDay; G.close(); G.go('guild'); });
  await wait(800);
  koll(await ev(() => !!window.__sh.G.rects.chal_tower), 'raden «Utmaningar» har tornet');
  koll(await ev(() => !!window.__sh.G.rects.news_tower), '«Nytt i dag» visar tornets kistor');
  await shot('nytt-i-dag');
  await tap('news_tower');
  koll(await ev(() => window.__sh.G.modal === 'torn'), 'raden i «Nytt i dag» öppnar tornet');
  await shot('tornet');
  await ev(() => { window.__sh.G.close(); }); await wait(400);
  koll(await ev(() => !window.__sh.G.rects.news_tower || window.__sh.S.seen.newsDay), '«Nytt i dag» är undanlagt för i dag');

  // 4. valet av färdighet: rullraden och handlarens pris (u203), sedan albumet (u204) och handlaren (m211)
  await ev(() => { const { S, G } = window.__sh; S.up.library = 1; S.gold = 5000; const h = S.heroes.find((x) => !x.train); G.show('train', { id: h.id }); });
  await wait(700);
  koll(await ev(() => !!window.__sh.G.rects.trainscrolls || Object.keys(window.__sh.G.rects).some((k) => k.startsWith('trainbuy_'))), 'valet har raden med rullarna eller handlarens pris');
  await shot('valet');
  await tap('trainscrolls'); await shot('valet-oppen');
  await ev(() => { const { G } = window.__sh; G.close(); G.show('album'); }); await wait(600);
  koll(await ev(() => ['all', 'miss', 'extra'].every((k) => !!window.__sh.G.rects['albumtab_' + k])), 'albumet har flikarna Alla, Saknas och Extra');
  const cell = await ev(() => Object.entries(window.__sh.G.rects).find(([k]) => k.startsWith('album_'))?.[1]);
  koll(cell && cell.w >= 29, `albumets rutor är 44 pt (${cell && cell.w} bildpunkter)`);
  await shot('album');
  await tap('albumtab_miss'); await shot('album-saknas');
  await ev(() => { const { G } = window.__sh; G.close(); G.shopTab = 'marknad'; G.go('shop'); }); await wait(700);
  await shot('handlaren');

  // 5. vilotiden efter en förlust (m206) och «Klar nu» med priset (m216)
  await ev(() => { const { S, G, now } = window.__sh, t = now(), [a, b] = S.heroes; S.parties = [{ id: 71, q: S.board.notes[0], heroes: [a.id], t0: t - 1000, t1: t + 74000 }, { id: 72, q: S.board.notes[1], heroes: [b.id], t0: t - 1000, t1: t + 600000 }]; a.hurt = t + 1077000; G.go('guild'); });
  await wait(700);
  koll(await ev(() => !!window.__sh.G.rects.party_now), '«Klar nu» syns när det är mer än 2 minuter kvar');
  await shot('vilotid');
  await ev(() => { const { S } = window.__sh; S.parties = S.parties.filter((p) => p.id === 71); }); await wait(500);
  koll(await ev(() => !window.__sh.G.rects.party_now), '«Klar nu» syns inte med mindre än 2 minuter kvar');

  koll(!errs.length, 'inga sidfel' + (errs.length ? ': ' + errs.join(' / ') : ''));
  await pg.close();
}
console.log(fel.length ? `FEL (${fel.length}):\n  ` + fel.join('\n  ') : 'inga fel');
await br.close(); srv.close(); process.exit(0);
