// Träningsprovet: platserna ska byggas innan någon kan träna där (Bygg-rutan, träningsplatserna och hjälterutan säger
// det). Sedan skickas en hjälte per plats (biblioteket, vapengården, skjutbanan; alkemistverkstaden och de nya klasserna i steg 9) att träna, scenen öppnas,
// tiden spolas fram och rangen ska ha stigit. Sedan rullsystemet: platsens nivå sätter sällsyntheten (fyra nivåer), rullar ur
// kistan och hos handlaren, albumet, fyra färdigheter i striden, notisen och gamla sparfiler. Allt görs med riktiga tryck på knapparna (G.rects).
//   node tools/traningsprov.mjs [språk] [bredd] [höjd] [dsf]   → «inga fel» eller en rad per fel, bilder i shots/traning-*.png
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(ROOT, 'package.json'))('playwright');
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), DSF = +(process.argv[5] || 3);
fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
const srv = await startServer(18940 + Math.floor(Math.random() * 40));
const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, hasTouch: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
let pg = await ctx.newPage();
const fel = []; let n = 0;
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
const URL0 = `http://127.0.0.1:${srv.address().port}/?lang=${lang}&notch=1`;
await pg.goto(URL0); await pg.waitForFunction(() => window.__sh?.ready);
const ev = (fn, a) => pg.evaluate(fn, a);
const wait = (ms = 250) => pg.waitForTimeout(ms);
const shot = async (name) => { await wait(350); await pg.screenshot({ path: path.join(ROOT, 'shots', `traning-${lang}-${W}x${H}-${String(++n).padStart(2, '0')}-${name}.png`) }); };
const koll = (ok, vad) => { console.log(`${ok ? '✓' : '✗'} ${vad}`); if (!ok) fel.push(vad); };
const tap = async (key) => {
  await wait(200);
  const p = await ev((k) => { const { G, V } = window.__sh, r = G.rects[k]; return r ? [(r.x + r.w / 2) * V.S / devicePixelRatio, (r.y + r.h / 2) * V.S / devicePixelRatio] : null; }, key);
  if (!p) { fel.push('ingen knapp: ' + key); console.log('✗ ingen knapp: ' + key); return false; }
  await pg.mouse.click(p[0], p[1]); await wait(250); return true;
};
const clear = () => ev(() => { const R = window.__sh.G.rects; for (const k of Object.keys(R)) if (/^(train|hall_|hallbuild_|up_|place|load|album_|rullkop|bar_album)/.test(k)) delete R[k]; });
const modalNu = () => ev(() => window.__sh.G.modal || '');

// 1. en ny spelare ska inte se träningen (först efter guiden och första uppdraget)
await ev(() => window.__sh.G.go('guild')); await clear(); await wait(400);
koll(await ev(() => !window.__sh.G.rects.train && !(window.__sh.S.stats.quests > 0)), 'ny spelare: ingen träningsknapp i salen');

// 2. en spelare som kommit en bit: tre hjältar, en per plats
const ids = await ev(() => {
  const { S, G } = window.__sh; G.close?.(); G.queue.length = 0; S.seen.guide = 99; S.seen.buildTip = 3; S.seen.towerNews = 1; S.seen.weeklyNews = 1; S.stats.quests = 3; S.parties = []; S.battle = null; S.gold = 100;
  for (const k of ['library', 'weaponyard', 'range', 'workshop', 'musichall']) S.up[k] = 0;
  const K = [['mage', 'w0b'], ['guardian', 'w0a'], ['ranger', 'w0c']];
  while (S.heroes.length < 3) S.heroes.push({ ...S.heroes[0], id: 900 + S.heroes.length, name: ['Vide', 'Alva', 'Tore'][S.heroes.length], gear: {} });
  K.forEach(([cls, w], i) => { const h = S.heroes[i]; h.cls = cls; h.lvl = 6; h.hurt = 0; h.gear = { w, a: '', t: '' }; h.skin = i; h.hair = i * 2 + 1; delete h.train; delete h.skr; });
  G.go('guild'); return S.heroes.slice(0, 3).map((h) => h.id);
});
await clear(); await wait(400);
koll(await ev(() => !!window.__sh.G.rects.train), 'träningsknappen syns i salen (' + await ev(() => [window.__sh.G.screen, window.__sh.G.modal, window.__sh.G.queue.length].join(' ')) + ')');
await shot('sal-knapp');

