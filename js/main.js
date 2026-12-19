// Pixel Heroes – start, huvudloop och spelets flöde: lapp → grupp → resan → kistan → berättelsen → (notisfrågan,
// startgillet, betygsfrågan) i tur och ordning, aldrig mitt i ett val.
import { cv, ctx, resize, V } from './gfx.js';
import { initInput, begin, end, MBOX } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import {
  S, isNew, persist, markDay, markSession, touch, bumpStreak, owns, today, ensureStart, refreshBoard,
  partiesOut, useHorse, canHurry, heroById, streakNow, topRegion, nick, skip, now, pending, setFestDates, festActive,
} from './state.js';
import { CLASSES, BARKS, ACHS, DAILY, FROST, QUESTS } from './data.js';
import { checkAch } from './mal.js';
import { gcStart, gcCheck } from './gamecenter.js';
import { drawScreen, drawCoins, productName, TOP, TABS } from './screens.js';
import * as ST from './state.js';
import { drawModal, drawTips, tipStep } from './modals.js';
import './strid.js';
import './traningsvy.js';
import './sal.js';
import './glod.js';
import { tickTraining } from './traning.js';
import './rullar.js';
import './rullvy.js';
import './vagvy.js';   // hjältens väg och berättelser (s209, s210)
import './tornvy.js';
import './gillenytt.js';
import './rullfynd.js';
import './smedja.js';
import './bandvy.js';
import './bestiarium.js';
import './expvy.js';     // expeditionerna (rapporten s203)
import './gatavy.js';    // dagens taktikgåta (rapporten s204)
import './festvy.js';    // de fyra festerna (rapporten s208)
import { fetchGifts } from './rullgava.js';
import { packText, packPending } from './paket.js';
import { unlock, music, play, miljo } from './sound.js';
import { startShop, shopTick, secondChance } from './shop.js';
import { startNotify, canAsk, tellServer } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareGame, loadMore } from './flerspel.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP, SERVER } from './config.js';

