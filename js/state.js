// Sparläget (pixelheroes.save) och köpen (pixelheroes.kop, för sig så att inget i spelet kan ta bort ett köp).
// Här bor spelets regler: hjältarna, uppdragstavlan, grupperna på riktiga timers, chansen, bytet och berättelsen,
// rykte och områden, uppgraderingar, rekryter, marknaden, veckouppdraget, sviten och dagens gåva.
import { newBattle, setTutCheck, isBossType } from './battle.js';
import { festOn, festWindow, festOf, setFestList } from './fester.js';   // fyra fester om året (rapporten s208)
import { CLASSES, CLS_ORDER, REGIONS, QUESTS, CHAINS, ITEMS, ITEM, STORIES, NAMES, STARTERS, GIFTS, UPGRADES, NICK_A, NICK_B, FROST, CURIOS, CURIO_REWARD, BANNERS, PETS, DAILY, DAILY_GOLD, DAILY_BONUS, FEST, BOSS } from './data.js';

const KEY = 'pixelheroes.save', KOP_KEY = 'pixelheroes.kop';
const MIN = 60e3, H = 60 * MIN, DAY = 24 * H;
const fresh = () => ({
  v: 1, gold: 60, rep: 0, potions: 3, horses: 0, heroes: [], nextId: 1, inv: [], board: { day: '', notes: [], refill: [] },
  parties: [], log: [], trophies: [], up: { board: 0, stable: 0, yard: 0, infirmary: 0, barracks: 0, library: 0, weaponyard: 0, range: 0, workshop: 0, musichall: 0 },
  recruits: { day: '', list: [] }, market: { day: '', list: [] }, chain: { week: '', part: 0 },
  gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, days: [], sessions: 0, lastSeen: 0,
  nick: '', seen: {}, offer: 0, offers: {}, hardWin: false, stats: { quests: 0, great: 0, fails: 0, frost: 0, dailyAll: 0, today: { d: '', n: 0 } },
  guests: { day: '', used: [] }, lend: 0, battle: null, t0: Date.now(), qn: 0, regSeen: 1,
  // 1.1
  curios: {}, cos: { banner: 'teal', pet: '' }, daily: { day: '', list: [], prog: {}, done: [], bonus: false }, fest: { n: 0, day: '', gift: '' }, ach: [], news: '',
  // rapport 19 dec: segrar per monster (bestiariet, js/bestiarium.js) och rullsmedjan (js/smedja.js)
  kills: {}, smedja: { n: 0, ban: 0 }, bestSeen: 0,
});
function read() {
  try { const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; s.up = { ...fresh().up, ...s.up }; s.stats = { ...fresh().stats, ...s.stats }; return s; }
  catch { return fresh(); }
}
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

// ---------- tid och dagar (?dag=ÅÅÅÅ-MM-DD och ?fart= i proven) ----------
const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null, skew = 0;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const now = () => Date.now() + skew;
export const skip = (ms) => { skew += ms; };            // proven: spola fram tiden
export const today = () => fake || dateStr(new Date(now()));
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
const dayNum = (date) => Math.round(new Date(date + 'T12:00:00').getTime() / 864e5);
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }
export function markSession() { const n = now(); if (n - (S.lastSeen || 0) > 20 * MIN) S.sessions++; S.lastSeen = n; persist(); }
export function touch() { S.lastSeen = now(); }

// slumptal ur ett frö (samma tavla för samma dag)
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

// ---------- köpen ----------
export const PRODUCTS = {
  guldnyckel: { once: true, usd: '$19.99', icon: 'crown' },
  askkarta: { once: true, usd: '$9.99', icon: 'map' },
  bord3: { once: true, usd: '$4.99', icon: 'friends' },
  startgille: { once: true, usd: '$1.99', icon: 'gift' },
  hastar: { once: false, usd: '$0.99', icon: 'hourglass' },
  frostkarta: { once: true, usd: '$4.99', icon: 'map' },
  lyktpaket: { once: true, usd: '$1.99', icon: 'lantern' },
  larlingspaket: { once: true, usd: '$2.99', icon: 'scroll', nytt: true },   // Lärlingens rullpaket (rapporten p107, js/paket.js)
};
export const ORDER = ['guldnyckel', 'frostkarta', 'bord3', 'askkarta', 'lyktpaket', 'startgille', 'hastar', 'larlingspaket'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
export const owns = (k) => !!kop.own[k];
export const goldKey = () => owns('guldnyckel');
// köp vars innehåll delas ut av en annan fil (js/paket.js: rullarna i Lärlingens rullpaket)
const grantHooks = {};
export const setGrantHook = (k, fn) => { grantHooks[k] = fn; };
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'hastar') { S.horses++; if (canHurry()) useHorse(); }
  if (k === 'startgille') { S.gold += 500; S.potions += 3; addHero('rogue', 2, S.heroes.some((h) => h.name === 'Wren') ? undefined : 'Wren'); }
  if (k === 'askkarta' && !S.heroes.some((h) => h.cls === 'berserker')) addHero('berserker', Math.max(3, avgLevel()), S.heroes.some((h) => h.name === 'Hrodna') ? undefined : 'Hrodna');
  if (k === 'frostkarta' && !S.heroes.some((h) => h.cls === 'bard')) addHero('bard', Math.max(5, avgLevel()), S.heroes.some((h) => h.name === 'Lio') ? undefined : 'Lio');
  if (k === 'lyktpaket') { S.gold += 300; S.cos.banner = 'star'; S.cos.pet = 'owl'; }
  if (k === 'guldnyckel') S.gold += 0;
  if (grantHooks[k]) grantHooks[k]();
  persist(); persistKop();
  return true;
}
// Startgillet erbjuds i 72 timmar från tredje sessionen (det går alltid att köpa i butiken)
// andra chansen (rapporten p208, js/shop.js secondChance): 48 timmar från S.offer2
export const offerLeft = () => (S.offer2 ? Math.max(0, S.offer2 + 48 * H - now()) : S.offer ? Math.max(0, S.offer + 72 * H - now()) : 0);