// 2b. inget är byggt: det går inte att träna, och rutorna leder till Bygg
await ev(async () => { window.__tr = await import('/js/traning.js'); });   // reglerna (samma modul som spelet har laddat)
const T = ev;
koll(await T((ids, M = window.__tr, sh = window.__sh) => ids.every((id) => { const h = sh.S.heroes.find((x) => x.id === id); return M.placeLevel(M.placeOf(h)) === 0 && !M.startTraining(h, 'x'); }), ids), 'inget byggt: platserna har nivå 0 och startTraining vägrar');
await tap('train'); koll(await modalNu() === 'trainhall', 'salens knapp öppnar träningsplatserna (inget byggt)');
koll(await ev((ids) => ids.every((id) => !window.__sh.G.rects['hall_' + id]) && !!window.__sh.G.rects.hallbuild_library, ids), 'platserna är låsta: ingen Träna-knapp, men en byggknapp med pris'); await shot('platserna-lasta');
await tap('hallbuild_library'); koll(await ev(() => window.__sh.S.up.library === 0), 'för lite guld: Biblioteket byggs inte');
await clear(); await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('hero', { id }); }, ids[0]); await wait(300);
await tap('train_btn'); koll(await modalNu() === 'train', 'hjälterutans Träna öppnar valet (inget byggt)');
// valet har korten och knappen «Bygg och träna» direkt i rutan (rapporten 18 dec, u102)
koll(await ev(() => !!window.__sh.G.rects.trainbuild && !!window.__sh.G.rects.trainstart && !!window.__sh.G.rects.trainsk0 && !!(window.__sh.G.rects.trainsk1 || window.__sh.G.rects.trainscrolls)), 'valet visar färdigheterna som kort och knappen «Bygg och träna»'); await shot('valj-bygg-och-trana');
const g0 = await ev(() => window.__sh.S.gold); await tap('trainbuild'); const g1 = await ev(() => [window.__sh.G.modal, window.__sh.S.up.library, window.__sh.S.gold]);
koll(g0 < 200 && g1[0] === 'train' && g1[1] === 0 && g1[2] === g0, `för lite guld: «Bygg och träna» bygger inget (${g0} guld, ${g1.join(' ')})`);
await ev(() => { window.__sh.S.gold = 5000; }); await wait(200); await tap('trainbuild');
koll(await ev(() => window.__sh.S.up.library === 1 && window.__sh.S.gold === 4800), '«Bygg och träna» bygger Biblioteket för 200 guld');
koll(await modalNu() === 'trainscene' && await ev((id) => window.__sh.ST.heroState(window.__sh.S.heroes.find((h) => h.id === id)) === 'train', ids[0]), '«Bygg och träna» startar träningen och öppnar scenen'); await shot('bygg-och-trana-scen');
await ev((id) => { const { S, G } = window.__sh; delete S.heroes.find((h) => h.id === id).train; G.queue.length = 0; G.close(); G.show('upgrades'); }, ids[0]); await wait(300);
koll(await ev(() => !!window.__sh.G.rects.up_library), 'Biblioteket finns i Bygg-rutan'); await shot('bygg-rutan');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); }); await clear(); await wait(300);
await tap('train'); await tap('hallbuild_yard'); koll(await ev(() => window.__sh.S.up.weaponyard === 1), 'Vapengården byggs med knappen bland träningsplatserna');
await ev(() => { const { S, G } = window.__sh; for (const k of ['range', 'workshop', 'musichall']) S.up[k] = 1; G.queue.length = 0; G.close(); }); await clear(); await wait(300);
koll(await ev(() => { const st = window.__sh.G.hallInfo().st.filter((x) => x.kind === 'place'); return st.length >= 3 && st.every((x) => x.lvl === 1); }), 'salen visar platserna som byggda');

// 3. hjälte 1 (biblioteket) via salens knapp → platserna → välj färdighet → börja
await tap('train'); koll(await modalNu() === 'trainhall', 'salens knapp öppnar träningsplatserna'); await shot('platserna');
await tap('hall_' + ids[0]); koll(await modalNu() === 'train', 'Träna öppnar valet av färdighet'); await shot('valj-fardighet');
await tap('trainstart'); koll(await modalNu() === 'trainscene', 'Börja träna öppnar scenen');
koll(await ev((id) => window.__sh.ST.heroState(window.__sh.S.heroes.find((h) => h.id === id)) === 'train', ids[0]), 'hjälte 1 tränar');
await wait(1500); await shot('scen-biblioteket'); await tap('trainclose');

// 4. hjälte 2 (vapengården) och 3 (skjutbanan) via hjälterutan. Jägaren har hittat en Rare-rulle och skjutbanan har nivå 2.
await ev(async () => { const { S } = window.__sh, R = await import('/js/rullar.js'); R.addScroll(R.classScrolls('ranger').find((x) => R.skillRar(x) === 'rare')); S.up.range = 2; });
for (const [i, namn] of [[1, 'vapengarden'], [2, 'skjutbanan']]) {
  await clear(); await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('hero', { id }); }, ids[i]); await wait(300);
  if (i === 1) await shot('hjalteruta-trana');
  await tap('train_btn'); koll(await modalNu() === 'train', `hjälterutans Träna öppnar valet (${namn})`);
  if (i === 2) await tap('trainsk1');   // Rare-färdigheten (det som går att träna står först)
  await tap('trainstart'); koll(await modalNu() === 'trainscene', `scenen öppnas (${namn})`);
  await wait(1500); await shot('scen-' + namn); await tap('trainclose');
}
const lage = () => ev(() => { const { S, ST, now } = window.__sh; return S.heroes.slice(0, 3).map((h) => ({ st: ST.heroState(h), tr: h.train ? { id: h.train.id, kvar: h.train.t1 - now() } : null, skr: h.skr || {} })); });
let L0 = await lage();
koll(L0.every((h) => h.st === 'train' && h.tr), 'alla tre tränar');
koll(L0[0].tr && L0[0].tr.kvar > 30000 && L0[0].tr.kvar <= 60000, `första rangen av första färdigheten tar högst en minut (${Math.round((L0[0].tr?.kvar || 0) / 1000)} s kvar)`);
koll(L0[2].tr && Math.abs(L0[2].tr.kvar - 150000) < 6000, `en Rare-färdighet tar 2,5 gånger så lång tid (${Math.round((L0[2].tr?.kvar || 0) / 1000)} s kvar)`);

// 5. salen: de tränande går inte i salen, de har en egen rad i listan, och de kan inte väljas till uppdrag
await clear(); await ev(() => { (window.__sh.G.queue.length = 0, window.__sh.G.close()); window.__sh.G.go('guild'); }); await wait(500);
koll(await ev((ids) => ids.every((id) => !!window.__sh.G.rects['trainrow_' + id]), ids), 'en rad per tränande hjälte i listan under salen');
await shot('sal-rader');
// raden Tränar och valvet öppnar platsens kort, och «Titta» där öppnar scenen (rapporten 18 dec, u103)
await tap('trainrow_' + ids[0]); koll(await modalNu() === 'place' && await ev(() => window.__sh.G.mdata.pl === 'library'), 'raden öppnar platsens kort'); await shot('platsens-kort');
await tap('place_' + ids[0]); koll(await modalNu() === 'trainscene', '«Titta» i platsens kort öppnar scenen'); await wait(2500); await shot('scen-fran-raden');
await clear(); await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.hallTo('place', 'range'); }); await wait(400);
await tap('vault_range'); koll(await modalNu() === 'place' && await ev(() => window.__sh.G.mdata.pl === 'range'), 'valvet i salen öppnar platsens kort');
await ev(() => window.__sh.G.go('heroes')); await ev(() => (window.__sh.G.queue.length = 0, window.__sh.G.close())); await shot('hjaltelistan');
await clear(); await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('hero', { id }); }, ids[0]); await shot('hjalteruta-tranar');
await ev(() => { (window.__sh.G.queue.length = 0, window.__sh.G.close()); window.__sh.G.go('guild'); });

