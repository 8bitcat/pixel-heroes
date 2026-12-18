// Träningsprovet: platserna ska byggas innan någon kan träna där (Bygg-rutan, träningsplatserna och hjälterutan säger
// det). Sedan skickas en hjälte per plats (biblioteket, vapengården, skjutbanan; alkemistverkstaden och de nya klasserna i steg 9) att träna, scenen öppnas,
// tiden spolas fram och rangen ska ha stigit. Sist: platsens nivå sätter hur hög rang man kan träna till. Allt görs med riktiga tryck på knapparna (G.rects).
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
const pg = await ctx.newPage();
const fel = []; let n = 0;
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=${lang}&notch=1`); await pg.waitForFunction(() => window.__sh?.ready);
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
const clear = () => ev(() => { const R = window.__sh.G.rects; for (const k of Object.keys(R)) if (/^(train|hall_|hallbuild_|up_|place_)/.test(k)) delete R[k]; });
const modalNu = () => ev(() => window.__sh.G.modal || '');

// 1. en ny spelare ska inte se träningen (först efter guiden och första uppdraget)
await ev(() => window.__sh.G.go('guild')); await clear(); await wait(400);
koll(await ev(() => !window.__sh.G.rects.train && !(window.__sh.S.stats.quests > 0)), 'ny spelare: ingen träningsknapp i salen');

// 2. en spelare som kommit en bit: tre hjältar, en per plats
const ids = await ev(() => {
  const { S, G } = window.__sh; G.close?.(); G.queue.length = 0; S.seen.guide = 99; S.seen.buildTip = 3; S.stats.quests = 3; S.parties = []; S.battle = null; S.gold = 100;
  for (const k of ['library', 'weaponyard', 'range', 'workshop']) S.up[k] = 0;
  const K = [['mage', 'w0b'], ['guardian', 'w0a'], ['ranger', 'w0c']];
  while (S.heroes.length < 3) S.heroes.push({ ...S.heroes[0], id: 900 + S.heroes.length, name: ['Vide', 'Alva', 'Tore'][S.heroes.length], gear: {} });
  K.forEach(([cls, w], i) => { const h = S.heroes[i]; h.cls = cls; h.lvl = 6; h.hurt = 0; h.gear = { w, a: '', t: '' }; h.skin = i; h.hair = i * 2 + 1; delete h.train; delete h.skr; });
  G.go('guild'); return S.heroes.slice(0, 3).map((h) => h.id);
});
await clear(); await wait(400);
koll(await ev(() => !!window.__sh.G.rects.train), 'träningsknappen syns i salen');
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
koll(await ev(() => !!window.__sh.G.rects.trainbuild && !!window.__sh.G.rects.trainstart && !!window.__sh.G.rects.trainsk0 && !!window.__sh.G.rects.trainsk1), 'valet visar färdigheterna som kort och knappen «Bygg och träna»'); await shot('valj-bygg-och-trana');
const g0 = await ev(() => window.__sh.S.gold); await tap('trainbuild'); const g1 = await ev(() => [window.__sh.G.modal, window.__sh.S.up.library, window.__sh.S.gold]);
koll(g0 < 200 && g1[0] === 'train' && g1[1] === 0 && g1[2] === g0, `för lite guld: «Bygg och träna» bygger inget (${g0} guld, ${g1.join(' ')})`);
await ev(() => { window.__sh.S.gold = 5000; }); await wait(200); await tap('trainbuild');
koll(await ev(() => window.__sh.S.up.library === 1 && window.__sh.S.gold === 4800), '«Bygg och träna» bygger Biblioteket för 200 guld');
koll(await modalNu() === 'trainscene' && await ev((id) => window.__sh.ST.heroState(window.__sh.S.heroes.find((h) => h.id === id)) === 'train', ids[0]), '«Bygg och träna» startar träningen och öppnar scenen'); await shot('bygg-och-trana-scen');
await ev((id) => { const { S, G } = window.__sh; delete S.heroes.find((h) => h.id === id).train; G.queue.length = 0; G.close(); G.show('upgrades'); }, ids[0]); await wait(300);
koll(await ev(() => !!window.__sh.G.rects.up_library), 'Biblioteket finns i Bygg-rutan'); await shot('bygg-rutan');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); }); await clear(); await wait(300);
await tap('train'); await tap('hallbuild_yard'); koll(await ev(() => window.__sh.S.up.weaponyard === 1), 'Vapengården byggs med knappen bland träningsplatserna');
await ev(() => { const { S, G } = window.__sh; for (const k of ['range', 'workshop']) S.up[k] = 1; G.queue.length = 0; G.close(); }); await clear(); await wait(300);
koll(await ev(() => { const st = window.__sh.G.hallInfo().st.filter((x) => x.kind === 'place'); return st.length >= 3 && st.every((x) => x.lvl === 1); }), 'salen visar platserna som byggda');

// 3. hjälte 1 (biblioteket) via salens knapp → platserna → välj färdighet → börja
await tap('train'); koll(await modalNu() === 'trainhall', 'salens knapp öppnar träningsplatserna'); await shot('platserna');
await tap('hall_' + ids[0]); koll(await modalNu() === 'train', 'Träna öppnar valet av färdighet'); await shot('valj-fardighet');
await tap('trainstart'); koll(await modalNu() === 'trainscene', 'Börja träna öppnar scenen');
koll(await ev((id) => window.__sh.ST.heroState(window.__sh.S.heroes.find((h) => h.id === id)) === 'train', ids[0]), 'hjälte 1 tränar');
await wait(1500); await shot('scen-biblioteket'); await tap('trainclose');

// 4. hjälte 2 (vapengården) och 3 (skjutbanan) via hjälterutan
for (const [i, namn] of [[1, 'vapengarden'], [2, 'skjutbanan']]) {
  await clear(); await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('hero', { id }); }, ids[i]); await wait(300);
  if (i === 1) await shot('hjalteruta-trana');
  await tap('train_btn'); koll(await modalNu() === 'train', `hjälterutans Träna öppnar valet (${namn})`);
  if (i === 2) await tap('trainsk1');   // den andra färdigheten
  await tap('trainstart'); koll(await modalNu() === 'trainscene', `scenen öppnas (${namn})`);
  await wait(1500); await shot('scen-' + namn); await tap('trainclose');
}
const lage = () => ev(() => { const { S, ST, now } = window.__sh; return S.heroes.slice(0, 3).map((h) => ({ st: ST.heroState(h), tr: h.train ? { id: h.train.id, kvar: h.train.t1 - now() } : null, skr: h.skr || {} })); });
let L0 = await lage();
koll(L0.every((h) => h.st === 'train' && h.tr), 'alla tre tränar');
koll(L0[0].tr && L0[0].tr.kvar > 30000 && L0[0].tr.kvar <= 60000, `första rangen av första färdigheten tar högst en minut (${Math.round((L0[0].tr?.kvar || 0) / 1000)} s kvar)`);
koll(L0[2].tr && L0[2].tr.kvar > 61000, `en svårare färdighet tar längre tid (${Math.round((L0[2].tr?.kvar || 0) / 1000)} s kvar)`);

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

// 8. platsens nivå sätter taket: nivå 1 → rang II, nivå 2 → rang IV, nivå 3 → rang V
const tak = await T((id, M = window.__tr, sh = window.__sh) => {
  const { S } = sh, h = S.heroes.find((x) => x.id === id), sk = Object.keys(h.skr)[0], ut = [];
  for (const [lv, rk, ok] of [[1, 1, true], [1, 2, false], [2, 2, true], [2, 3, true], [2, 4, false], [3, 4, true], [3, 5, false]]) { S.up.library = lv; h.skr[sk] = rk; if (M.canTrain(h, sk) !== ok) ut.push('nivå ' + lv + ' rang ' + rk + ': ' + M.canTrain(h, sk)); }
  S.up.library = 1; h.skr[sk] = 2; const blk = M.trainBlock(h, sk); h.skr[sk] = 1;
  return { ut, blk };
}, ids[0]);
koll(!tak.ut.length && tak.blk === 'cap', 'nivå 1 ger rang II, nivå 2 rang IV och nivå 3 rang V (' + (tak.ut.join(', ') || 'rätt') + ')');
await ev((id) => { const { S, G } = window.__sh, h = S.heroes.find((x) => x.id === id); h.skr[Object.keys(h.skr)[0]] = 2; G.queue.length = 0; G.close(); G.show('train', { id }); }, ids[0]); await clear(); await wait(400);
await shot('valj-bygg-ut');
// den som redan tränar får träna klart även om platsen inte räcker
koll(await T((id, M = window.__tr, sh = window.__sh) => { const { S, ST, now } = sh, h = S.heroes.find((x) => x.id === id), sk = Object.keys(h.skr)[0]; h.train = { id: sk, t0: now(), t1: now() + 30e3 }; const st = ST.heroState(h); S.up.library = 0; const st2 = ST.heroState(h); delete h.train; S.up.library = 1; return st === 'train' && st2 === 'train'; }, ids[0]), 'en hjälte som redan tränar får träna klart');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); });
// 9. de nya klasserna och skälmen: rätt plats, och varje färdighet spelas igenom på alla nivåer (0 = de tre sätten att
//    misslyckas) utan fel. Scenen ritas direkt, 11 sekunder i steg om 0,1 s: läser → går → provar → reagerar.
const nya = await ev(async () => {
  const { S, G, now } = window.__sh, T = await import('/js/traning.js'), D = await import('/js/data.js'), { M } = await import('/js/modals.js');
  const c = document.querySelector('canvas').getContext('2d'), fel = []; let n = 0;
  const VANTAT = { alchemist: 'workshop', harpooner: 'range', shadow: 'yard', tinker: 'range', rogue: 'range', ranger: 'range', guardian: 'yard', mage: 'library' };
  const h = S.heroes[0], spar = { cls: h.cls, gear: h.gear, lvl: h.lvl };
  G.queue.length = 0; G.close();
  for (const cls of Object.keys(VANTAT)) {
    h.cls = cls; h.lvl = 12; h.gear = { w: cls === 'alchemist' || cls === 'mage' ? 'w0b' : cls === 'shadow' || cls === 'rogue' || cls === 'guardian' ? 'w0a' : 'w0c', a: '', t: '' };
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
koll(nya.platser.includes('workshop') && nya.platser.length === 4, 'fyra platser: ' + nya.platser.join(', '));
await ev(() => { const { S, G, now } = window.__sh, h = S.heroes[0]; h._cls = h.cls; h.cls = 'alchemist'; h.gear = { w: 'w0b', a: '', t: '' }; h.train = { id: 'firebomb', t0: now() - 5e6, t1: now() + 5e6 }; G.queue.length = 0; G.close(); G.show('trainscene', { id: h.id, force: { lvl: 2, v: 0 } }); });
await wait(6500); koll(await modalNu() === 'trainscene', 'alkemisten tränar i verkstaden'); await shot('scen-verkstaden');
await ev(() => { const { G } = window.__sh; G.queue.length = 0; G.close(); G.show('trainhall'); }); await shot('platserna-fyra');
await ev(() => { const { S, G, persist } = window.__sh, h = S.heroes[0]; delete h.train; h.cls = h._cls; delete h._cls; G.queue.length = 0; G.close(); persist(); });

console.log(fel.length ? `FEL (${fel.length}):\n  ${fel.join('\n  ')}` : 'inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
