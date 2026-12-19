// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de,fr,…] [iphone69|iphone65|ipad]   (utan språk: alla 15)
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
// Bilderna (rapporten p106), i den ordning de visas i App Store:
//   1 striden i ögonblicket då en Legendary slår: Meteor med hjältens bild inglidande, tre monster och stridspanelen
//   2 Biblioteket på nivå 4, där en magiker lyckas med sin formel
//   3 rullalbumet med rullar i alla fyra sällsyntheterna och en Legendary vald
//   4 gillesalen (det långa rummet) med hjältar som vilar, tränar och går omkring
//   5 bossen är slagen och kistan öppnas: föremålet och en rulle stiger ur den
//   6 kartan med uppdragen, tornet och veckans boss
// Regler för bilderna:
//   - Sparfilen är en spelare som kommit långt (tio hjältar på nivå 12–19, alla områden öppna, hallarna på nivå 3–4).
//   - Inga guiderutor, toasts eller röda prickar: allt som skulle ge en prick eller en ruta står som redan sett.
//   - Spelets klocka står still mellan bilderna (Playwrights klocka) och stegas fram, så att varje språk och storlek får
//     samma ögonblick. Slumpen har ett fast frö av samma skäl.
//   - Ingen spelkod ändras. Verktyget använder provkrokarna som redan finns (window.__sh, window.__tl, force i träningen).
//   - DBG=<mapp> sparar provbilder ur striden och träningen dit, för att välja ögonblick.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = process.argv[2] ? process.argv[2].split(',') : ALLA;
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 } };
const ENHETER = process.argv[3] ? process.argv[3].split(',') : ['iphone69', 'iphone65', 'ipad'];
const DAG = '2026-12-14';
const DBG = process.env.DBG ? path.resolve(process.env.DBG) : '';
if (DBG) fs.mkdirSync(DBG, { recursive: true });
// ögonblicken (sekunder efter kommandot): hjältens bild har glidit in, och rullen har stannat ovanför kistan
const T_CUT = +(process.env.T_CUT || 0.5), T_KISTA = +(process.env.T_KISTA || 2.3);
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  const F = (s) => fel.push(`${lang} ${enh}: ${s}`);
  pg.on('pageerror', (e) => F(e.message));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  // samma slump varje gång
  await pg.addInitScript(() => { let s = 20261214; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
  await pg.clock.install();
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&dag=${DAG}${enh.startsWith('iphone') ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.clock.pauseAt((await ev(() => Date.now())) + 2000);   // marginalen: klockan får inte hinna förbi tiden innan den stannar
  const steg = (s) => pg.clock.runFor(Math.round(s * 1000));
  const tapR = async (name) => {
    const p = await ev((k) => { const r = window.__sh.G.rects[k]; if (!r) return null; const v = window.__sh.V, b = document.getElementById('game').getBoundingClientRect(); return [b.left + (r.x + r.w / 2) * b.width / v.W, b.top + (r.y + r.h / 2) * b.height / v.H]; }, name);
    if (!p) return false; await pg.mouse.move(p[0], p[1]); await pg.mouse.down(); await steg(0.07); await pg.mouse.up(); await steg(0.07); return true;
  };

  // ---------- sparfilen: en spelare som kommit långt ----------
  await ev(async (DAG) => {
    const { S, ST, G, now } = window.__sh, D = await import('/js/data.js'), R = await import('/js/rullar.js'), MAL = await import('/js/mal.js');
    const MIN = 60e3, t = now();
    S.heroes = []; S.nextId = 1; S.parties = []; S.log = []; S.battle = null;
    Object.assign(S.up, { board: 2, stable: 3, yard: 3, infirmary: 2, barracks: 2, library: 4, weaponyard: 4, range: 3, workshop: 3, musichall: 4 });
    // hjältarna: färdigheternas rang (skr) och de fyra som är med i striden (load)
    const mk = (cls, lvl, name, skin, hair, gear, skr, load) => { const h = ST.addHero(cls, lvl, name, { skin, hair }); h.seenLvl = lvl; h.xp = Math.floor(ST.xpNeed(lvl) * 0.6); Object.assign(h.gear, gear); h.done = lvl * 4; h.skr = skr; if (load) h.load = load; return h; };
    mk('guardian', 18, 'Brannock', 0, 2, { w: 'w4a', a: 'a4a', t: 't3b' }, { wall: 4, bash: 5, shieldtoss: 3, taunt: 2, fortress: 2, titan: 1 }, ['bash', 'wall', 'fortress', 'titan']);
    mk('mage', 19, 'Pip', 1, 5, { w: 'w4b', a: 'a4c', t: 't4a' }, { ember: 5, frost: 4, firewall: 3, chain: 4, blizzard: 3, meteor: 2 }, ['ember', 'chain', 'blizzard', 'meteor']);
    mk('cleric', 17, 'Sela', 2, 1, { w: 'w3b', a: 'a3c', t: 't3a' }, { mend: 5, ward: 3, glow: 4, cleanse: 2, rekindle: 2, lightpillar: 2 }, ['mend', 'glow', 'rekindle', 'lightpillar']);
    mk('rogue', 16, 'Wren', 3, 0, { w: 'w3a', a: 'a3b', t: 't2c' }, { pilfer: 4, twin: 5, venom: 3, knifefan: 2, ambush: 1 });
    mk('ranger', 16, 'Tamsin', 4, 4, { w: 'w3c', a: 'a3b', t: 't2a' }, { aim: 5, volley: 4, snare: 2, mark: 3, ricochet: 2 });
    mk('berserker', 15, 'Hrodna', 2, 3, { w: 'w3a', a: 'a2a', t: 't2b' }, { roar: 3, cleave: 5, reckless: 3, bloodthirst: 1 });
    mk('bard', 14, 'Liriel', 1, 2, { w: 'w2b', a: 'a3b', t: 't1c' }, { quick: 4, hymn: 3, lull: 2, verse: 1 });
    mk('mage', 13, 'Odalys', 3, 3, { w: 'w3b', a: 'a2c', t: 't1a' }, { ember: 4, frost: 3, firewall: 2, chain: 1 });
    mk('shadow', 14, 'Kestrel', 0, 4, { w: 'w3a', a: 'a2b', t: '' }, { backstab: 4, vanish: 3, shadowstep: 2 });
    mk('alchemist', 12, 'Fenwick', 4, 1, { w: 'w2b', a: 'a2b', t: '' }, { firebomb: 3, acid: 3, tonic: 1 });
    Object.assign(S, { gold: 3480, rep: 640, potions: 6, horses: 2, inv: ['t1b', 'w2a', 'a2c', 'w3c', 't0c'], regSeen: 9 });
    Object.assign(S, { gift: { i: 5, last: DAG }, streak: { n: 23, last: DAG, best: 23, freeze: '' }, days: [DAG], sessions: 74, offer: 1, hardWin: true, nick: 'Merry Badger' });
    S.seen = { ...(S.seen || {}), guide: 99, shop11: 1, frost: 1, autoOn: 0, autoTip: 1, train: 1, hallDrag: 1, buildTip: 2, rullBetyg: 1, rullPaket: 1, decor: 1, curio: 99, upSeen: Object.keys(S.up).join(','), weekDone: 1 };
    S.stats = { ...S.stats, quests: 163, great: 71, fails: 9, boss: 34, frost: 14, dailyAll: 11, today: { d: DAG, n: 3 } };
    S.trophies = [...new Set(D.QUESTS.map((q) => q.kind))].slice(0, 9).concat(['escort']);
    for (const x of D.CURIOS) S.curios[x.id] = t - 864e5;
    S.cos = { banner: 'crimson', pet: 'fox' };
    S.torn = { best: 27, day: DAG, got: [], runs: 14 };
    // rullsamlingen: alla vanliga, de flesta sällsynta, ungefär hälften av de mycket sällsynta och fem legendariska.
    // Det hjältarna har tränat finns alltid med. Magikerns klass är hel (vimpeln).
    S.scrolls = {};
    const LEG = ['meteor', 'titan', 'starshot', 'angel', 'midnight'];
    D.CLS_ORDER.forEach((cls, ci) => R.classScrolls(cls).forEach((id, i) => {
      const ri = R.rarIx(id), tr = S.heroes.some((h) => h.skr[id]);
      const n = ri === 0 ? 1 + (ci + i) % 3 : ri === 1 ? ((ci * 3 + i) % 5 ? 1 + (ci + i) % 2 : 0) : ri === 2 ? (ci + i) % 2 : LEG.includes(id) ? 1 : 0;
      if (n || tr || cls === 'mage') S.scrolls[id] = Math.max(1, n);
    }));
    S.rull = { ...S.rull, nya: {}, first: 1, day: '', pity: 0, dup: 0, shop: { day: DAG, sold: [] }, album: Object.fromEntries(D.CLS_ORDER.filter(R.classDone).map((c) => [c, 1])), all: 0 };
    // dagens uppgifter är klara och alla prestationer sedda, så att ingen lapp eller prick täcker bilderna
    S.daily = { ...S.daily, done: (S.daily.list || []).slice(), bonus: true };
    S.ach = D.ACHS.filter((a) => MAL.achDone(a.id)).map((a) => a.id); S.seen.ach = S.ach.slice();
    S.board = { day: '', notes: [], refill: [] }; S.qn = 3;
    ST.refreshBoard();
    // i gillet: två vilar vid brasan efter ett uppdrag, en ligger i sjukstugan och två tränar
    const q0 = S.board.notes.find((x) => !x.chain && x.r === 2) || S.board.notes[0];
    S.parties.push({ id: String(t - 5 * MIN), q: { ...q0, id: 'vila1' }, heroes: [4, 5], guest: null, t0: t - 5 * MIN, t1: t + 14 * MIN, res: 'great', seed: 4711, paid: true });
    S.heroes[5].hurt = t + 9 * MIN;
    S.heroes[7].train = { id: 'blizzard', t0: t - 41 * MIN, t1: t + 34 * MIN, pl: 'library' };
    S.heroes[6].train = { id: 'verse', t0: t - 12 * MIN, t1: t + 21 * MIN, pl: 'music' };
    G.queue.length = 0; G.bark = null;
    ST.persist(); G.go('guild');
  }, DAG);
  await steg(1.5);
  const mapp = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  let n = 0;
  const bild = async (namn) => { n++; await pg.screenshot({ path: path.join(mapp, `${enh}-${namn}.png`) }); };
  const prov = async (namn) => { if (DBG) await pg.screenshot({ path: path.join(DBG, `${lang}-${enh}-${namn}.png`) }); };
  const ren = () => ev(() => { const { G } = window.__sh; G.queue.length = 0; G.modal = null; G.mdata = null; G.bark = null; });

  // ---------- 4: gillesalen, vid brasan där gruppen vilar ----------
  await ev(() => { window.__sh.G.hallTo('fire'); });
  if (DBG) { const d = await ev(() => { const { G } = window.__sh; return { url: G.hallStrip().toDataURL('image/png'), info: G.hallInfo() }; }); fs.writeFileSync(path.join(DBG, 'sal.png'), Buffer.from(d.url.split(',')[1], 'base64')); fs.writeFileSync(path.join(DBG, 'sal.json'), JSON.stringify(d.info)); }
  await steg(1);
  // på telefonen dras salen en bit åt höger med fingret, så att våningssängarna där gruppen sover kommer med
  const drag = await ev(() => { const { G, V } = window.__sh, r = G.rects.hall, b = document.getElementById('game').getBoundingClientRect(), k = b.width / V.W; return V.W < 300 && r ? { x: b.left + (r.x + r.w * 0.45) * k, y: b.top + (r.y + r.h * 0.45) * k, dx: 42 * k } : null; });
  if (drag) { await pg.mouse.move(drag.x, drag.y); await pg.mouse.down(); await steg(0.05); for (let i = 1; i <= 14; i++) { await pg.mouse.move(drag.x + drag.dx * i / 14, drag.y); await steg(0.05); } await steg(0.4); await pg.mouse.up(); }
  await steg(2.5);
  await bild('4');

  // ---------- 2: Biblioteket på nivå 4, magikern lyckas ----------
  await ev(() => { const { G } = window.__sh; G.show('trainscene', { id: 8, force: { lvl: 3, v: 0 } }); });
  // scenen går i varv (läser, går fram, försöker, reagerar): vänta på reaktionen efter ett lyckat försök
  let lyckad = false;
  for (let k = 0; k < 400 && !lyckad; k++) {
    await steg(0.1);
    const st = await ev(() => { const s = window.__sh.G.mdata?.st; return s ? { ph: s.ph, t: s.t, dur: s.dur, lvl: s.lvl } : null; });
    if (DBG && st && k % 3 === 0) await prov(`trn-${String(k).padStart(3, '0')}-${st.ph}`);
    if (st && st.ph === 'react' && st.t >= Math.min(0.5, st.dur * 0.4)) lyckad = true;
  }
  if (!lyckad) F('träningen kom aldrig till det lyckade försöket');
  await bild('2');

  // ---------- 3: rullalbumet med en Legendary vald ----------
  await ren();
  await ev(() => { const { G } = window.__sh; G.show('album', { sel: 'meteor' }); });
  await steg(0.6);
  await bild('3');

  // ---------- 6: kartan med tornet och veckans boss ----------
  await ren();
  await ev(() => { const { G } = window.__sh; G.mapPage = null; G.go('map'); });
  await steg(1.6);
  await bild('6');

  // ---------- 1 och 5: striden. Magikern, väktaren och prästen på ett femstjärnigt uppdrag ----------
  const lage = () => ev(() => { const B = window.__sh.S.battle, T = window.__tl; if (!B) return 'ingen'; if (B.over) return 'slut'; const u = B.units.find((x) => x.id === B.cur); return T.idle && u?.side === 'h' ? 'tur' : 'vanta'; });
  const tur = async (max = 30) => { for (let k = 0; k < max * 10; k++) { await steg(0.1); const l = await lage(); if (l === 'tur') { await steg(1.6); return true; } if (l !== 'vanta') return false; } return false; };
  const val = await ev(async (REG) => {
    const { S, ST, G } = window.__sh, D = await import('/js/data.js'), BT = await import('/js/battle.js');
    window.__tl = {};
    // lappen: den där den största svärmen har flest monster som är svaga mot eld och inget som står emot (Meteor är eld)
    const poang = (q) => { const w = BT.plan(q).slice(1, -1).sort((a, b) => b.length - a.length)[0] || []; return w.length * 4 + q.r + w.reduce((a, m) => a + (D.MONSTERS[m].weak === 'fire' ? 3 : D.MONSTERS[m].res === 'fire' ? -10 : 0), 0); };
    // Gloomfen först: där står tre av fyra monster nedanför bandet med hjältens bild. REG=<område> provar ett annat.
    let kand = S.board.notes.filter((x) => !x.chain && x.r === +REG); if (!kand.length) kand = S.board.notes.filter((x) => !x.chain && x.r >= 1);
    kand.forEach((x) => { x.d = 5; });
    const q = kand.sort((a, b) => poang(b) - poang(a))[0];
    ST.startBattle(q, [2, 1, 3], null); G.go('battle');
    // verktygets hjälpare: alla hjältar friska och med full kraft, en av dem får turen
    window.__sb = {
      frisk(id) { const B = S.battle; for (const u of B.units) if (u.side === 'h') { u.ko = false; u.hp = u.mhp; u.mp = u.mmp; u.used = {}; } if (id) B.cur = id; },
      // hoppa fram: svärmen som står här faller för en kedjeblixt, och nästa blir svärm nummer w
      hopp(w) { const B = S.battle; B.wave = w - 1; for (const u of B.units) if (u.side === 'm' && !u.ko) u.hp = 1; this.frisk('h2'); window.__tl.cmd({ k: 'skill', id: 'chain' }); },
      // svärmen med flest monster före bossen
      storst() { const B = S.battle; let b = 1; for (let i = 1; i < B.waves.length - 1; i++) if (B.waves[i].length > B.waves[b].length) b = i; return b; },
    };
    return kand.map((x) => x.r + ':' + poang(x) + ':' + BT.plan(x).slice(1, -1).sort((a, b) => b.length - a.length)[0].join('+')).join('  ');
  }, process.env.REG || '1');
  if (DBG) console.log(val);
  if (!(await tur())) F('striden kom aldrig i gång');
  await ev(() => window.__sb.hopp(window.__sb.storst()));
  if (!(await tur())) F('den stora svärmen kom aldrig');
  // Meteor på monstret i mitten. Monstren tål smällen, annars räknar striden redan fram nästa svärm i rubriken.
  await ev(() => { const B = window.__sh.S.battle, ms = B.units.filter((u) => u.side === 'm' && !u.ko); for (const m of ms) m.hp = m.mhp = m.mhp * 30; window.__sb.frisk('h2'); window.__tl.cmd({ k: 'skill', id: 'meteor', tgt: ms[Math.floor(ms.length / 2)].id }); });
  await steg(T_CUT);
  await bild('1');
  if (DBG) { let t = T_CUT; for (let i = 0; i < 26; i++) { await steg(0.08); t += 0.08; await prov(`meteor-${t.toFixed(2)}`); } }
  await steg(4);
  // bossen: sista svärmen, och sedan faller den
  if (await tur()) {
    await ev(() => { const B = window.__sh.S.battle; window.__sb.hopp(B.waves.length - 1); });
    if (!(await tur())) F('bossen kom aldrig');
    // rullen i kistan görs till en Legendary, så att bilden visar det bästa som kan hända. Föremålet visas inte: dess
    // namn hamnar bakom skylten «Seger!» när kistan står till vänster (anmält som fel i spelet, ändras inte här)
    await ev(() => {
      const { S, G } = window.__sh, B = S.battle, f0 = G.chestScroll;
      G.chestScroll = (ch, e) => { e.scroll = { id: 'starshot', rar: 'legendary', dup: false, src: 'chest' }; e.item = null; e.potion = 0; f0?.(ch, e); };
      for (const u of B.units) if (u.side === 'm' && !u.ko) u.hp = 1;
      window.__sb.frisk('h2'); window.__tl.cmd({ k: 'skill', id: 'chain' });
    });
    let kista = false;
    for (let k = 0; k < 150 && !kista; k++) { await steg(0.1); kista = await ev(() => !!window.__sh.G.rects.chest); }
    if (!kista) F('kistan kom aldrig');
    await steg(0.4);
    await tapR('chest');
    if (DBG) { let t = 0; for (let i = 0; i < 12; i++) { await steg(0.25); t += 0.25; await prov(`kista-${t.toFixed(2)}`); } }
    else await steg(T_KISTA);
    await bild('5');
  } else F('striden tog slut före bossen');
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
process.exit(fel.length ? 1 : 0);