// 6. en bit in: ingen är klar. Sedan förbi slutet med scenen öppen: rangen stiger och hjältarna är hemma
await ev(() => window.__sh.skip(10e3)); await wait(400);
L0 = await lage(); koll(L0.every((h) => h.st === 'train'), 'tio sekunder senare tränar alla fortfarande');
await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('trainscene', { id }); }, ids[0]); await wait(2500); await shot('scen-halvvags');
await ev(() => window.__sh.skip(60e3)); await wait(600);
L0 = await lage();
koll(L0[0].st === 'home' && !L0[0].tr && Object.values(L0[0].skr)[0] === 1, 'hjälte 1 är hemma med rang 1 efter en minut');
koll(await modalNu() === 'trainscene', 'scenen står kvar och visar att träningen är klar'); await shot('scen-klar');
await ev(() => (window.__sh.G.queue.length = 0, window.__sh.G.close()));
await ev(() => window.__sh.skip(20 * 60e3)); await wait(600);
L0 = await lage();
koll(L0.every((h) => h.st === 'home' && !h.tr && Object.values(h.skr)[0] === 1), `alla hemma med rang 1 (${JSON.stringify(L0.map((h) => h.skr))})`);
await clear(); await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('hero', { id }); }, ids[0]); await shot('hjalteruta-rang');
await tap('train_btn'); await shot('valj-fardighet-rang1');
await tap('trainstart'); L0 = await lage();
koll(L0[0].tr && Math.abs(L0[0].tr.kvar - 120000) < 5000, `nästa rang tar dubbelt så lång tid (${Math.round((L0[0].tr?.kvar || 0) / 1000)} s)`);
await ev((id) => { const { S, G, persist } = window.__sh; delete S.heroes.find((h) => h.id === id).train; G.queue.length = 0; G.close(); persist(); }, ids[0]);

// 7. rangen följer med in i striden och gör färdigheten starkare
const strid = await ev((ids) => {
  const { S, ST, G, refreshBoard } = window.__sh; refreshBoard();
  const base = S.board.notes.find((x) => x.qi != null && !x.chain) || S.board.notes[0];
  const B = ST.startBattle({ ...base, r: 0, d: 1, chain: null }, ids, null);
  const u = B.units.filter((x) => x.side === 'h').map((x) => x.skr || null);
  S.battle = null; G.go('guild'); return u;
}, ids);
koll(strid.length === 3 && strid.every((s) => s && Object.values(s)[0] === 1), `rangerna följer med till stridsenheterna (${JSON.stringify(strid)})`);