// ---------- rykte och områden ----------
export const regionOpen = (r) => r === 0 || goldKey() || (r === 3 && owns('askkarta')) || (r === FROST && owns('frostkarta')) || S.rep >= REGIONS[r].rep;
export const openRegions = () => REGIONS.map((_, i) => i).filter(regionOpen);
export const topRegion = () => Math.max(...openRegions());
export const classOpen = (cls) => regionOpen(CLASSES[cls].reg);
// nästa upplåsning (visas under ryktesmätaren)
export function nextUnlock() {
  for (let i = 1; i < REGIONS.length; i++) if (!regionOpen(i)) return { r: i, rep: REGIONS[i].rep, cls: CLS_ORDER.find((c) => CLASSES[c].reg === i) };
  return null;
}
export function repFrac() {
  const n = nextUnlock(); if (!n) return 1;
  const prev = REGIONS[n.r - 1] ? REGIONS.slice(0, n.r).filter((_, i) => S.rep >= REGIONS[i].rep).reduce((a, r) => Math.max(a, r.rep), 0) : 0;
  return Math.max(0, Math.min(1, (S.rep - prev) / Math.max(1, n.rep - prev)));
}

// ---------- hjältar ----------
export const tables = () => 2 + (owns('startgille') ? 1 : 0) + (owns('bord3') ? 1 : 0);
export const maxHeroes = () => 6 + 2 * S.up.barracks;
export const heroById = (id) => S.heroes.find((h) => h.id === id);
export const xpNeed = (lvl) => 10 + lvl * lvl * 6;
export const gearPower = (h) => ['w', 'a', 't'].reduce((a, s) => a + (h.gear[s] ? ITEM[h.gear[s]].p : 0), 0);
export const power = (h) => h.lvl * 4 + gearPower(h);
export const avgLevel = () => S.heroes.length ? Math.round(S.heroes.reduce((a, h) => a + h.lvl, 0) / S.heroes.length) : 1;
export function heroState(h) {
  if (S.battle && S.battle.units.some((u) => u.hid === h.id)) return 'fight';
  if (S.parties.some((p) => p.heroes.includes(h.id) && p.t1 > now())) return 'out';
  if (h.hurt > now()) return 'hurt';
  if (h.train && h.train.t1 > now()) return 'train';   // tränar hemma (js/traning.js)
  if (S.exp && Array.isArray(S.exp.list) && S.exp.list.some((e) => e.hid === h.id)) return 'exp';   // på expedition tills den är hemtagen (js/expedition.js)
  return 'home';
}
export const homeHeroes = () => S.heroes.filter((h) => heroState(h) === 'home');
function newName(r, extra = []) { const used = new Set(S.heroes.map((h) => h.name).concat(extra)); const free = NAMES.filter((n) => !used.has(n)); return free.length ? pick(r, free) : pick(r, NAMES) + ' ' + (S.nextId); }
export function addHero(cls, lvl = 1, name, look) {
  const r = rng(S.nextId * 7717 + 13);
  const h = { id: S.nextId++, name: name || newName(r), cls, lvl, xp: 0, gear: { w: '', a: '', t: '' }, skin: look?.skin ?? Math.floor(r() * 5), hair: look?.hair ?? Math.floor(r() * 5), hurt: 0, done: 0, at: now() };
  S.heroes.push(h); persist();
  return h;
}
export function ensureStart() {
  if (S.heroes.length) return;
  STARTERS.forEach((s, i) => addHero(s.cls, 1, s.name, { skin: [0, 1, 2][i], hair: [1, 5, 2][i] }));
  S.inv = ['w0a'];
  persist();
}
// klassen bär bara sina sorter (svärd/stav/båge, tung/lätt rustning/kåpa); amuletter går till alla
export const fitsClass = (h, itemId) => { const it = ITEM[itemId], C = CLASSES[h.cls]; return !!it && (it.s === 't' || (it.s === 'w' ? C.wpn : C.arm).includes(it.f)); };
export function equip(h, itemId) {
  const it = ITEM[itemId]; if (!it || !fitsClass(h, itemId)) return false;
  const i = S.inv.indexOf(itemId); if (i < 0) return false;
  S.inv.splice(i, 1);
  if (h.gear[it.s]) S.inv.push(h.gear[it.s]);
  h.gear[it.s] = itemId; bumpDaily('equip1'); persist(); return true;
}
export function unequip(h, slot) { if (!h.gear[slot]) return; S.inv.push(h.gear[slot]); h.gear[slot] = ''; persist(); }
export const healCost = (h) => 8 + h.lvl * 6;
export function heal(h) {
  if (h.hurt <= now()) return false;
  if (S.potions > 0) S.potions--; else if (S.gold >= healCost(h)) S.gold -= healCost(h); else return false;
  h.hurt = 0; persist(); return true;
}
export function dismiss(h) {
  if (S.heroes.length <= 3 || heroState(h) === 'out' || heroState(h) === 'exp') return false;
  for (const s of ['w', 'a', 't']) if (h.gear[s]) S.inv.push(h.gear[s]);
  S.heroes = S.heroes.filter((x) => x !== h); if (S.lend === h.id) S.lend = 0; persist(); return true;
}