try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
// fel skickas av stats8.js själv (version 2, rapporten p202): text och fil:rad, högst fem per dag
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.screen = 'guild';
G.tellServer = () => tellServer();
G.invite = async () => {
  const k = vanner.kod();
  if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; }
  G.st8('bjud_in');
  await shareGame(k);
};
// låna ut en hjälte till kompisarna (en åt gången)
G.setLend = (id) => {
  S.lend = id || 0; persist();
  const h = id ? heroById(id) : null;
  vanner.lana(h ? { namn: h.name, klass: h.cls, niva: h.lvl } : null);
  if (h) { say1(L(['{0} is now on loan to your friends.', '{0} är nu utlånad till dina vänner.'], h.name)); G.st8('lana_ut'); }
};
G.onSent = (B) => { tipStep(2); G.st8('strid_start'); if (B?.q?.mode) G.st8('strid_start_' + B.q.mode); };
// Mästarens timglas: ett sparat timglas används direkt, annars visas köpet
G.hurry = () => {
  if (!canHurry()) return;
  if (S.horses > 0) { if (useHorse()) { play('return'); refreshBoard(); if (G.modal === 'party' || G.modal === 'trainscene') G.close(); say1(L(['The Master’s Hourglass turns: everyone is home and all training is done!', 'Mästarens timglas vänds: alla är hemma och all träning är klar!'])); G.st8('hast_anvand'); } return; }
  if (G.modal) G.swap('horses'); else G.show('horses');   // ovanpå gruppens eller träningens ruta
};
// striden är slut: belöningen och berättelsen visas
G.onBattleDone = (e) => {
  if (e.mode) { G.onModeDone?.(e); return; }   // tornet och veckans boss har sina egna rutor (js/tornvy.js)
  // en rulle ur kistan: delningsrutan, betygsfrågan och startpaketet (js/rullfynd.js) kommer när resultatet är stängt
  // (rapporten m204: förut ersatte de resultatet, och sviten, mätningen och repliken hoppades över)
  { const sc = [e?.scroll, e?.swarm?.scroll].filter(Boolean).sort((a, b) => (b.rar === 'legendary') - (a.rar === 'legendary'))[0]; G.scrollNext = sc ? { sc, hid: e.heroes && e.heroes[0] } : null; }
  const first = S.stats.quests === 1;
  play('chest');
  if (e.ups.length) setTimeout(() => play('levelup'), 900);
  G.show('result', { e });
  if (first) { G.st8('intro_klar'); if (e.res !== 'fail') G.st8('forsta_vinst'); }
  G.st8(e.res === 'great' ? 'uppdrag_storartat' : e.res === 'ok' ? 'uppdrag_klart' : 'uppdrag_misslyckat');
  // mätningen (rapporten p101): varje strid som tar slut, hur den slutade, och varje rulle ur en kista
  G.st8('strid_slut'); G.st8(e.fled ? 'strid_slut_flykt' : e.res === 'fail' ? 'strid_slut_forlust' : 'strid_slut_vinst');
  for (const sc of [e.scroll, e.swarm && e.swarm.scroll]) if (sc) { G.st8('rulle_hittad'); G.st8('rulle_hittad_' + sc.rar); }
  if (e.chainDone) G.st8('veckouppdrag_klart');
  if (e.curio) G.st8(e.curiosDone ? 'kuriosa_alla' : 'kuriosa');
  if (e.festN) G.st8('festlapp_' + Math.min(e.festN, 5));
  if (e.r === FROST) G.st8('frost_uppdrag');
  // en hjälte säger något i salen
  const h = heroById(e.heroes[0]);
  if (h && e.res !== 'fail') { const b = BARKS[h.cls]; G.nextBark = { id: h.id, cls: h.cls, msg: L(b[Math.floor(Math.random() * b.length)]) }; }
  // kompisens hjälte var med: tack till långivaren (10 % av guldet)
  const p = e;
  if (p.guest && e.res !== 'fail') vanner.tack({ kod: p.guest.kod, guld: Math.round(e.gold * 0.1), klass: p.guest.klass, namn: nick() });
  const st = bumpStreak(); markDay();
  G.lastStreak = st;
  vanner.rapportera({ dag: today(), stjarnor: Math.min(9, S.stats.today.n), tips: 0, ledtradar: S.stats.quests, streak: st.n, rang: Math.min(99, Math.floor(S.rep / 10)) });
  if ((S.seen.guide | 0) >= 2 && (S.seen.guide | 0) < 5) S.seen.guide = 5;
};
G.onBattleCmd = (cmd) => { if ((S.seen.guide | 0) === 2) tipStep(3); else if ((S.seen.guide | 0) === 3 && cmd.k === 'skill') tipStep(4); };
// efter berättelsen: notisfrågan, startgillet, betygsfrågan, svitens belöning
G.afterResult = (e) => {
  tipStep(6);
  const st = G.lastStreak || {}; G.lastStreak = null;
  if (G.nextBark) { G.bark = { ...G.nextBark, t: G.t + 0.4 }; const cls = G.nextBark.cls; G.nextBark = null; setTimeout(() => play('bark_' + cls, 0.7), 400); }
  if (st.milestone) { play('gift'); G.show('reward', { icon: 'star', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['The guild has sent out a party {0} days running. The town is talking about you!', 'Gillet har skickat ut en grupp {0} dagar i rad. Hela staden pratar om er!'], st.milestone) }); G.st8('svit_' + st.milestone); }
  { const sn = G.scrollNext; G.scrollNext = null; if (sn && G.scrollFound?.(sn.sc, sn.hid)) return; }   // rullens ruta efter resultatet (m204)
  if (S.stats.quests === 1 && canAsk()) { G.show('notis'); return; }
  if (S.sessions >= 3 && S.hardWin && !owns('startgille') && !owns('guldnyckel') && !S.offer) { S.offer = now(); persist(); G.show('offer'); G.st8('startgille_visad'); G.st8('erbjudande_visat'); return; }
  if (secondChance()) { G.show('offer', { why: 'igen' }); G.st8('startgille_visad_igen'); G.st8('erbjudande_visat'); return; }   // p208
  if (e?.res === 'great' && S.stats.great >= 3) happyMoment('storartat', S.days.length);
  else if (e?.chainDone) happyMoment('vecka', S.days.length);
  else if (e?.curiosDone) happyMoment('kuriosa', S.days.length);
};
// Lärlingens rullpaket: tackrutan visar vilka rullar det blev, en gång (köpet kan komma både från knappen och från StoreKits lyssnare)
G.packBought = () => { if (packPending()) G.onBought('larlingspaket'); };
G.onBought = (k) => {
  if (k === 'larlingspaket' && !packPending()) return;
  const icon = { guldnyckel: 'crown', askkarta: 'map', bord3: 'guild', startgille: 'gift', hastar: 'hourglass', frostkarta: 'map', lyktpaket: 'lantern', larlingspaket: 'scroll' }[k] || 'star';
  const extra = {
    guldnyckel: ['Every region is open and every victory gives double gold.', 'Alla områden är öppna och varje seger ger dubbelt guld.'],
    askkarta: ['The Cinder Wastes are open, and the Berserker Hrodna has joined the guild.', 'Sotödemarken är öppen, och bärsärken Hrodna har gått med i gillet.'],
    bord3: ['A third banner hangs in the hall. One more party can be on the road at once.', 'En tredje fana hänger i salen. En grupp till kan vara ute samtidigt.'],
    startgille: ['500 gold, 3 potions, the Rogue Wren and an extra banner are yours.', '500 guld, 3 drycker, skälmen Wren och en extra fana är dina.'],
    hastar: ['Tap «Done now» at a resting party or a training hero to turn it.', 'Tryck «Klar nu» vid en grupp som vilar eller en hjälte som tränar för att vända det.'],
    frostkarta: ['The Skyreach Ruins are open, and the Sky Bard Lio has joined the guild.', 'Himlaruinerna är öppna, och himlabarden Lio har gått med i gillet.'],
    lyktpaket: ['The Starry Night banner hangs over the fire and a Snow Owl has moved in.', 'Fanan Stjärnnatten hänger över brasan och en snöuggla har flyttat in.'],
  }[k];
  const pack = k === 'larlingspaket' ? packText() : '';
  G.show('reward', { icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) + (extra ? ' ' + L(extra) : '') + (pack ? ' ' + pack : '') });
};
const REG_MUSIC = ['vale', 'mistwood', 'saltcoast', 'ashpeaks', 'frostfell', 'ashpeaks'];
const musicFor = (s) => (s === 'map' ? REG_MUSIC[G.mapPage === 'frost' ? 4 : G.mapPage === 'glod' ? 5 : Math.max(0, Math.min(3, topRegion()))] : s === 'battle' ? REG_MUSIC[S.battle?.q.r | 0] : 'hall');
// miljöljudet (BESLUT.md 2026-12-17): brasan i salen hela tiden, värdshuset under den när hjältar är hemma (fler
// hemma = högre), landsbygden i uppdragsvyn i Björnbärsdalen och branden under «En brasa som skenat».
function miljoFor(s) {
  if (s === 'guild') {
    const hemma = ST.homeHeroes().length;
    return { brasa: 1, tavern: hemma ? +(0.4 + 0.6 * Math.min(hemma, 6) / 6).toFixed(2) : 0 };
  }
  if (s === 'battle') return (S.battle?.q.r | 0) === 0 ? { landsbygd: 0.6 } : {};
  return {};
}
let miljoNu = '';
function miljoTick() { const m = miljoFor(G.screen), k = JSON.stringify(m); if (k !== miljoNu) { miljoNu = k; miljo(m); } }
G.onScreen = (s) => {
  music(musicFor(s));
  miljoTick();
  if (G.lastScreen === 'shop' && s !== 'shop' && !S.seen.shop11) { S.seen.shop11 = 1; persist(); }
  G.lastScreen = s;
  if (s === 'heroes') tipStep(9);
  if (s === 'map') { tipStep(10); G.st8('karta_oppnad'); G.mapSeen?.(); }
  if (s === 'friends') G.st8('vanner_oppnad');
};
// tipset om lappen följer med när rutan öppnas
const show0 = G.show;
G.show = (m, d) => { show0(m, d); if (m === 'quest') tipStep(1); if (m === 'recruit' && (S.seen.guide | 0) === 6) tipStep(7); if (m === 'upgrades' && S.seen.buildTip === 1) { S.seen.buildTip = 2; persist(); } if (m === 'more') loadMore(); if (['daily', 'curios', 'decor', 'ach', 'fest', 'news'].includes(m)) G.st8('ruta_' + m); };
G.onMapPage = (pg) => { if (pg === 'glod') { if (!S.seen.glod) { S.seen.glod = 1; persist(); } G.st8('glod_kartsida'); music(REG_MUSIC[5]); } if (pg === 'frost') { if (!S.seen.frost) { S.seen.frost = 1; persist(); } G.st8('frost_kartsida'); music(REG_MUSIC[4]); } };

