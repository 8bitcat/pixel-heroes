// Expeditionerna (rapporten s203): en hjälte som är hemma kan skickas ut i 1, 4 eller 8 timmar, utan strid och utan
// risk. Den kommer hem med guld, drycker, lite erfarenhet och ibland en rulle. Här bor reglerna, utan något som ritas,
// så att balansprovet (tools/expsim.mjs) kan köra dem i node. Det som ritas ligger i expvy.js.
//   S.exp = { list: [{ hid, k, t0, t1, r, gold, xp, pot, seed }], day, n, sday, done }
//     list  expeditionerna som är ute (eller hemma men inte hemtagna än). heroState ger 'exp' så länge hjälten står här.
//     day/n dagens antal nya expeditioner, sday = dagen då en expedition senast gav en rulle (högst en om dagen)
import { S, persist, now, today, heroById, heroState, topRegion, goldKey, gainXp } from './state.js';
import { addScroll, rollRar, pickScroll } from './rullar.js';

export const EXP_OPEN = 2;     // klarade uppdrag innan expeditionerna öppnas
export const EXP_MAX = 2;      // expeditioner ute samtidigt
export const EXP_DAY = 4;      // nya expeditioner per dag
export const EXP_RAR_MAX = 1;  // en rulle ur en expedition är högst Rare (albumets svåra rullar kommer från kistorna och handlaren)
// längderna: timmar, guld i «ett vanligt uppdrags guld», drycker, erfarenhet och chansen till en rulle.
// Balansen (BESLUT.md 19 dec, tools/expsim.mjs): guldet räknas så att rullarna inte tar slut fortare.
export const EXP = [
  { h: 1, gold: 0.2, pot: 0, xp: 1, p: 0.05, place: 'forest' },
  { h: 4, gold: 0.5, pot: 1, xp: 3, p: 0.12, place: 'cave' },
  { h: 8, gold: 0.8, pot: 1, xp: 5, p: 0.2, place: 'ruin' },
];
export const PLACE_NAME = { forest: ['The Whisper Wood', 'Viskskogen'], cave: ['The Glow Cave', 'Lysgrottan'], ruin: ['The Old Watchtower', 'Gamla vakttornet'] };
const H = 3600e3;
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function exp() {
  if (!S.exp || typeof S.exp !== 'object') S.exp = {};
  const e = S.exp;
  if (!Array.isArray(e.list)) e.list = [];
  if (e.day !== today()) { e.day = today(); e.n = 0; }
  e.n |= 0; e.done |= 0; e.sday = e.sday || '';
  return e;
}
export const expOpen = () => S.stats.quests >= EXP_OPEN;
export const expOut = () => exp().list.slice().sort((a, b) => a.t1 - b.t1);
export const expLeftToday = () => Math.max(0, EXP_DAY - exp().n);
export const expSlots = () => Math.max(0, EXP_MAX - exp().list.length);
// ett vanligt uppdrag i gillets bästa område (2 stjärnor, 12 minuter): måttet som guldet räknas i
export const questGold = (r) => Math.round((8 + 12 * 1.2) * (1 + r * 0.9) * 1.05);
// vad hjälten får med sig hem (rullen slås först när den är hemma)
export function expReward(h, k, r = topRegion()) {
  const E = EXP[k], lv = Math.max(1, h?.lvl || 1);
  return {
    gold: Math.round(questGold(r) * E.gold * (1 + 0.03 * (lv - 1)) * (goldKey() ? 2 : 1)),
    xp: Math.round(8 * (1 + 0.5 * r) * E.xp), pot: E.pot, p: E.p,
  };
}
// kan hjälten ge sig av? '' = ja, annars varför inte
export function expBlock(h) {
  if (!expOpen()) return 'closed';
  if (!h || heroState(h) !== 'home') return 'busy';
  if (expSlots() <= 0) return 'slots';
  if (expLeftToday() <= 0) return 'day';
  return '';
}
export function sendExp(hid, k) {
  const h = heroById(hid); if (!EXP[k] || expBlock(h)) return null;
  const e = exp(), t0 = now(), r = topRegion(), w = expReward(h, k, r);
  const x = { hid, k, t0, t1: t0 + EXP[k].h * H, r, gold: w.gold, xp: w.xp, pot: w.pot, seed: Math.floor(Math.random() * 1e9) };
  e.list.push(x); e.n++;
  persist();
  return x;
}
// hjältar som har kommit hem tas hem: guld, dryck, erfarenhet och kanske en rulle. → [{ hid, k, gold, xp, pot, ups, scroll }]
export function collectExp(t = now()) {
  const e = exp(), back = e.list.filter((x) => x.t1 <= t);
  if (!back.length) return [];
  const out = [];
  for (const x of back) {
    const h = heroById(x.hid), r = rng(x.seed);
    e.list.splice(e.list.indexOf(x), 1);
    if (!h) continue;   // hjälten har lämnat gillet
    S.gold += x.gold; S.potions += x.pot;
    const ups = gainXp([h], x.xp);
    // högst en rulle om dagen från expeditionerna, Common eller Rare (slås som bosskistan ett område under gillets bästa)
    let scroll = null;
    if (e.sday !== today() && r() < EXP[x.k].p) {
      const id = pickScroll(r, Math.min(EXP_RAR_MAX, rollRar(r, Math.max(0, (x.r | 0) - 1), false))), g = id ? addScroll(id) : null;   // addScroll och inte give: kistornas spärr mot dubbletter ska inte påverkas
      if (g) { scroll = { ...g, src: 'exp' }; e.sday = today(); }
    }
    e.done++;
    out.push({ hid: x.hid, k: x.k, r: x.r, gold: x.gold, xp: x.xp, pot: x.pot, ups, scroll });
  }
  persist();
  return out;
}