// ---------- uppdragen ----------
// uppdragets värde i «minuter» (styr guld och erfarenhet, som förut)
const DUR = { 1: [2, 3, 5], 2: [5, 8, 12], 3: [12, 20, 30], 4: [30, 45, 60], 5: [60, 90, 120] };
// vilan efter striden (sekunder): gruppen vilar så länge, och bordet är upptaget. Carl 18 dec: «efter ett enklare uppdrag
// så får man vila i ca 20–30 sekunder sen är de redo igen». Svårare uppdrag och högre områden vilar längre.
const REST = { 1: [20, 25, 30], 2: [40, 50, 60], 3: [70, 90, 110], 4: [120, 150, 180], 5: [180, 240, 300] };
export const restSec = (q) => { const a = REST[q.d] || REST[1]; return Math.round(a[(+q.id || q.qi || 0) % 3] * (1 + 0.3 * q.r)); };
export const needPower = (q) => Math.round((5 + q.d * 7) * (1 + q.r * 0.85));
function makeQuest(seed, r, d, qi, extra = {}) {
  const rr = rng(seed), base = QUESTS[qi], min = extra.min || pick(rr, DUR[d]);
  const kind = extra.kind || base[1];
  return {
    id: `${seed}`, qi, r, d, kind, min, client: base[2],
    gold: Math.round((8 + min * 1.2) * (1 + r * 0.9) * (0.85 + d * 0.1)),
    xp: Math.round(6 * d * (1 + r * 0.5) + min * 0.3), rep: d + r, ...extra,
  };
}
function randomQuest(seed) {
  const rr = rng(seed), open = openRegions(), top = Math.max(...open);
  const r = open.length === 1 ? 0 : rr() < (S.rep >= REGIONS[top].rep ? 0.5 : 0.3) ? top : pick(rr, open);   // köpt område: färre svåra lappar
  const d = Math.min(5, 1 + Math.floor(rr() * rr() * 5.2));
  // samma uppdrag står inte två gånger på tavlan (eller ute samtidigt)
  const taken = new Set([...(S.board.notes || []), ...S.parties.map((p) => p.q)].map((q) => q.qi));
  const all = QUESTS.map((q, i) => [q, i]).filter(([q]) => q[3] === r), free = all.filter(([, i]) => !taken.has(i));
  const [, qi] = pick(rr, free.length ? free : all);
  return makeQuest(seed ^ 0x5bd1, r, d, qi);
}
export const boardSize = () => 6 + S.up.board;
// tavlan: nya lappar varje dag; en tagen lapp ersätts av en ny efter en stund
export function refreshBoard() {
  tidyParties();
  const t = today(), b = S.board;
  if (b.day !== t) {
    b.day = t; b.refill = [];
    const base = dayNum(t) * 1013 + S.qn;
    if (!S.stats.quests && !S.parties.length) {   // första tavlan: korta, lätta uppdrag först
      b.notes = [makeQuest(base + 1, 0, 1, 0, { min: 2 }), makeQuest(base + 2, 0, 1, 4, { min: 3 }), makeQuest(base + 3, 0, 2, 2, { min: 6 }), makeQuest(base + 4, 0, 1, 1, { min: 4 }), makeQuest(base + 5, 0, 2, 3, { min: 10 }), makeQuest(base + 6, 0, 3, 5, { min: 20 })];
    } else { b.notes = []; for (let i = 0; i < boardSize(); i++) b.notes.push(randomQuest(base + i * 37)); }
    persist();
  }
  // påfyllning
  const n = now();
  let ch = false;
  b.refill = b.refill.filter((at) => { if (at <= n && b.notes.length < boardSize()) { S.qn++; b.notes.push(randomQuest(dayNum(t) * 1013 + S.qn * 101 + 7)); ch = true; return false; } return at > n; });
  while (b.notes.length + b.refill.length < boardSize()) { b.refill.push(n + 15 * MIN); ch = true; }
  if (ch) persist();
}
export const nextRefill = () => (S.board.refill.length ? Math.max(0, Math.min(...S.board.refill) - now()) : 0);
// veckouppdraget (tre delar)
export function chainNote() {
  const w = weekOf(today());
  if (S.chain.week !== w) { S.chain = { week: w, part: 0 }; persist(); }
  if (S.chain.part >= 3 || S.parties.some((p) => p.q.chain)) return null;
  if (S.stats.quests < 3) return null;     // först efter de tre första uppdragen
  const ci = Math.abs(dayNum(today()) / 7 | 0) % CHAINS.length, ch = CHAINS[ci], r = topRegion(), p = S.chain.part;
  const q = makeQuest(dayNum(today()) * 7 + p, r, 2 + p, QUESTS.findIndex((x) => x[3] === r), { min: [30, 60, 120][p], kind: ch.kind, chain: { c: ci, p } });
  q.gold = Math.round(q.gold * 1.6); q.rep += 2;
  return q;
}