// 1.1: rutor och toast för det state.js och prestationerna har att säga (dagens uppgifter, nya prestationer)
// Under striden väntar de (rapporten a202: rutorna låg över «Seger!», vågskylten och genombrottets bildremsa) och
// visas en i taget när striden är slut, ovanpå resultatet.
let achT = 0, newsT = -9;
const newsQ = [];
const news = (snd, msg) => newsQ.push([snd, msg]);
function drainNews() {
  if (G.screen === 'battle') return;
  const guide = (S.seen.guide | 0) < 99, later = [];
  while (pending.length) {
    const n = pending.shift();
    if (guide && n.t === 'home') { later.push(n); continue; }
    if (n.t === 'daily') { news('coins', L(['Daily task done: {0} (+{1} gold)', 'Dagens uppgift klar: {0} (+{1} guld)'], L(DAILY[n.k].t), n.gold)); G.st8('daglig'); }
    if (n.t === 'home') { news('return', L(['Your first party is rested! Pick the next quest on the board.', 'Första gruppen har vilat klart! Välj nästa lapp på tavlan.'])); G.st8('forsta_hemma'); }
    if (n.t === 'album' || n.t === 'albumAll') newsQ.push([() => G.albumNews?.(n)]);   // rullalbumet (js/rullvy.js)
    if (n.t === 'dailyAll') { news('gift', L(['All three daily tasks done! +{0} gold and a potion', 'Alla tre dagens uppgifter klara! +{0} guld och en dryck'], n.gold)); G.st8('daglig_alla'); }
  }
  pending.push(...later);
  if (G.t - achT > 2 && !guide) {
    achT = G.t;
    const got = checkAch();
    if (got.length === 1) { const a = ACHS.find((x) => x.id === got[0].id); news('levelup', L(['Achievement: {0} (+{1} gold)', 'Prestation: {0} (+{1} guld)'], L(a.n), got[0].gold)); }
    else if (got.length > 1) news('levelup', L(['{0} achievements! +{1} gold', '{0} prestationer! +{1} guld'], got.length, got.reduce((t, g) => t + g.gold, 0)));
    if (got.length) { got.forEach((g) => G.st8('prestation_' + g.id)); gcCheck(); }
  }
  if (newsQ.length && G.t - newsT > 2.7) {   // en åt gången, var och en hinner läsas (toasten står 2,6 s)
    const [snd, msg] = newsQ.shift(); newsT = G.t;
    if (typeof snd === 'function') snd(); else { play(snd, snd === 'levelup' ? 0.7 : 1); say1(msg); }
  }
}
G.drainNews = drainNews;