// 8. platsens nivå sätter sällsyntheten (rapporten s107): nivå 1 Common, 2 Rare, 3 Very rare, 4 Legendary. Rangen har
//    inget tak längre, sällsyntheten sätter tiden. Provfärdigheterna finns bara här i provet, inte i spelet.
const tak = await T(async (id) => {
  const M = window.__tr, { S } = window.__sh, R = await import('/js/rullar.js'), D = await import('/js/data.js'); window.__ru = R;
  const KR = ['provC', 'provR', 'provV', 'provL'];
  KR.forEach((k, i) => { const rar = R.RARS[i]; D.SKILLS[k] = { ...D.SKILLS.ember, n: ['Test ' + rar, 'Prov ' + rar], rar, cls: 'mage' }; if (!D.CLASSES.mage.sk.some((x) => x[0] === k)) D.CLASSES.mage.sk.push([k, 1]); });
  const h = S.heroes.find((x) => x.id === id), ut = [], spar = { lvl: h.lvl, up: S.up.library };
  h.lvl = 12; S.up.library = 4;
  const utan = KR.map((k) => M.trainBlock(h, k)).join(',');
  for (const k of KR) R.addScroll(k);
  for (let lv = 0; lv <= 4; lv++) { S.up.library = lv; KR.forEach((k, i) => { const ok = lv >= i + 1; if (M.canTrain(h, k) !== ok) ut.push(`nivå ${lv} ${k}: ${M.canTrain(h, k)}`); }); }
  S.up.library = 1; const blk = [M.trainBlock(h, 'provC'), M.trainBlock(h, 'provR'), M.trainBlock(h, 'provL')].join(',');
  h.lvl = 3; const lvl = [M.trainBlock(h, 'provC'), M.trainBlock(h, 'provR'), M.trainBlock(h, 'provV'), M.trainBlock(h, 'provL')].join(','); h.lvl = 12;
  h.skr.provC = 4; const rang = M.canTrain(h, 'provC'); delete h.skr.provC;
  const tid = KR.map((k) => M.trainMs(h, k) / 1000).join(',');
  const pris = D.UPGRADES.library.cost.join(',');
  const niva = [0, 1, 2, 3, 4, 7].map((lv) => { S.up.library = lv; return M.placeLevel('library'); }).join(',');
  S.up.library = spar.up; h.lvl = spar.lvl;
  return { ut, utan, blk, lvl, rang, tid, pris, niva, ny: R.newScrolls('mage').length };
}, ids[0]);
koll(tak.utan === 'scroll,scroll,scroll,scroll', `utan rulle går färdigheten inte att träna (${tak.utan})`);
koll(!tak.ut.length, 'nivå 1 tränar Common, 2 Rare, 3 Very rare och 4 Legendary (' + (tak.ut.join(', ') || 'rätt') + ')');
koll(tak.blk === ',cap,cap', `för låg plats ger «bygg ut» (${tak.blk})`);
koll(tak.lvl === ',level,level,level', `hjältens nivå: Rare kräver 4, Very rare 8, Legendary 12 (${tak.lvl})`);
koll(tak.rang === true, 'rangen har inget tak: rang V går att träna på nivå 1');
koll(tak.tid === '60,150,360,900', `sällsyntheten sätter tiden ×1, ×2,5, ×6, ×15 (${tak.tid} s)`);
koll(tak.pris === '200,900,2400,6000', `bygget kostar 200, 900, 2 400 och 6 000 guld (${tak.pris})`);
koll(tak.niva === '0,1,2,3,4,4', `placeLevel ger 0–4 (${tak.niva})`);
koll(tak.ny === 4, `nya rullar är märkta som nya (${tak.ny})`);
// platsens kort bygger nivå för nivå, med fyra prickar
await ev(() => { const { S, G } = window.__sh; S.up.library = 1; S.gold = 10000; G.queue.length = 0; G.close(); G.show('place', { pl: 'library' }); }); await clear(); await wait(300); await shot('plats-niva-1');
for (const [lv, pris] of [[2, 900], [3, 2400], [4, 6000]]) {
  const g = await ev(() => window.__sh.S.gold); await tap('placebuild'); const [l2, g2, m2] = await ev(() => [window.__sh.S.up.library, window.__sh.S.gold, window.__sh.G.modal]);
  koll(l2 === lv && g - g2 === pris, `platsens kort bygger nivå ${lv} för ${pris} guld`);
  koll(m2 === 'reward', `rutan säger vad nivå ${lv} öppnar (m213)`); await ev(() => { if (window.__sh.G.modal === 'reward') window.__sh.G.close(); }); await wait(300);
}
await clear(); await wait(300);
koll(await ev(() => !window.__sh.G.rects.placebuild && !!window.__sh.G.rects.placedots), 'nivå 4 är högst: ingen byggknapp kvar, fyra prickar'); await shot('plats-niva-4');
// valet: alla klassens färdigheter som kort. Med nivå 4 går allt att träna, på nivå 1 säger Rare-kortet «bygg ut»
await ev((id) => { const { S, G } = window.__sh, h = S.heroes.find((x) => x.id === id); h.lvl = 12; G.queue.length = 0; G.close(); G.show('train', { id, rolls: 1 }); }, ids[0]); await clear(); await wait(400);
// korten som väntar på en rulle ligger sist (u203): räkna dem överst och längst ner i listan
const kortIds = () => ev(() => Object.entries(window.__sh.G.rects).filter(([k]) => /^trainsk\d+$/.test(k)).map(([, r]) => r.id));
const k0 = await kortIds(); await ev(async () => (await import('/js/ui.js')).scrollTo('train', 9999)); await wait(300);
const kort = new Set([...k0, ...await kortIds()]).size;
koll(kort >= 6, `valet visar alla klassens färdigheter som kort (${kort})`); await shot('valj-niva-4');
await ev((id) => { const { S, G } = window.__sh; S.up.library = 1; S.gold = 1000; G.queue.length = 0; G.close(); G.show('train', { id, sel: 'provR' }); }, ids[0]); await clear(); await wait(400);
koll(await ev(() => !!window.__sh.G.rects.trainbuild && window.__sh.G.mdata.sel === 'provR'), 'ett Rare-kort på nivå 1 ger knappen «Bygg ut och träna»'); await shot('valj-bygg-ut');
await tap('trainbuild');
const bu = await ev((id) => { const { S, G } = window.__sh, h = S.heroes.find((x) => x.id === id); return [S.up.library, S.gold, h.train ? h.train.id : '-', G.modal].join(' '); }, ids[0]);
koll(/^2 \d+ provR trainscene$/.test(bu) && +bu.split(' ')[1] >= 100 && +bu.split(' ')[1] < 700, `«Bygg ut och träna» bygger nivå 2 för 900 guld och startar träningen (${bu})`);
await ev((id) => { const { S, G } = window.__sh; delete S.heroes.find((x) => x.id === id).train; G.queue.length = 0; G.close(); }, ids[0]);
// ett kort utan rulle säger «Hitta rullen», och knappen går till kartan
const utanRulle = await ev(async (id) => { const { S, G } = window.__sh, R = window.__ru, h = S.heroes.find((x) => x.id === id); const miss = R.classSorted('mage').find((k) => !R.hasScroll(k)); if (!miss) { delete S.scrolls.provL; } G.show('train', { id, rolls: 1 }); return miss || 'provL'; }, ids[0]); await clear(); await wait(400);
await ev(async () => (await import('/js/ui.js')).scrollTo('train', 9999)); await wait(300);
const iMiss = await ev((k) => { const { G } = window.__sh; return Object.keys(G.rects).find((x) => /^trainsk\d+$/.test(x) && G.rects[x].id === k) || 'trainsk-saknas'; }, utanRulle);
await tap(iMiss);
koll(await ev(() => !window.__sh.G.rects.trainbuild && !!window.__sh.G.rects.trainstart), 'ett kort utan rulle går inte att välja, och ingen byggknapp visas'); await shot('valj-hitta-rullen');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); });
// den som redan tränar får träna klart även om platsen inte räcker
koll(await T((id, M = window.__tr, sh = window.__sh) => { const { S, ST, now } = sh, h = S.heroes.find((x) => x.id === id), sk = Object.keys(h.skr)[0]; h.train = { id: sk, t0: now(), t1: now() + 30e3 }; const st = ST.heroState(h); S.up.library = 0; const st2 = ST.heroState(h); delete h.train; S.up.library = 1; return st === 'train' && st2 === 'train'; }, ids[0]), 'en hjälte som redan tränar får träna klart');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); });
// 9. de nya klasserna och skälmen: rätt plats, och varje färdighet spelas igenom på alla nivåer (0 = de tre sätten att
//    misslyckas) utan fel. Scenen ritas direkt, 11 sekunder i steg om 0,1 s: läser → går → provar → reagerar.
const nya = await ev(async () => {
  const { S, G, now } = window.__sh, T = await import('/js/traning.js'), D = await import('/js/data.js'), { M } = await import('/js/modals.js');
  const c = document.querySelector('canvas').getContext('2d'), fel = []; let n = 0;
  const VANTAT = { alchemist: 'workshop', harpooner: 'range', shadow: 'yard', tinker: 'range', rogue: 'range', ranger: 'range', guardian: 'yard', mage: 'library', cleric: 'library', bard: 'music' };
  const h = S.heroes[0], spar = { cls: h.cls, gear: h.gear, lvl: h.lvl };
  G.queue.length = 0; G.close();
  for (const cls of Object.keys(VANTAT)) {
    h.cls = cls; h.lvl = 12; h.gear = { w: cls === 'alchemist' || cls === 'mage' || cls === 'cleric' || cls === 'bard' ? 'w0b' : cls === 'shadow' || cls === 'rogue' || cls === 'guardian' ? 'w0a' : 'w0c', a: '', t: '' };
    delete h.train;   // platsen står i h.train medan hjälten tränar
    if (T.placeOf(h) !== VANTAT[cls]) fel.push(cls + ' tränar på ' + T.placeOf(h) + ', väntat ' + VANTAT[cls]);
    for (const [id] of D.CLASSES[cls].sk) for (let lvl = 0; lvl < 4; lvl++) for (let v = 0; v < (lvl ? 1 : 3); v++) {
      const t = now(); h.train = { id, t0: t - 5e6, t1: t + 5e6 };
      G.modal = 'trainscene'; G.mdata = { id: h.id, force: { lvl, v } };
      try { for (let i = 0; i < 110; i++) { G.t += 0.1; M.trainscene(c); } n++; } catch (e) { fel.push(cls + '/' + id + ' nivå ' + lvl + '.' + v + ': ' + e.message); }
    }
  }
  delete h.train; Object.assign(h, spar); G.close();
  return { fel, n, platser: T.PLACE_ORDER };
});
for (const x of nya.fel) koll(false, x);
koll(nya.n > 100 && !nya.fel.length, `${nya.n} träningsförsök spelade utan fel (alla klasser på nya platser, alla nivåer)`);
koll(nya.platser.includes('workshop') && nya.platser.includes('music') && nya.platser.length === 5, 'fem platser: ' + nya.platser.join(', '));
await ev(() => { const { S, G, now } = window.__sh, h = S.heroes[0]; h._cls = h.cls; h.cls = 'alchemist'; h.gear = { w: 'w0b', a: '', t: '' }; h.train = { id: 'firebomb', t0: now() - 5e6, t1: now() + 5e6 }; G.queue.length = 0; G.close(); G.show('trainscene', { id: h.id, force: { lvl: 2, v: 0 } }); });
await wait(6500); koll(await modalNu() === 'trainscene', 'alkemisten tränar i verkstaden'); await shot('scen-verkstaden');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('trainhall'); }); await shot('platserna-fyra');
// 10. musiksalen för barden (s116): egen plats, rad i Bygg med samma priser, valv i salen, och en bard som redan tränar
//     i biblioteket (äldre sparfil, ingen sparad plats) tränar klart där
const mus = await ev(async () => {
  const { S, ST, now } = window.__sh, T = await import('/js/traning.js'), D = await import('/js/data.js'), R = await import('/js/rullar.js');
  const h = S.heroes[1]; window.__musSpar = { cls: h.cls, gear: h.gear, lvl: h.lvl, train: h.train, skr: h.skr };
  h.cls = 'bard'; h.lvl = 12; h.hurt = 0; h.gear = { w: 'w0b', a: '', t: '' }; h.skr = {}; delete h.train;
  const id = D.CLASSES.bard.sk[0][0]; if (!R.hasScroll(id)) R.addScroll(id);
  const ut = { id: h.id, plats: T.placeOf(h), upk: T.placeUp('music'), pris: D.UPGRADES.musichall.cost.join(','), bygg: T.upList().includes('musichall'), ikon: T.PLACES.music.icon };
  h.train = { id, t0: now() - 1000, t1: now() + 60e3 }; ut.gammal = T.placeOf(h) + ' ' + ST.heroState(h); delete h.train;
  S.up.musichall = 0; ut.hinder = T.trainBlock(h, id); S.gold = 5000; ut.start = T.buildAndTrain(h, id); ut.niva = S.up.musichall; ut.guld = S.gold; ut.pl = h.train && h.train.pl; ut.nu = T.placeOf(h) + ' ' + ST.heroState(h);
  return ut;
});
koll(mus.plats === 'music' && mus.upk === 'musichall' && mus.ikon === 'music', `barden tränar i musiksalen (${mus.plats}, bygget ${mus.upk})`);
koll(mus.pris === '200,900,2400,6000' && mus.bygg, `Musiksalen kostar som de andra platserna (${mus.pris})`);
koll(mus.gammal === 'library train', `en bard som redan tränar utan sparad plats tränar klart i biblioteket (${mus.gammal})`);
koll(mus.hinder === 'build' && mus.start === 2 && mus.niva === 1 && mus.guld === 4800 && mus.pl === 'music' && mus.nu === 'music train', `Musiksalen byggs för 200 guld och barden börjar träna där (${mus.hinder}, ${mus.start}, nivå ${mus.niva}, ${mus.guld} guld, ${mus.nu})`);
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('upgrades'); }); await wait(300);
koll(await ev(() => !!window.__sh.G.rects.up_musichall), 'Musiksalen har en rad i Bygg'); await shot('bygg-musiksalen');
await clear(); await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.go('guild'); G.hallTo('place', 'music'); }); await wait(600); await shot('sal-valv-musiksalen');
await tap('vault_music'); koll(await modalNu() === 'place' && await ev(() => window.__sh.G.mdata.pl === 'music'), 'valvet i salen öppnar Musiksalens kort'); await shot('musiksalens-kort');
await tap('place_' + mus.id); koll(await modalNu() === 'trainscene', '«Titta» öppnar scenen i musiksalen'); await wait(2500); await shot('scen-musiksalen');
for (let lv = 1; lv <= 4; lv++) { await ev((lv) => { const { G } = window.__sh; window.__hallLv = lv; G.queue.length = 0; G.close(); G.show('trainscene', { id: window.__sh.S.heroes[1].id, force: { lvl: 3, v: 0 } }); }, lv); await wait(7200); await shot('scen-musiksalen-niva' + lv); }
koll(await ev(async () => { const { S, now } = window.__sh, T = await import('/js/traning.js'), h = S.heroes[1], id = h.train.id; delete window.__hallLv; h.train.t1 = now() - 1; T.tickTraining(); return !h.train && T.skillRank(h, id) === 1 && T.placeOf(h) === 'music'; }), 'barden tränar klart i musiksalen: rang I');
await ev(() => { const { S, G } = window.__sh, h = S.heroes[1], sp = window.__musSpar; h.cls = sp.cls; h.gear = sp.gear; h.lvl = sp.lvl; h.skr = sp.skr; if (sp.train) h.train = sp.train; else delete h.train; delete window.__musSpar; G.queue.length = 0; G.close(); });
await ev(() => { const { S, G, persist } = window.__sh, h = S.heroes[0]; delete h.train; h.cls = h._cls; delete h._cls; G.queue.length = 0; G.close(); persist(); });