// ---------- chansen ----------
export function partyPower(q, ids, guest) {
  const hs = ids.map(heroById).filter(Boolean);
  let p = hs.reduce((a, h) => a + power(h), 0);
  if (guest) p += (guest.niva || 1) * 4;
  return p;
}
// vilotiden i minuter (Rastställe: 10 % kortare per nivå)
export const travelMin = (q) => Math.max(10, Math.round(restSec(q) * (1 - 0.1 * S.up.stable))) / 60;
export const partiesOut = () => S.parties.filter((p) => p.t1 > now());
export const partiesHome = () => S.parties.filter((p) => p.t1 <= now());
export const freeTables = () => tables() - S.parties.length - (S.battle ? 1 : 0);
// skicka ut = striden börjar direkt. Lappen tas av tavlan; striden sparas i S.battle tills den är slut.
// guidens första strid är kortare: lappen och listan ska visa samma antal vågor som striden får (rapporten m101)
setTutCheck(() => !S.stats.quests && (S.seen.guide | 0) < 99);
export function startBattle(q, ids, guest) {
  if (S.battle || freeTables() <= 0 || (!ids.length && !guest)) return null;
  if (ids.some((id) => heroState(heroById(id)) !== 'home')) return null;
  const hs = ids.slice(0, 3).map(heroById);
  S.battle = newBattle(q, hs, guest || null, S.potions, undefined, !S.stats.quests && (S.seen.guide | 0) < 99);
  S.battle.ids = hs.map((h) => h.id); S.battle.t0 = now();
  if (!(q.chain || q.fest)) { const i = S.board.notes.findIndex((n) => n.id === q.id); if (i >= 0) { S.board.notes.splice(i, 1); S.board.refill.push(now() + 15 * MIN); } }
  if (guest) { if (S.guests.day !== today()) S.guests = { day: today(), used: [] }; S.guests.used.push(guest.kod); }
  persist();
  return S.battle;
}
// striden är slut: belöningen kommer direkt, och gruppen går hem på en riktig timer (bordet är upptaget så länge)
export function finishBattle() {
  const B = S.battle; if (!B || !B.over) return null;
  S.battle = null;
  S.potions = Math.max(0, S.potions - B.potUsed);
  countKills(B);
  const mh = (B.q.mode && modeHooks[B.q.mode]) || (B.q.mode && modeHook);   // tornet och veckans boss (js/torn.js), taktikgåtan (js/gata.js)
  if (mh) { const e = mh(B); persist(); return e; }
  const hu = B.units.filter((u) => u.side === 'h');
  const res = B.over === 'win' ? (hu.every((u) => !u.ko) ? 'great' : 'ok') : 'fail';
  const t0 = now(), q = B.q, first = !S.stats.quests;
  // första hemvägen tar 20 s, så att nya spelare hinner se gruppen komma hem (rapporten 17 dec, m6)
  const p = { id: `${t0}`, q, heroes: B.ids.slice(), guest: B.units.some((u) => u.guest) ? { ...guestOf(B) } : null, t0, t1: t0 + (first ? 20000 : travelMin(q) * MIN), res, seed: Math.floor(Math.random() * 1e6), paid: true, first };
  S.parties.push(p);
  const e = rewards(p, { loot: B.loot - B.stolen, fled: B.over === 'fled', kos: hu.filter((u) => u.ko && u.hid).map((u) => u.hid), boss: B.over === 'win' && B.waves.some((w) => w.some((m) => isBossType(m))) });
  if (res !== 'fail') bumpDaily('send3');
  return e;
}
// bestiariet (rapporten s206): segrar per monster. Alla vågor före den sista är besegrade, och i den sista räknas de
// som föll. Tornets bossar räknas också för sig (kills.tower), och varje försök mot veckans boss (kills.weekly).
// Veckans boss som går därifrån när turerna är slut (B.score) räknas inte som besegrad.
export function countKills(B) {
  if (!B || !Array.isArray(B.waves)) return;
  const k = S.kills && typeof S.kills === 'object' ? S.kills : (S.kills = {});
  const got = B.waves.slice(0, B.wave | 0).flat().concat(B.units.filter((u) => u.side === 'm' && u.ko && !(u.boss && B.score != null)).map((u) => u.type));
  for (const t of got) { k[t] = (k[t] | 0) + 1; if (B.q.mode === 'tower' && BOSS.includes(t)) k.tower = (k.tower | 0) + 1; }
  if (B.q.mode === 'weekly' && B.over !== 'fled') k.weekly = (k.weekly | 0) + 1;
  killHook?.(got);
}
let killHook = null;
export const setKillHook = (fn) => { killHook = fn; };
function guestOf(B) { const g = B.units.find((u) => u.guest); return { namn: g.name, klass: g.cls, niva: g.lvl, kod: B.guestKod || '' }; }
// grupper som har kommit hem plockas bort (belöningen kom redan vid striden)
export function tidyParties() {
  const n = now(), before = S.parties.length;
  S.parties = S.parties.filter((p) => { const back = p.paid && p.t1 <= n; if (back && p.first) pending.push({ t: 'home' }); return !back; });
  if (S.parties.length !== before) persist();
}
export const guestUsed = (kod) => S.guests.day === today() && S.guests.used.includes(kod);
// Mästarens timglas (köpet hastar, hette Hemfärdsrullen till rapporten p102): alla grupper som är ute kommer hem
// direkt, och all träning som pågår blir klar (traning.js delar ut rangen som vanligt när tiden är inne)
const trainingNow = () => S.heroes.filter((h) => h.train && h.train.t1 > now());
const expNow = () => ((S.exp && S.exp.list) || []).filter((e) => e.t1 > now());   // expeditionerna (rapporten s203) blir också klara
export const canHurry = () => partiesOut().length > 0 || trainingNow().length > 0 || expNow().length > 0;
export function useHorse() {
  const out = partiesOut(), tr = trainingNow(), ex = expNow(); if ((!out.length && !tr.length && !ex.length) || S.horses <= 0) return false;
  S.horses--; for (const p of out) p.t1 = now() - 1;
  for (const h of tr) h.train.t1 = now() - 1;
  for (const e of ex) e.t1 = now() - 1;
  persist(); return true;
}
// egna lägen (js/torn.js): tornet och veckans boss delar ut sin egen belöning när striden är slut
let modeHook = null; const modeHooks = {};
export const setModeHook = (fn, mode) => { if (mode) modeHooks[mode] = fn; else modeHook = fn; };
// erfarenhet till hjältarna → id för dem som gick upp en nivå
export function gainXp(hs, xp) { const ups = []; for (const h of hs) { h.xp += xp; h.done++; while (h.lvl < 30 && h.xp >= xpNeed(h.lvl)) { h.xp -= xpNeed(h.lvl); h.lvl++; ups.push(h.id); } } return ups; }
// rullarna ur kistorna: js/rullar.js lägger sina regler här (så att state.js inte behöver importera den)
let rewardHook = null;
export const setRewardHook = (fn) => { rewardHook = fn; };
// hjältarnas berättelser (js/berattelser.js, rapporten s210): nästa kapitel och manteln, utan att state.js importerar den
let storyHook = null;
export const setStoryHook = (fn) => { storyHook = fn; };
// belöningen för en strid: guld, erfarenhet, byte, sår, berättelse, rykte
function rewards(p, x = {}) {
  const q = p.q, r = rng(p.seed + 99), hs = p.heroes.map(heroById).filter(Boolean);
  const ok = p.res !== 'fail', great = p.res === 'great';
  let gold = Math.round(q.gold * (great ? 1.5 : ok ? 1 : x.fled ? 0 : 0.25) * (goldKey() ? 2 : 1)) + Math.max(0, x.loot | 0);
  const rep = ok ? q.rep + (great ? 1 : 0) : 0;
  const xp = Math.round(q.xp * (ok ? 1 : x.fled ? 0.2 : 0.5) * (1 + 0.25 * S.up.yard));
  S.gold += gold; S.rep += rep;
  if (!S.seen.buildTip && S.gold >= 150) S.seen.buildTip = 1;   // första gången guldet räcker till Bygg: tipset om hammaren (m12)
  const ups = [];
  for (const h of hs) {
    h.xp += xp; h.done++;
    while (h.lvl < 30 && h.xp >= xpNeed(h.lvl)) { h.xp -= xpNeed(h.lvl); h.lvl++; ups.push(h.id); }
    if (!ok && !x.fled) h.hurt = now() + q.d * 6 * MIN / Math.pow(2, S.up.infirmary);   // besegrade: vila en stund
  }
  // guidens strid ger alltid nivå 2, så att magikern och prästen får sin andra färdighet (rapporten 18 dec, m107)
  if (ok && !S.stats.quests && (S.seen.guide | 0) < 99) for (const h of hs) if (!h.guest && h.lvl < 2) { h.lvl = 2; h.xp = 0; if (!ups.includes(h.id)) ups.push(h.id); }
  // byte: utrustning från uppdragets område. Bosskistan ger alltid något, och fler svärmar ger lite mer guld
  let item = null;
  if (ok && (x.boss || r() < 0.25 + q.d * 0.1 + (great ? 0.25 : 0))) { const pool = ITEMS.filter((x) => x.t === q.r); item = pick(r, pool).id; S.inv.push(item); }
  if (ok && x.boss) { const bonus = Math.round(q.gold * 0.4 * (goldKey() ? 2 : 1)); S.gold += bonus; gold += bonus; }
  // första vinsten ger alltid ett vapen till en hjälte i gruppen som saknar vapen, och guiden visar hur det tas på (rapporten 17 dec, m8)
  if (ok && !S.stats.quests && (S.seen.guide | 0) < 99) {
    // helst ett vapen som inte redan ligger i kistan (startsvärdet), så att det känns nytt
    const opts = hs.filter((x) => !x.gear.w && !x.guest).flatMap((x) => ITEMS.filter((it) => it.s === 'w' && it.t === q.r && fitsClass(x, it.id)).map((it) => [x, it]));
    const [h, w] = opts.find(([, it]) => !S.inv.includes(it.id)) || opts[0] || [];
    if (w) { if (item) S.inv.splice(S.inv.lastIndexOf(item), 1); item = w.id; S.inv.push(item); S.seen.gearItem = item; S.seen.gearHero = h.id; }
  }
  let potion = 0;
  if (ok && !item && r() < 0.3) { potion = 1; S.potions++; }
  // rullar (rapporten s105): bosskistan och svärmkistan. Guldet och föremålet ovan ändras inte.
  let scroll = null, swarm = null;
  if (ok && rewardHook) { const d = rewardHook({ q, boss: !!x.boss, heroes: hs, r: rng(p.seed + 4711) }) || {}; scroll = d.scroll || null; swarm = d.swarm || null; if (swarm && swarm.potion) { S.potions += swarm.potion; potion += swarm.potion; } if (swarm && swarm.gold) { S.gold += swarm.gold; gold += swarm.gold; } }
  // trofé: stort lyckat uppdrag
  let trophy = null;
  if (great && (q.d >= 3 || !S.trophies.includes(q.kind))) { trophy = q.kind; S.trophies.push(q.kind); if (S.trophies.length > 24) S.trophies.shift(); }
  // veckouppdraget
  let chainDone = false;
  if (q.chain && ok && S.chain.part === q.chain.p) { S.chain.part++; if (S.chain.part >= 3) { chainDone = true; const bonus = 400 * (1 + q.r); S.gold += bonus; gold += bonus; const top = ITEMS.filter((x) => x.t === q.r); const it = top[top.length - 1].id; S.inv.push(it); item = item || it; S.trophies.push('escort'); } }
  const story = ok && q.story && storyHook ? storyHook(q, hs) : null;
  if (story?.gold) { S.gold += story.gold; gold += story.gold; }
  // 1.1: kuriosa från uppdragets område, festlappen, Frostfjällen
  let curio = null;
  if (ok) {
    const miss = CURIOS.filter((x) => x.r === q.r && !S.curios[x.id]);
    const firstHere = !CURIOS.some((x) => x.r === q.r && S.curios[x.id]);
    if (miss.length && r() < (firstHere ? 0.5 : 0.1 + q.d * 0.04 + (great ? 0.1 : 0))) { curio = pick(r, miss).id; S.curios[curio] = now(); }
  }
  const curiosDone = !!curio && CURIOS.every((x) => S.curios[x.id]);
  if (curiosDone) { S.gold += CURIO_REWARD; gold += CURIO_REWARD; S.cos.pet = 'fox'; }
  let fest = 0;
  if (q.fest && ok && S.fest.day !== today()) {   // Lyktfesten räknar i S.fest.n, de andra festerna i S.fest.f[id] (js/fester.js)
    const f = festOf(q.festId); S.fest.day = today();
    if (f.id === 'lyktfest') { S.fest.n++; fest = S.fest.n; } else { if (!S.fest.f) S.fest.f = {}; fest = S.fest.f[f.id] = (S.fest.f[f.id] | 0) + 1; }
    if (fest === f.bannerAt) S.cos.banner = f.banner; if (f.pet && fest === f.petAt) S.cos.pet = f.pet;
  }
  if (ok && q.r === FROST) { S.stats.frost++; bumpDaily('frost1'); }
  if (great) bumpDaily('great1');
  if (ok && q.d >= 3) bumpDaily('hard1');
  // berättelsen
  const names = hs.map((h) => h.name).concat(p.guest ? [p.guest.namn] : []);
  while (names.length < 3) names.push(names[names.length - 1] || '?');
  const list = STORIES[p.res], si = Math.floor(r() * list.length);
  const entry = { t: now(), qi: q.qi, chain: q.chain || null, fest: q.fest ? 1 : 0, r: q.r, d: q.d, res: p.res, si, names, gold, rep, item, potion, trophy, ups, chainDone, curio, curiosDone, festN: fest, festId: q.fest ? festOf(q.festId).id : '', heroes: p.heroes.slice(), guest: p.guest, scroll, swarm, story };
  S.log.unshift(entry); if (S.log.length > 60) S.log.pop();
  S.stats.quests++; if (great) S.stats.great++; if (!ok) S.stats.fails++;
  if (x.fled) S.stats.fled = (S.stats.fled | 0) + 1;   // flykt räknas inte när tornet och veckans boss öppnas (torn.js)
  if (S.stats.today.d !== today()) S.stats.today = { d: today(), n: 0 };
  S.stats.today.n++;
  if (ok && q.d >= 3) S.hardWin = true;
  if (ok && x.boss) S.stats.boss = (S.stats.boss | 0) + 1;
  entry.fled = !!x.fled; entry.loot = x.loot | 0;
  persist();
  return entry;
}