// tackguld från kompisar som lånat min hjälte
async function thanks() {
  const t = await vanner.hamtaTack();
  if (!t || !(t.guld > 0)) return;
  S.gold += t.guld; persist();
  const who = (t.fran || []).map((f) => f.namn).filter(Boolean).slice(0, 2).join(', ');
  play('coins');
  say1(who ? L(['{0} sent {1} gold to thank you for your hero.', '{0} skickade {1} guld som tack för din hjälte.'], who, t.guld) : L(['Your friends sent {0} gold to thank you for your hero.', 'Dina vänner skickade {0} guld som tack för din hjälte.'], t.guld));
  G.st8('tack_mottaget');
}

// ---------- start ----------
let ready = false;
resize(); initInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { miljoNu = ''; miljoTick(); unlock(); if (ready) music(musicFor(G.screen)); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { markSession(); markDay(); refreshBoard(); thanks(); fetchGifts(); } else { touch(); persist(); } });

function boot() {
  ready = true;
  ensureStart(); refreshBoard();
  markSession(); markDay();
  startShop((k) => { if (k) G.onBought(k); });
  startNotify((djup) => { if (djup === 'handlare') G.shopTab = 'marknad'; if (G.modal !== 'result') G.go(djup === 'vanner' || djup === 'tack' ? 'friends' : djup === 'handlare' ? 'shop' : 'guild'); if (djup === 'tack') thanks(); });
  if (isNew) G.st8('intro_start');
  if (S.news !== '1.0') { S.news = '1.0'; persist(); }
  if (S.battle) G.go('battle');   // appen stängdes mitt i en strid: fortsätt där den var
  gcStart();
  // händelsens datum kan styras från servern (grundregel G4)
  fetch(SERVER + '/handelse', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) setFestDates(j); }).catch(() => {});
  fetch(SERVER + '/fester', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && Array.isArray(j.fester)) setFestDates(j); }).catch(() => {});   // alla fyra festerna (rapporten s208); utan svar gäller de inbyggda datumen
  if (festActive()) G.st8('fest_aktiv');
  thanks(); fetchGifts();
  loadMore();
  // djuplänk pixelheroes://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.go('friends'); } });
  } catch { /* ok */ }
  void streakNow; void CLASSES;
}
boot();