// 10. rullarna: dubbletten, kistan, handlaren och albumet (rapporten s101, s105, s106, s113)
const rul = await ev(async (ids) => {
  const { S } = window.__sh, R = window.__ru, M = window.__tr, ut = {}, hs = S.heroes.slice(0, 3);
  const h = S.heroes.find((x) => x.id === ids[0]); h.lvl = 12; S.up.library = 4; S.scrolls.provL = Math.max(1, S.scrolls.provL | 0);
  // en extra rulle ger nästa rang direkt
  const r0 = M.skillRank(h, 'provR'); R.addScroll('provR'); ut.spare = R.spare('provR'); ut.use = M.useSpare(h, 'provR'); ut.rank = M.skillRank(h, 'provR') - r0; ut.spare2 = R.spare('provR');
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const kista = (r, d, boss, day) => R.chestDrop({ q: { r, d, gold: 100 }, boss, heroes: hs, r: rnd, day });
  // första rullen: en säker Common för en klass i gruppen
  S.rull.first = 0; S.rull.day = ''; S.rull.dup = 2;
  const d1 = kista(0, 1, true, 'a').scroll; ut.first = d1 ? [d1.rar, hs.some((x) => x.cls === R.classOf(d1.id)), d1.dup, S.rull.first].join(',') : 'ingen';
  // samma dag med 1 stjärna: 20 %. Med 5 stjärnor: 50 %
  let n1 = 0, n5 = 0; for (let i = 0; i < 3000; i++) { if (kista(0, 1, true, 'a').scroll) n1++; if (kista(0, 5, true, 'a').scroll) n5++; }
  ut.p1 = n1 / 3000; ut.p5 = n5 / 3000;
  // dagens första bosskista ger alltid en rulle
  let dag = 0; for (let i = 0; i < 50; i++) if (kista(0, 1, true, 'dag' + i).scroll) dag++; ut.dag = dag;
  // garantin: 15 bosskistor utan Very rare från Vrakkusten
  S.rull.pity = 14; S.rull.day = 'p'; const d3 = kista(2, 1, true, 'p').scroll; ut.pity = d3 ? d3.rar : 'ingen'; ut.pity0 = S.rull.pity;
  // Ängsmarken ger aldrig Very rare eller Legendary, och utan boss och under 4 stjärnor kommer ingenting
  let hog = 0; for (let i = 0; i < 3000; i++) if (R.rollRar(rnd, 0, true) >= 2) hog++; ut.hog = hog;
  const d4 = kista(0, 3, false, 'p'); ut.none = !d4.scroll && !d4.swarm; ut.swarm = !!kista(0, 5, false, 'p').swarm;
  let leg = 0; for (let i = 0; i < 40000; i++) if (R.rollRar(rnd, 4, true) === 3) leg++; ut.leg = Math.round(1 / (leg / 40000 * 0.5));
  // handlaren: två olika rullar om dagen, samma varje gång man frågar, Lyktnatten var 30:e dag
  let lik = 0, c1 = 0, lykt = 0, lyktLeg = 0, fel1 = 0;
  for (let i = 0; i < 360; i++) { const d = new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10), a = R.traderStock(d), b = R.traderStock(d); if (a.join() !== b.join() || a[0] === a[1]) lik++; if (R.rarIx(a[0]) === 0) c1++; if (R.rarIx(a[0]) > 1 || R.rarIx(a[1]) < 1) fel1++; if (R.lanternNight(d)) { lykt++; if (R.rarIx(a[1]) === 3) lyktLeg++; } }
  ut.handlare = [lik, fel1, lykt, lyktLeg].join(','); ut.c1 = c1 / 360;
  ut.pris = ['provC', 'provR', 'provV', 'provL'].map(R.scrollPrice).join(',');
  return ut;
}, ids);
koll(rul.spare === 1 && rul.use === true && rul.rank === 1 && rul.spare2 === 0, `en extra rulle ger nästa rang direkt och förbrukas (${rul.spare} ${rul.use} ${rul.rank} ${rul.spare2})`);
koll(rul.first === 'common,true,false,1', `första bosskistan ger en säker Common för en klass i gruppen (${rul.first})`);
koll(Math.abs(rul.p1 - 0.2) < 0.04 && Math.abs(rul.p5 - 0.5) < 0.04, `bosskistan ger en rulle i 20 % (1 stjärna) och 50 % (5 stjärnor): ${Math.round(rul.p1 * 100)} % och ${Math.round(rul.p5 * 100)} %`);
koll(rul.dag === 50, `dagens första bosskista ger alltid en rulle (${rul.dag} av 50 dagar)`);
koll(['vrare', 'legendary'].includes(rul.pity) && rul.pity0 === 0, `garantin: den 15:e bosskistan ger minst Very rare (${rul.pity})`);
koll(rul.hog === 0, 'Ängsmarken ger aldrig Very rare eller Legendary');
koll(rul.none && rul.swarm, 'svärmkistan finns bara på uppdrag med 4–5 stjärnor');
koll(rul.leg >= 11 && rul.leg <= 15, `Legendary i Himlaruinerna med 5 stjärnor: 1 på ${rul.leg} bosskistor (rapporten: 13)`);
koll(rul.handlare.startsWith('0,0,12,12'), `handlaren: två olika rullar per dag, samma för alla, Lyktnatten ger en Legendary (${rul.handlare})`);
koll(Math.abs(rul.c1 - 0.7) < 0.08, `handlarens plats 1 är Common ungefär 70 % av dagarna (${Math.round(rul.c1 * 100)} %)`);
koll(rul.pris === '150,900,4500,30000', `handlarens priser: 150, 900, 4 500 och 30 000 guld (${rul.pris})`);
// köp på marknaden med riktiga tryck
const fore = await ev(() => { const { S, G } = window.__sh, R = window.__ru; S.rull.shop = { day: '', sold: [] }; S.gold = 1000; S.rep = 0; const m = R.scrollMarket(); G.queue.length = 0; G.close(); G.shopTab = 'marknad'; G.go('shop'); return { id: m[0].id, pris: m[0].price, har: S.scrolls[m[0].id] | 0, last: m[1] && m[1].locked }; });
await wait(500); await shot('marknad-rullar'); await tap('rullkop0');
const efter = await ev((id) => { const { S } = window.__sh, R = window.__ru; return { guld: S.gold, har: S.scrolls[id] | 0, sald: R.scrollMarket()[0].sold, igen: R.buyScroll(0), tva: R.buyScroll(1) }; }, fore.id);
koll(efter.guld === 1000 - fore.pris && efter.har === fore.har + 1 && efter.sald && efter.igen === null, `rullhandlaren säljer en rulle för ${fore.pris} guld, en gång per dag`);
koll(fore.last === true && efter.tva === null, 'handlarens andra plats är låst tills Vrakkusten är öppen');
koll(await ev(() => { const { S } = window.__sh, R = window.__ru; S.rep = 99999; S.gold = 0; const m = R.scrollMarket()[1]; const fattig = R.buyScroll(1); S.gold = m.price; const g = R.buyScroll(1); return !m.locked && fattig === null && !!g && S.gold === 0; }), 'med Vrakkusten öppen säljs den andra rullen, men bara om guldet räcker');
// albumet: hel klass ger en vimpel och 500 guld, en gång. Extra rullar går att sälja
const alb = await ev(() => { const { S, G } = window.__sh, R = window.__ru; delete S.rull.album.mage; delete S.scrolls[R.classScrolls('mage')[0]]; const g0 = S.gold; for (const id of R.classScrolls('mage')) if (!S.scrolls[id]) R.addScroll(id); const g1 = S.gold; R.addScroll('provC'); const g2 = S.gold, s0 = R.spare('provC'), salt = R.sellSpare('provC'); G.go('guild'); return { vimpel: R.pennant('mage'), guld: g1 - g0, igen: g2 - g1, s0, salt, s1: R.spare('provC'), n: R.albumCount(), tot: R.albumTotal() }; });
koll(alb.vimpel && alb.guld === 500 && alb.igen === 0, `hel klass i albumet ger en vimpel och 500 guld, en gång (${alb.guld}, ${alb.igen})`);
koll(alb.s0 >= 1 && alb.salt === 30 && alb.s1 === alb.s0 - 1, `en extra Common-rulle säljs för 30 guld (${alb.salt})`);
await clear(); await wait(500); await tap('bar_album'); koll(await modalNu() === 'album', 'raden i gillet öppnar rullalbumet'); await shot('album');
await tap('album_provV'); await shot('album-vald');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); });

