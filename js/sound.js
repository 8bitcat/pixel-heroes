// Ljudet. Effekterna i audio/sfx är inspelade CC0-ljud ur ljudbiblioteket (tools/effekter.py, valen i BESLUT.md 17 dec).
// Musiken i audio/music görs av vår lokala AI (gpu:45). Saknas en fil (404) spelas en enkel syntton i stället, så att
// varje tryck alltid hörs. Medan en fil fortfarande laddas spelas den när den kommit, inte syntljudet.
import { VAR } from './ljudvar.js';
const KEY = 'pixelheroes.ljud';
const S = (() => { try { return { music: true, sfx: true, amb: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true, amb: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music, ambOn = () => S.amb;

let ac = null, master = null, musicGain = null, ambGain = null, glideGain = null, miljoBus = null;
const bufs = new Map(), missing = new Set();
const SFX = ['tap', 'oppna', 'stang', 'fel', 'hit', 'zap', 'arrow', 'blip', 'note_tear', 'door', 'coins', 'chest', 'depart', 'return', 'levelup', 'equip', 'fail', 'success', 'unlock', 'buy', 'gift', 'board_new', 'quill', 'heal', 'bark_knight', 'bark_witch', 'bark_thief', 'bark_archer', 'bark_priest', 'bark_smith'];
// De nya AI-effekterna (D:\GamesProjects\ai-ljud\ph_lista.json). Carl väljer på valsidan vilka som läggs in, så en del
// av filerna kan saknas. Saknas en fil (404) spelas reserven i ALT med samma styrka och fart, och först om även den
// saknas syntljudet. Ett ställe som hade ljud förut blir alltså aldrig tyst.
const ALT = {
  crit: 'hit', block: 'equip', miss: 'arrow', bolt: 'arrow', shout: 'hit', monster_hit: 'hit', monster_die: 'hit', boss_roar: 'hit', hero_down: 'hit', combo: 'coins',
  fire: 'zap', ice: 'zap', holy: 'zap', poison: 'zap', thunder: 'zap', water: 'zap', shadow: 'arrow', explosion: 'hit', trap: 'equip', gears: 'equip', chain: 'arrow', song: 'zap', buff: 'heal',
  // hjältarnas rop: spelet ropar 'bark_' + klassen (main.js), filerna från förr heter efter de gamla klassnamnen
  bark_guardian: 'bark_knight', bark_mage: 'bark_witch', bark_cleric: 'bark_priest', bark_rogue: 'bark_thief', bark_ranger: 'bark_archer', bark_tinker: 'bark_smith',
  bark_berserker: 'bark_knight', bark_bard: 'bark_archer', bark_alchemist: 'bark_witch', bark_harpooner: 'bark_smith', bark_shadow: 'bark_thief',
  scroll_open: 'note_tear', rar_common: 'coins', rar_rare: 'gift', rar_epic: 'gift', rar_legendary: 'unlock', skill_up: 'levelup', train: 'hit', build: 'levelup', page: 'note_tear',
};
SFX.push(...Object.keys(ALT));
// rullens sällsynthet (traning.js RARITY) → fyndets ljud
export const rarLjud = (rar) => ({ rare: 'rar_rare', vrare: 'rar_epic', legendary: 'rar_legendary' })[rar] || 'rar_common';
const MUSIC = ['hall', 'vale', 'mistwood', 'saltcoast', 'ashpeaks'];

function ctxOk() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = 0; ambGain.connect(ac.destination);
      glideGain = ac.createGain(); glideGain.gain.value = 0; glideGain.connect(ac.destination);
      miljoBus = ac.createGain(); miljoBus.gain.value = S.sfx && S.amb ? 1 : 0; miljoBus.connect(ac.destination);
    } catch { return false; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return true;
}
const laddar = new Map();   // filer som hämtas just nu: samma löfte till alla som frågar
function loadBuf(path) {
  if (bufs.has(path)) return Promise.resolve(bufs.get(path));
  if (missing.has(path)) return Promise.resolve(null);
  if (!laddar.has(path)) laddar.set(path, hamta(path).finally(() => laddar.delete(path)));
  return laddar.get(path);
}
async function hamta(path) {
  try {
    const r = await fetch(path);
    // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
    if ((!r.ok && r.status !== 0)) throw 0;
    const b = await ac.decodeAudioData(await r.arrayBuffer());
    bufs.set(path, b);
    if ((path === 'audio/sfx/tap.m4a' || path === 'audio/sfx/tap_1.m4a') && lager.size) miljo(miljoVill);   // AI-effekterna kom: miljön till sin vanliga nivå
    return b;
  } catch { missing.add(path); return null; }
}
// Varianterna (Carl 19 dec: «lägg på alla ljudeffekterna som du har och cirkla mellan dem»): ett ljud med varianter i
// js/ljudvar.js spelas i tur och ordning, audio/sfx/<namn>_1.m4a, _2, _3 … Vid start laddas bara den första av varje,
// resten första gången ljudet hörs, så att minnet inte fylls av ljud som aldrig spelas. Saknas alla varianter spelas
// den vanliga filen <namn>.m4a och sedan reserverna som förut.
const vp = (n, k) => `audio/sfx/${n}_${k}.m4a`, rund = new Map();
const allaBorta = (n) => { for (let k = 1; k <= VAR[n]; k++) if (!missing.has(vp(n, k))) return false; return true; };
// dödsljudet för ett monster (md_<typ>, ett eget per monster), för en berättelseboss grundmonstrets, annars det allmänna
export const dodsljud = (typ, bas) => (VAR['md_' + typ] ? 'md_' + typ : VAR['md_' + bas] ? 'md_' + bas : 'monster_die');   // bas: berättelsebossens grundmonster
export function preload() {
  if (!ctxOk()) return;
  for (const n of SFX) loadBuf(VAR[n] ? vp(n, 1) : `audio/sfx/${n}.m4a`);
  for (const n in VAR) if (!SFX.includes(n)) loadBuf(vp(n, 1));
}

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  tap: ['square', [900], 0.025, 0.035], oppna: ['triangle', [392, 523], 0.05, 0.06], stang: ['triangle', [523, 392], 0.05, 0.06], fel: ['square', [150, 120], 0.08, 0.05],
  note_tear: ['sawtooth', [1800, 0, 1200], 0.03, 0.03], door: ['square', [110, 90, 130], 0.08, 0.05], coins: ['square', [1568, 2093, 1760], 0.04, 0.05], chest: ['triangle', [392, 523, 784, 1047], 0.07, 0.09],
  depart: ['triangle', [330, 440, 554, 659], 0.07, 0.08], return: ['triangle', [523, 659, 784, 1047], 0.08, 0.09], levelup: ['sine', [784, 988, 1175, 1568], 0.08, 0.1], equip: ['square', [660, 440], 0.04, 0.05],
  fail: ['triangle', [392, 349, 311, 262], 0.12, 0.07], success: ['triangle', [523, 659, 784, 1047, 1319], 0.09, 0.1], unlock: ['sine', [523, 784, 1047, 1568, 2093], 0.1, 0.1], buy: ['triangle', [1047, 1319, 1568], 0.08, 0.09],
  gift: ['triangle', [523, 784, 1047, 1568], 0.08, 0.1], board_new: ['square', [220, 0, 220], 0.03, 0.05], quill: ['sawtooth', [3000, 0, 2600], 0.015, 0.012], heal: ['sine', [440, 660, 880], 0.07, 0.07],
  bark_knight: ['square', [180, 150], 0.08, 0.05], bark_witch: ['sine', [500, 400, 300], 0.1, 0.05], bark_thief: ['square', [600, 700, 600], 0.05, 0.04], bark_archer: ['sine', [1200, 1600], 0.07, 0.05], bark_priest: ['sine', [330, 392], 0.15, 0.05], bark_smith: ['square', [140, 0, 140], 0.06, 0.06],
};
SYN.klick = SYN.tap;
// striden: slag, trolldom, pil (reserv om filerna saknas)
SYN.hit = ['square', [220, 140], 0.04, 0.03]; SYN.zap = ['triangle', [880, 1320, 1760], 0.03, 0.035]; SYN.arrow = ['sawtooth', [1400, 700], 0.02, 0.03];
function synth(name, vol) {
  const d = SYN[name]; if (!d) return;
  const [type, freqs, len, gain] = d;
  freqs.forEach((f, i) => {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t0 + len * 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + len * 2);
  });
}
// samma effekt tätare än så här spelas inte igen (quill anropas varje bildruta medan sagan skrivs fram)
const GAP = {
  quill: 110, tap: 40, hit: 60, zap: 60, arrow: 60,
  crit: 60, block: 60, miss: 60, bolt: 60, shout: 120, monster_hit: 90, monster_die: 60, boss_roar: 400, hero_down: 60, combo: 120,
  fire: 80, ice: 80, holy: 80, poison: 60, thunder: 60, water: 80, shadow: 60, explosion: 60, trap: 60, gears: 60, chain: 60, song: 80, buff: 60,
  scroll_open: 150, rar_common: 150, rar_rare: 150, rar_epic: 150, rar_legendary: 150, skill_up: 150, train: 60, build: 150, page: 80,
}, senast = new Map();
// små tonhöjdsskillnader så att täta effekter inte låter som samma inspelning om och om igen
const VARIERA = {
  tap: 0.06, quill: 0.12, hit: 0.08, zap: 0.06, arrow: 0.08, coins: 0.05, equip: 0.05, bark_smith: 0.04,
  crit: 0.05, block: 0.06, miss: 0.08, bolt: 0.06, monster_hit: 0.1, monster_die: 0.06, hero_down: 0.04,
  fire: 0.05, ice: 0.05, holy: 0.03, poison: 0.06, thunder: 0.05, water: 0.05, shadow: 0.06, explosion: 0.06, trap: 0.05, gears: 0.05, chain: 0.06, train: 0.08, page: 0.08,
};
const spelat = [];   // de senaste effekterna som hördes (proven läser dem via _sound)
function spela(b, vol, rate) {
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(master); src.start();
}
const logga = (namn, fil, vol, rate, v) => { spelat.push({ namn, fil, vol, rate: +rate.toFixed(3), ...(v ? { v } : {}) }); if (spelat.length > 40) spelat.shift(); };
// play(namn, styrka, fart, reservfart, reserv):
//   reservfart = farten om reservljudet spelas (standard samma som fart). Ett ställe som förut spelade t.ex. zap med
//   fart 0,4 kan på så sätt spela den nya filen i normal fart, men låta exakt som förut när filen saknas.
//   reserv = ett annat reservljud än ALT[namn] för just det här stället (det ljud som spelades här förut),
//   eller null när ljudet bara läggs ovanpå ett annat som redan hörs (då blir det tyst om filen saknas).
export function play(name, vol = 1, rate = 1, ar = rate, an = ALT[name]) {
  if (!S.sfx || !ctxOk()) return;
  if (name === 'klick') name = 'tap';
  const now = performance.now();
  if (now - (senast.get(name) || -1e9) < (GAP[name] || 25)) return;
  senast.set(name, now);
  const v = VARIERA[name] ? 1 + (Math.random() * 2 - 1) * VARIERA[name] : 1;
  const kedja = [name];
  for (let n = an; n && !kedja.includes(n); n = ALT[n]) kedja.push(n);
  const ut = (n, b, k) => {
    if (n !== name) {   // reserven: hördes samma ljud alldeles nyss (slaget som spelades samtidigt) läggs det inte ovanpå
      const t = performance.now();
      if (t - (senast.get(n) || -1e9) < (GAP[n] || 25)) return;
      senast.set(n, t);
    }
    const r = (n === name ? rate : ar) * v;
    spela(b, vol, r); logga(name, n, vol, r, k);
  };
  const steg = (i) => {
    if (i >= kedja.length) { const s = kedja.find((n) => SYN[n]); if (s) { synth(s, vol); logga(name, 'synt:' + s, vol, 1); } return; }
    const n = kedja[i];
    if (VAR[n] && !allaBorta(n)) {   // nästa variant i tur; är den inte laddad än tas nästa som är det
      const k = VAR[n], s0 = rund.get(n) || 0;
      for (let j = 1; j <= k; j++) loadBuf(vp(n, j));
      for (let j = 0; j < k; j++) { const bv = bufs.get(vp(n, (s0 + j) % k + 1)); if (bv) { rund.set(n, (s0 + j + 1) % k); ut(n, bv, (s0 + j) % k + 1); return; } }
      // ingen variant laddad än (första gången): spela den som kommer först, om det går fort
      Promise.race(Array.from({ length: k }, (_, j) => loadBuf(vp(n, j + 1)).then((bv) => bv || new Promise(() => {}))))
        .then(() => { if (performance.now() - now < 350) steg(i); });
      Promise.all(Array.from({ length: k }, (_, j) => loadBuf(vp(n, j + 1)))).then(() => { if (allaBorta(n)) steg(i); });
      return;
    }
    const path = `audio/sfx/${n}.m4a`, b = bufs.get(path);
    if (b) { ut(n, b); return; }
    if (missing.has(path)) { steg(i + 1); return; }
    // filen laddas fortfarande (första trycket): spela den när den kommit, om det går fort, annars nästa reserv vid 404
    loadBuf(path).then((b2) => { if (b2) { if (performance.now() - now < 350) ut(n, b2); } else steg(i + 1); });
  };
  steg(0);
}
// figurens röst när texten skrivs fram: en kort stavelse ur en röst (audio/sfx/blip.m4a) i figurens tonläge, med
// slumpad tonhöjd så att det blir ett mjukt mummel. Syntljud bara om filen saknas.
let lastBlip = 0;
export function blip(pitch = 'mellan') {
  if (!S.sfx || !ctxOk()) return;
  const now = performance.now();
  if (now - lastBlip < 70) return;
  if (VAR.blip && now - lastBlip > 600) rund.set('blip', ((rund.get('blip') || 0) + 1) % VAR.blip);   // ny replik: nästa röst
  lastBlip = now;
  const vb = VAR.blip && bufs.get(vp('blip', (rund.get('blip') || 0) + 1));
  if (VAR.blip && !vb) for (let k = 1; k <= VAR.blip; k++) loadBuf(vp('blip', k));
  const b = vb || bufs.get('audio/sfx/blip.m4a');
  if (!b && VAR.blip && !allaBorta('blip')) return;   // rösterna laddas fortfarande: hellre tyst än den gamla rösten
  if (b) { spela(b, 0.8, (({ lag: 0.75, mellan: 1, hog: 1.3 })[pitch] || 1) * (0.88 + Math.random() * 0.24)); return; }
  if (!missing.has('audio/sfx/blip.m4a')) { loadBuf('audio/sfx/blip.m4a'); return; }
  const f = ({ lag: 150, mellan: 250, hog: 380 })[pitch] || 250;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
  o.type = 'triangle'; o.frequency.value = f * (0.9 + Math.random() * 0.25);
  g.gain.setValueAtTime(0.028, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.06);
}

// musik och bakgrundsljud: en slinga i taget av varje, mjuk övergång
const loops = { music: { name: null, src: null, gain: () => musicGain, vol: 0.34 }, amb: { name: null, src: null, gain: () => ambGain, vol: 0.3 }, glide: { name: null, src: null, gain: () => glideGain, vol: 0.5 } };
async function setLoop(kind, name, path, alt) {
  const L = loops[kind];
  if (L.name === name) return;
  L.name = name;
  if (!ctxOk()) return;
  const g = L.gain(), t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25);
  const old = L.src; L.src = null;
  if (old) setTimeout(() => { try { old.stop(); } catch { /* ok */ } }, 900);
  if (!name) return;
  const b = (await loadBuf(path)) || (alt ? await loadBuf(alt) : null);
  if (!b || L.name !== name) return;
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g);
  src.start(ac.currentTime + (kind === 'glide' ? 0 : 0.6)); L.src = src;
  const on = kind === 'music' ? S.music : S.sfx;
  g.gain.setTargetAtTime(on ? L.vol : 0, ac.currentTime + (kind === 'glide' ? 0.02 : 0.6), kind === 'glide' ? 0.08 : 0.5);
}
// en låt som inte finns än (t.ex. frostfell före AI-ljudet) spelar en närliggande
const MUSIC_ALT = { frostfell: 'ashpeaks' };
export const music = (name) => setLoop('music', name, `audio/music/${name}.m4a`, MUSIC_ALT[name] && `audio/music/${MUSIC_ALT[name]}.m4a`);
export const ambience = (name) => setLoop('amb', name, `audio/sfx/${name}.m4a`);
// stenens glid: en slinga som går medan stenen rör sig
export function loopOn(name, vol = 0.5) { loops.glide.vol = vol; setLoop('glide', name, `audio/sfx/${name}.m4a`); }
export function loopOff() { setLoop('glide', null, null); }
export function setMusic(on) { S.music = !!on; persist(); if (ac) musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); }
export function setSfx(on) { S.sfx = !!on; persist(); miljoOnOff(); if (ac) { ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); glideGain.gain.setTargetAtTime(on && loops.glide.src ? loops.glide.vol : 0, ac.currentTime, 0.1); } }