// ---------- övergångar (rapporten a108): rutan glider ut och flikarna glider i sidled, 120 ms ----------
// Förra bildrutan sparas. När en ruta stängs eller fliken byts ritas den sparade bilden en kort stund ovanpå den nya.
const GLID = 120, mk = () => { const k = document.createElement('canvas'); return [k, k.getContext('2d')]; };
const [snap, sctx] = mk(), [old, octx] = mk();
const UT = { modal: null, box: null, scr: null, tabx: 0, k: null, t0: 0, dir: 0 };
function glid(c) {
  const now = performance.now(), tab = G.rects['tab_' + G.screen];
  if (snap.width !== cv.width || snap.height !== cv.height) { for (const k of [snap, old]) { k.width = cv.width; k.height = cv.height; } UT.k = null; UT.modal = null; UT.scr = null; }
  const start = (k, dir = 0) => { octx.clearRect(0, 0, old.width, old.height); octx.drawImage(snap, 0, 0); UT.k = k; UT.t0 = now; UT.dir = dir; UT.b = UT.box; };
  if (UT.modal && !G.modal && UT.box) start('ruta');
  else if (!UT.modal && !G.modal && UT.scr && UT.scr !== G.screen && UT.tabx != null && tab) start('flik', Math.sign(tab.x - UT.tabx) || 1);
  const k = UT.k ? (now - UT.t0) / GLID : 1;
  if (k >= 1 || k < 0) UT.k = null;
  else if (UT.k === 'ruta') {   // rutan sjunker 12 bildpunkter och tonar ut i tre steg, slöjan släpper samtidigt
    const b = UT.b, a = k < 0.34 ? 1 : k < 0.67 ? 0.66 : 0.33, m = 24;
    c.fillStyle = `rgba(12,12,34,${(0.74 * a).toFixed(2)})`; c.fillRect(0, 0, V.W, V.H);
    c.save(); c.globalAlpha = a; c.drawImage(old, b.x - 6, b.y - m, b.w + 12, b.h + m + 8, b.x - 6, b.y - m + Math.round(k * k * 12), b.w + 12, b.h + m + 8); c.restore();
  } else if (UT.k === 'flik') {   // den nya fliken skjuter ut den gamla åt sidan (bara ytan mellan toppraden och flikraden)
    const y = V.top + TOP, h = V.H - V.bot - TABS - y, e = 1 - (1 - k) * (1 - k), dx = Math.round(e * V.W) * UT.dir;
    c.save(); c.beginPath(); c.rect(0, y, V.W, h); c.clip();
    c.drawImage(cv, 0, y, V.W, h, V.W * UT.dir - dx, y, V.W, h); c.drawImage(old, 0, y, V.W, h, -dx, y, V.W, h);
    c.restore();
  }
  if (!UT.k) { sctx.drawImage(cv, 0, 0); }
  UT.modal = G.modal; UT.box = G.modal ? { ...MBOX } : null; UT.scr = G.screen; UT.tabx = tab ? tab.x : null;
}

let last = performance.now(), boardT = 0, miljoT = 0;
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(t) {
  const dt = Math.min(0.1, (t - last) / 1000) * (window.__fart || FART); last = t; G.t += dt;
  if (G.t - boardT > 5) { boardT = G.t; refreshBoard(); }
  if (G.t - miljoT > 1) { miljoT = G.t; miljoTick(); }
  ctx.imageSmoothingEnabled = false;
  begin();
  tickTraining();
  G.expTick?.();
  drainNews();
  drawScreen(ctx, G.modal ? 0 : dt);
  if (G.modal) drawModal(ctx);
  glid(ctx);
  // under striden står guidens förklaring i stridspanelen (strid.js) och inte över monstrens liv (rapporten m102)
  // efter första rullen pekar guiden en gång på hjälten och den nya färdigheten (rapporten m205, js/rullfynd.js)
  if (!G.scrollTip?.(ctx) && !(G.screen === 'battle' && !G.modal && (S.seen.guide | 0) === 4 && !G.rects.cont)) drawTips(ctx);
  drawCoins(ctx, dt);
  drawToast(ctx);
  shopTick();   // mätningen: butik_oppnad med plats när ett köp visas (js/shop.js, p202)
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__sh = { G, S, V, ST, persist, skip, now, refreshBoard, get ready() { return ready; } };