// 11. fyra färdigheter med i striden (s110): Auto tar de med högst rang, eget val gäller, och striden får samma fyra
const lad = await ev((id) => {
  const { S, ST, G, refreshBoard } = window.__sh, R = window.__ru, h = S.heroes.find((x) => x.id === id), ut = {};
  h.skr = { ember: 1, provC: 3, provR: 2, provV: 5, provL: 4 }; delete h.load;
  ut.kan = R.knownSkills(h).length; ut.auto = R.loadout(h).join(','); ut.arAuto = R.autoLoad(h);
  refreshBoard(); const base = S.board.notes.find((x) => x.qi != null && !x.chain) || S.board.notes[0];
  const strid = () => { const B = ST.startBattle({ ...base, r: 0, d: 1, chain: null }, [id, ...S.heroes.filter((x) => x.id !== id).slice(0, 2).map((x) => x.id)], null); const u = B.units.find((x) => x.side === 'h' && x.hid === id) || B.units.find((x) => x.side === 'h'); S.battle = null; S.parties = []; return u.sk.join(','); };
  ut.strid = strid();
  G.go('guild'); G.queue.length = 0; G.close(); G.show('hero', { id });
  return ut;
}, ids[0]);
koll(lad.kan >= 5 && lad.arAuto && lad.auto.split(',').length === 4 && ['provC', 'provR', 'provV', 'provL'].every((k) => lad.auto.includes(k)), `Auto tar de fyra med högst rang av ${lad.kan} (${lad.auto})`);
koll(lad.strid === lad.auto, `striden får samma fyra färdigheter (${lad.strid})`);
await clear(); await wait(400); await shot('hjalte-fyra'); await tap('loadbtn'); koll(await modalNu() === 'loadout', '«Välj» på hjältens kort öppnar valet av fyra färdigheter'); await shot('valj-fyra');
await clear(); await wait(300);
const forsta = await ev((id) => { const R = window.__ru, h = window.__sh.S.heroes.find((x) => x.id === id); return R.knownSkills(h).indexOf('provC'); }, ids[0]);
await tap('load_' + forsta);   // provC är med: ett tryck plockar bort den
const eget = await ev((id) => { const { S, ST, refreshBoard } = window.__sh, R = window.__ru, h = S.heroes.find((x) => x.id === id); return { load: (h.load || []).join(','), ut: R.loadout(h).join(','), auto: R.autoLoad(h) }; }, ids[0]);
koll(!eget.auto && eget.ut.split(',').length === 3 && !eget.ut.includes('provC') && eget.ut === eget.load, `ett tryck på ett kort plockar bort det och gör valet till spelarens eget (${eget.ut})`);
await tap('loadauto'); koll(await ev((id) => window.__ru.autoLoad(window.__sh.S.heroes.find((x) => x.id === id)), ids[0]), 'Auto-knappen lämnar tillbaka valet till Auto');
await tap('loaddone'); koll(await modalNu() === 'hero', 'Klar går tillbaka till hjältens kort');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); });