// ---------- miljöljudet (slingorna Carl godkände 16 dec, BESLUT.md 2026-12-17) ----------
// Flera lager samtidigt (brasan + värdshuset i salen, landsbygden + branden i uppdragsvyn). miljo({namn: andel})
// tonar in lagren som nämns (2 s), tonar ut de andra (1,5 s) och ändrar nivån mjukt på de som redan spelar.
// Filerna är -23 LUFS (tools/miljoljud.mjs). Nivån = andel × MILJO (AI-effekterna finns) eller MILJO_SYNT (bara
// syntljud, som är 10–20 dB svagare). Uppmätt med tools/miljo-niva.mjs: miljön ska ligga 10–14 dB under effekterna.
// Saknas en fil (t.ex. Sonniss-slingorna i webbläsaren, de finns bara i App Store-bygget) blir det tyst, utan syntljud.
// Miljöljudet har en egen av-knapp (Mer → Miljöljud) och tystnar också när Ljud är av.
export const MILJO = { brasa: 0.3, tavern: 0.15, landsbygd: 0.17, brand: 0.17 };            // 17 dec, med effektfilerna
export const MILJO_SYNT = { brasa: 0.08, tavern: 0.04, landsbygd: 0.034, brand: 0.028 };   // 17 dec: salen −12, striden −10 dB
const aiFx = () => bufs.has('audio/sfx/tap.m4a');
export const miljoNiva = (n, ai = aiFx()) => (ai ? MILJO : MILJO_SYNT)[n] || 0;
// Kandidater i tur och ordning. Sonniss-filer (s: 1) får inte ligga på webben/i självuppdateringen: de läses först ur
// appens egna filer (tillägget Miljo, res/miljo i app-skalet, från nästa App Store-bygge), sedan ur audio/amb/ (finns i
// 1.1 bygge 4:s inbyggda paket) och annars spelas CC0-reserven, så att en självuppdatering ger CC0-ljud och inte tystnad.
const MILJO_FIL = {
  brasa: [{ f: 'brasa_oppen_spis' }], tavern: [{ f: 'tavern_medeltid' }],
  landsbygd: [{ f: 'landsbygd_gok', s: 1 }, { f: 'bondgard_djur' }], brand: [{ f: 'brand_stor', s: 1 }, { f: 'lagereld' }],
};
let miljoSokvag;   // undefined = inte frågat än, null = tillägget finns inte
async function appFil(f) {
  if (miljoSokvag === undefined) {
    miljoSokvag = null;
    try { const M = window.Capacitor?.Plugins?.Miljo; if (M?.sokvag) { const r = await M.sokvag(); if (r?.sokvag) miljoSokvag = String(r.sokvag).replace(/\/?$/, '/'); } } catch { /* ok */ }
  }
  return miljoSokvag ? window.Capacitor.convertFileSrc('file://' + miljoSokvag + f + '.m4a') : null;
}
async function miljoBuf(n) {
  for (const k of MILJO_FIL[n] || []) {
    const app = k.s ? await appFil(k.f) : null;
    for (const u of [app, `audio/amb/${k.f}.m4a`]) { const b = u && await loadBuf(u); if (b) return [b, u]; }
  }
  return [null, null];
}
const lager = new Map();   // namn → { src, g, vol }
let miljoVill = {};
function miljoOnOff() { if (miljoBus) miljoBus.gain.setTargetAtTime(S.sfx && S.amb ? 1 : 0, ac.currentTime, 0.25); }
export function miljo(andel = {}) {
  miljoVill = andel;
  if (!ac) return;      // före första trycket: unlock() spelar det som önskats
  const t = ac.currentTime, vill = Object.fromEntries(Object.entries(andel).map(([n, k]) => [n, +(miljoNiva(n) * k).toFixed(4)]));
  for (const [n, L] of lager) {
    if (vill[n] > 0) continue;
    lager.delete(n);
    L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(0, t + 1.5);
    setTimeout(() => { try { L.src?.stop(); L.g.disconnect(); } catch { /* ok */ } }, 1700);
  }
  for (const [n, vol] of Object.entries(vill)) {
    if (!(vol > 0) || !MILJO_FIL[n]) continue;
    const L = lager.get(n);
    if (L) {
      if (Math.abs(L.vol - vol) > 0.001) { L.vol = vol; if (L.src) { L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(vol, t + 1.5); } }
      continue;
    }
    const nytt = { src: null, g: ac.createGain(), vol };
    nytt.g.gain.value = 0; nytt.g.connect(miljoBus);
    lager.set(n, nytt);
    miljoBuf(n).then(([b, fil]) => {
      if (!b || lager.get(n) !== nytt) { if (!b) lager.delete(n); return; }
      const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(nytt.g);
      const t0 = ac.currentTime + 0.05;
      src.start(t0, Math.random() * b.duration * 0.8);   // olika startläge, så att samma ställe inte hörs varje gång
      nytt.src = src; nytt.fil = fil;
      nytt.g.gain.setValueAtTime(0, t0); nytt.g.gain.linearRampToValueAtTime(nytt.vol, t0 + 2);
    });
  }
}
export function setAmb(on) { S.amb = !!on; persist(); miljoOnOff(); }
export const _miljo = () => ({ bus: miljoBus ? miljoBus.gain.value : null, lager: [...lager].map(([n, L]) => ({ n, vol: L.vol, gain: L.g.gain.value, spelar: !!L.src, fil: L.fil })) });

// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) { preload(); miljo(miljoVill); } }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export const _sound = { SFX, ALT, MUSIC, SYN, bufs, missing, spelat };