// ---------- rekryter (två vid dörren varje dag) ----------
export const recruitCost = () => Math.round(60 * Math.pow(1.6, Math.max(0, S.heroes.length - 3)) / 5) * 5;
export function recruits() {
  const t = today();
  if (S.recruits.day !== t) {
    const r = rng(dayNum(t) * 31 + S.heroes.length), open = CLS_ORDER.filter(classOpen);
    const missing = open.filter((c) => !S.heroes.some((h) => h.cls === c));
    const list = [];
    // två olika klasser när det går, så att valet är ett riktigt val (rapporten u205)
    for (let i = 0; i < 2; i++) { const other = open.filter((c) => !list.some((x) => x.cls === c)), cls = missing[i] || pick(r, other.length ? other : open); list.push({ cls, name: newName(r, list.map((x) => x.name)), skin: Math.floor(r() * 5), hair: Math.floor(r() * 5), lvl: Math.max(1, avgLevel() - 1) }); }
    S.recruits = { day: t, list }; persist();
  }
  return S.recruits.list;
}
export function hire(i) {
  const c = S.recruits.list[i]; if (!c || S.heroes.length >= maxHeroes() || S.gold < recruitCost()) return null;
  S.gold -= recruitCost(); S.recruits.list.splice(i, 1);
  return addHero(c.cls, c.lvl, c.name, c);
}