// 12. notisen när träningen är klar (s112): «Pip har lärt sig Isstorm II», inom dagens tak på två
const notis = await ev(async (id) => {
  const { S, now } = window.__sh, N = await import('/js/notify.js'), D = await import('/js/data.js'), I = await import('/js/i18n.js'), h = S.heroes.find((x) => x.id === id);
  h.skr = { ember: 1 }; h.train = { id: 'ember', t0: now(), t1: now() + 40 * 60e3 };
  const p = N._notis.plan(), n = p.find((x) => x.id === 420), perDag = {};
  for (const x of p) if (!x.free) { const d = new Date(x.t).toDateString(); perDag[d] = (perDag[d] | 0) + 1; }
  delete h.train;
  return { finns: !!n, text: n ? n.body : '', namn: h.name, sk: I.L(D.SKILLS.ember.n), tak: Math.max(0, ...Object.values(perDag)), efter: !N._notis.plan().some((x) => x.id === 420) };
}, ids[0]);
koll(notis.finns && notis.text.includes(notis.namn) && notis.text.includes(notis.sk + ' II'), `notis när träningen är klar: «${notis.text}»`);
koll(notis.tak <= 2 && notis.efter, `notiserna håller dagens tak på två (${notis.tak}), och utan träning finns ingen träningsnotis`);