// ---------- marknaden (tre saker om dagen) ----------
export const itemPrice = (id) => ITEM[id].p * 30 + ITEM[id].t * 60;
export function market() {
  const t = today();
  if (S.market.day !== t) { const r = rng(dayNum(t) * 53 + 1), top = topRegion(); const pool = ITEMS.filter((x) => x.t <= top && x.t >= top - 1); S.market = { day: t, list: [pick(r, pool.filter((x) => x.s === 'w')).id, pick(r, pool.filter((x) => x.s === 'a')).id, pick(r, pool.filter((x) => x.s === 't')).id] }; persist(); }
  return S.market.list;
}
export function buyItem(id) { const i = S.market.list.indexOf(id); if (i < 0 || S.gold < itemPrice(id)) return false; S.gold -= itemPrice(id); S.market.list.splice(i, 1); S.inv.push(id); bumpDaily('market1'); persist(); return true; }
export const sellPrice = (id) => Math.round(itemPrice(id) * 0.3);
export function sellItem(id) { const i = S.inv.indexOf(id); if (i < 0) return false; S.inv.splice(i, 1); S.gold += sellPrice(id); persist(); return true; }

// ---------- uppgraderingar ----------
export const upCost = (k) => UPGRADES[k].cost[S.up[k]] ?? null;
export function upgrade(k) {
  const c = upCost(k); if (c == null || S.gold < c) return false;
  S.gold -= c; S.up[k]++;
  if (UPGRADES[k].place) try { window.stats8?.h('plats_niva'); window.stats8?.h('plats_niva_' + S.up[k]); } catch { /* ingen statistik */ }   // rapporten p101
  // en bättre sjukstuga hjälper också dem som vilar nu: vilan som är kvar halveras
  if (k === 'infirmary') { const n = now(); for (const h of S.heroes) if (h.hurt > n) h.hurt = n + Math.round((h.hurt - n) / 2); }
  persist(); if (k === 'board') refreshBoard(); return true;
}

// ---------- sviten (dagar i rad med minst en hemkomst). Förlåtande: ett frysskydd i veckan ----------
export function streakNow() {
  const t = today(), s = S.streak;
  if (!s.last) return 0;
  if (s.last === t || s.last === addDays(t, -1)) return s.n;
  if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) return s.n;
  return 0;
}
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  let froze = false;
  if (s.last === addDays(t, -1)) s.n++;
  else if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) { s.n++; s.freeze = weekOf(t); froze = true; } else s.n = 1;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}

// ---------- dagens gåva: sju kort, ett per dag man spelar ----------
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1;
  const bonus = streakNow() >= 3 && g.gold ? Math.round(g.gold * 0.2) : 0;
  S.gold += (g.gold || 0) + bonus; S.potions += g.potion || 0; S.horses += g.horse || 0;
  let item = null;
  if (g.chest) { const pool = ITEMS.filter((x) => x.t === topRegion()); item = pool[Math.floor(Math.random() * pool.length)].id; S.inv.push(item); }
  S.gift.i++; S.gift.last = today();
  persist();
  return { ...g, day, bonus, item };
}

// ---------- smeknamn (kompislistan) ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }
export const DAYMS = DAY;

// ======================================================================= 1.1
// meddelanden till spelaren som state.js inte kan visa själv (main.js tömmer listan och visar dem som rutor/toast)
export const pending = [];