// 13. en sparfil från före rullarna: allt hjältarna redan kunde följer med, och platsernas nivå står kvar
// (sparfilen skrivs som den såg ut före rullarna och spelet laddas i en ny flik, så att den gamla sidan inte hinner spara över den)
const [gammalJson, gammal] = await ev(async () => {
  const { S } = window.__sh, D = await import('/js/data.js'), o = JSON.parse(JSON.stringify(S));
  o.heroes.slice(0, 3).forEach((h, i) => { h.cls = ['mage', 'guardian', 'ranger'][i]; h.lvl = 6; h.skr = i === 0 ? { ember: 2 } : {}; delete h.kan; delete h.load; delete h.train; });
  delete o.rull; delete o.scrolls; o.up.library = 3; o.up.weaponyard = 1; o.parties = []; o.battle = null;
  return [JSON.stringify(o), o.heroes.slice(0, 3).map((h) => D.CLASSES[h.cls].sk.filter(([id, lv]) => D.SKILLS[id] && !D.NEW_SKILLS[id] && !id.startsWith('prov') && h.lvl >= lv).map(([id]) => id).join(','))];
});
await pg.close();
await ctx.addInitScript((j) => { if (!sessionStorage.getItem('gammal')) { sessionStorage.setItem('gammal', '1'); localStorage.setItem('pixelheroes.save', j); } }, gammalJson);
pg = await ctx.newPage(); pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
await pg.goto(URL0); await pg.waitForFunction(() => window.__sh?.ready);
const ny = await ev(async () => {
  const { S } = window.__sh, R = await import('/js/rullar.js'), B = await import('/js/battle.js'), M = await import('/js/traning.js');
  const hs = S.heroes.slice(0, 3);
  return { kan: hs.map((h) => B.heroSkills(h).join(',')), rullar: hs.every((h) => R.knownSkills(h).every((id) => R.hasScroll(id))), har: !!S.rull && Object.keys(S.scrolls).length, niva: [M.placeLevel('library'), M.placeLevel('yard')].join(','), rang: M.skillRank(hs[0], 'ember'), tranbar: hs.every((h) => R.knownSkills(h).every((id) => M.trainBlock(h, id) !== 'scroll')) };
});
koll(JSON.stringify(ny.kan.map((s) => s.split(',').sort().join(','))) === JSON.stringify(gammal.map((s) => s.split(',').slice(0, 4).sort().join(','))), `gammal sparfil: hjältarna har kvar sina färdigheter i striden (${ny.kan.join(' | ')})`);
koll(ny.rullar && ny.har > 0 && ny.tranbar, `gammal sparfil: färdigheterna de kunde har blivit rullar i samlingen (${ny.har})`);
koll(ny.niva === '3,1' && ny.rang === 2, `gammal sparfil: platsernas nivå och rangerna står kvar (${ny.niva}, rang ${ny.rang})`);

// en sparfil från före musiksalen: ingen nivå sparad för den, och en bard som tränar utan sparad plats
await ev(() => { const { S, now, persist } = window.__sh, h = S.heroes[0]; delete S.up.musichall; h.cls = 'bard'; h.train = { id: 'quick', t0: now() - 1000, t1: now() + 600e3 }; persist(); });
await pg.goto(URL0); await pg.waitForFunction(() => window.__sh?.ready);
const gm = await ev(async () => { const { S, ST } = window.__sh, T = await import('/js/traning.js'), h = S.heroes[0]; return { up: S.up.musichall, niva: T.placeLevel('music'), pl: T.placeOf(h), st: ST.heroState(h) }; });
koll(gm.up === 0 && gm.niva === 0 && gm.pl === 'library' && gm.st === 'train', `sparfil från före musiksalen: salen är inte byggd, och barden tränar klart i biblioteket (${JSON.stringify(gm)})`);
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('trainscene', { id: window.__sh.S.heroes[0].id }); }); await wait(1500); koll(await modalNu() === 'trainscene', 'barden i biblioteket: scenen öppnas'); await shot('bard-i-biblioteket');

console.log(fel.length ? `FEL (${fel.length}):\n  ${fel.join('\n  ')}` : 'inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