// ---------- dagens uppgifter: tre om dagen ur DAILY ----------
export function dailyList() {
  const t = today(), d = S.daily;
  if (d.day !== t) {
    const r = rng(dayNum(t) * 71 + 5), pool = Object.keys(DAILY).filter((k) => !DAILY[k].frost || regionOpen(FROST));
    const list = [];
    while (list.length < 3 && pool.length) list.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    S.daily = { day: t, list, prog: {}, done: [], bonus: false }; persist();
  }
  return S.daily.list;
}
export function bumpDaily(k, n = 1) {
  dailyList();
  const d = S.daily;
  if (!d.list.includes(k) || d.done.includes(k)) return;
  d.prog[k] = (d.prog[k] || 0) + n;
  if (d.prog[k] >= DAILY[k].n) {
    d.done.push(k); S.gold += DAILY_GOLD;
    pending.push({ t: 'daily', k, gold: DAILY_GOLD });
    if (d.done.length >= d.list.length && !d.bonus) { d.bonus = true; S.gold += DAILY_BONUS; S.potions++; S.stats.dailyAll = (S.stats.dailyAll | 0) + 1; pending.push({ t: 'dailyAll', gold: DAILY_BONUS }); }
  }
  persist();
}
export const dailyLeft = () => { dailyList(); return S.daily.list.length - S.daily.done.length; };

// ---------- festerna: Lyktfesten, Vårfesten, Midsommarnatten, Skördefesten (js/fester.js, rapporten s208) ----------
// Datumen kan bytas från servern: /fester ger {fester:[{id,start,end}]}, /handelse ger Lyktfestens {id,start,end}.
export function setFestDates(o) { if (!o) return; if (Array.isArray(o.fester)) setFestList(o.fester); else setFestList([{ id: 'lyktfest', start: o.start, end: o.end }]); }
export const festNow = () => festOn(today());
export const festDates = () => festWindow(festNow() || festOf('lyktfest'), today());
export const festActive = () => !!festNow();
export const festDaysLeft = () => (festActive() ? Math.max(0, dayNum(festDates().end) - dayNum(today()) + 1) : 0);
// lapparna festen har gett hittills
export const festCount = (id = (festNow() || {}).id) => (festOf(id).id === 'lyktfest' ? S.fest.n | 0 : ((S.fest.f || {})[id] | 0));
// en festlapp om dagen, från det högsta öppna området
export function festNote() {
  if (!festActive() || S.fest.day === today() || S.stats.quests < 1) return null;
  if (S.parties.some((p) => p.q.fest)) return null;
  const r = topRegion(), d = Math.min(3, 1 + Math.floor(S.stats.quests / 15));
  const pool = QUESTS.map((q, i) => [q, i]).filter(([q]) => q[3] === r);
  const qi = pool[dayNum(today()) % pool.length][1];
  const q = makeQuest(dayNum(today()) * 13 + 777, r, d, qi, { min: 15, fest: 1 });
  q.gold = Math.round(q.gold * 1.5); q.rep += 1; q.festId = festNow().id;
  return q;
}
export const festGiftReady = () => festActive() && S.fest.gift !== today();
export function takeFestGift() {
  if (!festGiftReady()) return null;
  const gold = Math.round(festOf(festNow().id).gift * (1 + topRegion() * 0.5));
  S.gold += gold; S.potions++; S.fest.gift = today(); persist();
  return { gold, potion: 1 };
}

// ---------- utseende: fanor och husdjur ----------
function howOk(how) {
  switch (how) {
    case 'start': return true;
    case 'great10': return S.stats.great >= 10;
    case 'frost': return regionOpen(FROST);
    case 'festival': return S.fest.n >= FEST.notes;
    case 'lyktpaket': return owns('lyktpaket');
    case 'guldnyckel': return goldKey();
    case 'quests25': return S.stats.quests >= 25;
    case 'days7': return S.days.length >= 7;
    case 'frost10': return (S.stats.frost | 0) >= 10;
    case 'curios': return CURIOS.every((x) => S.curios[x.id]);
    case 'album': return !!(S.rull && S.rull.all);
    default: { const m = /^fest:(\w+):(\d+)$/.exec(how); if (m) return festCount(m[1]) >= +m[2]; return !!howHooks[how]?.(); }   // festernas fanor och husdjur, fanor som en annan fil delar ut (smedja.js, bestiarium.js)
  }
}
const howHooks = {};
export const setHowHook = (how, fn) => { howHooks[how] = fn; };
export const bannerOwned = (id) => howOk(BANNERS.find((b) => b.id === id)?.how);
export const petOwned = (id) => howOk(PETS.find((b) => b.id === id)?.how);
export const banner = () => (bannerOwned(S.cos.banner) ? S.cos.banner : 'teal');
export const pet = () => (S.cos.pet && petOwned(S.cos.pet) ? S.cos.pet : '');
export function setBanner(id) { if (!bannerOwned(id)) return false; S.cos.banner = id; persist(); return true; }
export function setPet(id) { if (id && !petOwned(id)) return false; S.cos.pet = id || ''; persist(); return true; }
export const cosCount = () => BANNERS.filter((b) => bannerOwned(b.id)).length + PETS.filter((p) => petOwned(p.id)).length;
export const curioCount = () => CURIOS.filter((x) => S.curios[x.id]).length;
