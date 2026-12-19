// Färdighetsrullarna (Carl 18 dec: «köpa scrolls med färdigheter eller hitta skills som är common, rare, very rare och
// legendary … scrollen gör att man kan träna färdigheterna sen»). Här bor reglerna, utan något som ritas:
//   S.scrolls = { frost: 1, chain: 2 }   gillets rullsamling: antal rullar per färdighet (2 = en dubblett över)
//   S.rull                               rullsystemets eget läge (nya rullar, dagens kista, handlaren, albumet)
//   h.kan = ['frost']                    färdigheter hjälten kunde före rullarna (gamla sparfiler förlorar inget)
//   h.load = ['ember', 'frost', …]       de högst fyra färdigheter hjälten tar med i striden (saknas = Auto)
// En rulle låser upp färdigheten för träning i hela gillet och förbrukas inte. Klassens första färdighet kan hjälten
// från start. En färdighet kan användas i striden när den har tränats till rang I (eller stod i h.kan).
// Systemet läser bara SKILLS[id].rar (och .lv, .cls om de finns) och CLASSES[k].sk, så nya färdigheter kommer med av sig själva.
import { S, persist, pending, today, setRewardHook, regionOpen, bumpDaily } from './state.js';
import { CLASSES, CLS_ORDER, SKILLS, NEW_SKILLS } from './data.js';
import { setLoadout } from './battle.js';

export const RARS = ['common', 'rare', 'vrare', 'legendary'];
export const RAR_LV = { common: 1, rare: 4, vrare: 8, legendary: 12 };          // hjältens nivå för att träna
export const RAR_MUL = { common: 1, rare: 2.5, vrare: 6, legendary: 15 };       // träningstiden
export const RAR_PRICE = { common: 150, rare: 900, vrare: 4500, legendary: 30000 };   // rullhandlaren
export const RAR_FROM = { common: 0, rare: 1, vrare: 2, legendary: 3 };         // området där kistorna börjar ge den på riktigt
export const LOAD_MAX = 4;
export const ALBUM_GOLD = 500;

export const skillRar = (id) => { const r = SKILLS[id]?.rar; return RARS.includes(r) ? r : 'common'; };
export const rarIx = (id) => RARS.indexOf(skillRar(id));
export const needLv = (id) => SKILLS[id]?.lv || RAR_LV[skillRar(id)];
export const starterOf = (cls) => CLASSES[cls]?.sk[0]?.[0] || '';
export const classSkills = (cls) => (CLASSES[cls]?.sk || []).map(([id]) => id).filter((id) => SKILLS[id]);
// klassens färdigheter i den ordning de visas: den från start först, sedan efter sällsynthet
export const classSorted = (cls) => classSkills(cls).map((id, i) => [id, id === starterOf(cls) ? -1 : rarIx(id), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]);
export const classOf = (id) => (CLASSES[SKILLS[id]?.cls] ? SKILLS[id].cls : CLS_ORDER.find((c) => classSkills(c).includes(id)) || '');
export const isStarter = (id) => starterOf(classOf(id)) === id;
export const classScrolls = (cls) => classSorted(cls).filter((id) => id !== starterOf(cls));
export const allScrolls = () => CLS_ORDER.flatMap(classScrolls);
export const scrollPrice = (id) => RAR_PRICE[skillRar(id)];
export const scrollSell = (id) => Math.round(scrollPrice(id) * 0.2);

// ---------- läget och gamla sparfiler ----------
const BLANK = () => ({ v: 1, nya: {}, day: '', pity: 0, dup: 2, first: 0, shop: { day: '', sold: [] }, album: {}, all: 0 });
function init() {
  if (!S.scrolls || typeof S.scrolls !== 'object') S.scrolls = {};
  if (S.rull) { S.rull = { ...BLANK(), ...S.rull }; return; }
  S.rull = BLANK();
  // en sparfil från före rullarna: allt hjälten redan kunde (nivåregeln) blir rullar i samlingen och står kvar i h.kan
  let n = 0;
  for (const h of S.heroes || []) {
    for (const [id, lv] of CLASSES[h.cls]?.sk || []) {
      const trained = ((h.skr && h.skr[id]) | 0) > 0;
      if (NEW_SKILLS[id]) continue;   // rullarnas egna färdigheter (s102–s104) fanns inte före rullarna: de ska hittas, inte ärvas
      if (id === starterOf(h.cls) || !SKILLS[id] || !((h.lvl || 1) >= lv || trained)) continue;
      S.scrolls[id] = Math.max(1, S.scrolls[id] | 0);
      if (!Array.isArray(h.kan)) h.kan = [];
      if (!h.kan.includes(id)) h.kan.push(id);
      n++;
    }
  }
  if (n) { S.rull.first = 1; persist(); }
}
init();

// ---------- samlingen ----------
export const hasScroll = (id) => !!SKILLS[id] && (isStarter(id) || (S.scrolls[id] | 0) > 0);
export const spare = (id) => Math.max(0, (S.scrolls[id] | 0) - 1);
export const isNewScroll = (id) => !!S.rull.nya[id];
export const newScrolls = (cls) => Object.keys(S.rull.nya).filter((id) => SKILLS[id] && (!cls || classOf(id) === cls));
export function seenScrolls(cls) { const l = newScrolls(cls); if (!l.length) return; for (const id of l) delete S.rull.nya[id]; persist(); }
// en rulle till samlingen. Ger { id, rar, dup } (dup = den fanns redan), eller null om färdigheten inte har någon rulle
export function addScroll(id) {
  if (!SKILLS[id] || isStarter(id) || !classOf(id)) return null;
  const dup = (S.scrolls[id] | 0) > 0;
  S.scrolls[id] = (S.scrolls[id] | 0) + 1;
  if (!dup) { S.rull.nya[id] = 1; albumCheck(); }
  return { id, rar: skillRar(id), dup };
}
export function sellSpare(id) {
  if (spare(id) <= 0) return 0;
  const g = scrollSell(id);
  S.scrolls[id]--; S.gold += g; persist();
  return g;
}
export function takeSpare(id) { if (spare(id) <= 0) return false; S.scrolls[id]--; return true; }
// ---------- stjärnrangen (rapporten s202) ----------
// När en färdighet nått rang V blir en extra rulle (dubblett) en guldstjärna i stället för guld: +4 % kraft per stjärna,
// högst fem. Stjärnorna sparas per hjälte och färdighet i h.sks = { ember: 2 } (saknas = 0, gamla sparfiler fungerar).
// Bara färdigheter med kraft (skada eller läkning) kan få stjärnor. Extra rullar räknas som förut (spare/takeSpare).
export const MAX_STARS = 5, STAR_P = 0.04;
export const starsOf = (h, id) => Math.max(0, Math.min(MAX_STARS, (h && h.sks && h.sks[id]) | 0));
export const starUseful = (id) => { const s = SKILLS[id]; return !!s && !!(s.p || s.then || s.echo); };
export const canStar = (h, id) => !!h && classSkills(h.cls).includes(id) && rankOf(h, id) >= 5 && starUseful(id) && starsOf(h, id) < MAX_STARS;
export const topStars = (id) => Math.max(0, ...(S.heroes || []).map((h) => starsOf(h, id)));   // albumet: flest stjärnor någon hjälte har
export function gesStjarna(h, id) {
  if (!canStar(h, id) || !takeSpare(id)) return false;
  if (!h.sks) h.sks = {};
  h.sks[id] = starsOf(h, id) + 1;
  persist();
  return true;
}
// rullsmedjan (js/smedja.js): tar bort extra rullar, t.ex. tre av samma sällsynthet. Samma id får stå flera gånger.
// Allt eller inget: räcker inte de extra rullarna för någon av dem tas ingen bort. Ger true om de togs.
export function takeSpares(ids) {
  const need = {}; for (const id of ids) need[id] = (need[id] | 0) + 1;
  if (!ids.length || Object.keys(need).some((id) => spare(id) < need[id])) return false;
  for (const id of ids) S.scrolls[id]--;
  return true;
}

// ---------- vad hjälten kan, och vad den tar med i striden ----------
const rankOf = (h, id) => (h && h.skr && h.skr[id]) | 0;
export const knows = (h, id) => !!h && classSkills(h.cls).includes(id) && (id === starterOf(h.cls) || rankOf(h, id) > 0 || (Array.isArray(h.kan) && h.kan.includes(id)));
export const knownSkills = (h) => classSorted(h.cls).filter((id) => knows(h, id));
export const autoLoad = (h) => !Array.isArray(h.load);
export function loadout(h) {
  const known = knownSkills(h);
  if (Array.isArray(h.load)) { const l = known.filter((id) => h.load.includes(id)).slice(0, LOAD_MAX); if (l.length) return l; }
  if (known.length <= LOAD_MAX) return known;
  // Auto: de fyra med högst rang (vid lika rang den som står först)
  const top = known.map((id, i) => [id, i]).sort((a, b) => rankOf(h, b[0]) - rankOf(h, a[0]) || a[1] - b[1]).slice(0, LOAD_MAX).map((x) => x[0]);
  return known.filter((id) => top.includes(id));
}
export function setLoad(h, ids) {
  const known = knownSkills(h), l = known.filter((id) => ids.includes(id)).slice(0, LOAD_MAX);
  if (!l.length) return false;
  h.load = l; persist(); return true;
}
export function setAutoLoad(h) { delete h.load; persist(); }
// en färdighet har just fått rang I: har spelaren valt själv och det finns en plats över följer den med
export function learned(h, id) { if (Array.isArray(h.load) && h.load.length < LOAD_MAX && !h.load.includes(id)) h.load.push(id); }
// striden frågar här (battle.js heroSkills). En väns hjälte och provens lösa hjältar följer den gamla nivåregeln, högst fyra.
setLoadout((h) => (S.heroes.includes(h) ? loadout(h) : (CLASSES[h.cls]?.sk || []).filter(([, lv]) => (h.lvl || 1) >= lv).map(([id]) => id).slice(0, LOAD_MAX)));

// ---------- albumet: hel klass ger en vimpel och guld, hela albumet ger fanan Rullmästaren ----------
export const albumCount = () => allScrolls().filter((id) => (S.scrolls[id] | 0) > 0).length;
export const albumTotal = () => allScrolls().length;
export const classFound = (cls) => classScrolls(cls).filter((id) => (S.scrolls[id] | 0) > 0).length;
export const classDone = (cls) => { const l = classScrolls(cls); return l.length > 0 && l.every((id) => (S.scrolls[id] | 0) > 0); };
export const pennant = (cls) => !!S.rull.album[cls];
function albumCheck() {
  for (const cls of CLS_ORDER) {
    if (S.rull.album[cls] || !classDone(cls)) continue;
    S.rull.album[cls] = 1; S.gold += ALBUM_GOLD;
    pending.push({ t: 'album', cls, gold: ALBUM_GOLD });
  }
  if (!S.rull.all && CLS_ORDER.every((c) => S.rull.album[c])) { S.rull.all = 1; S.cos.banner = 'scroll'; pending.push({ t: 'albumAll' }); }
}

// ---------- rullar ur kistorna (rapporten s105) ----------
// Bosskistan: chansen följer uppdragets stjärnor, sällsyntheten området. 4–5 stjärnor slår sällsyntheten två gånger och
// behåller den bästa. Dagens första bosskista ger alltid en rulle. Svärmkistan (4–5 stjärnor) ger 15 % Common/Rare,
// annars en dryck eller lite guld. Belöningen i state.js frågar här genom setRewardHook.
export const CHEST_P = [0.2, 0.2, 0.25, 0.3, 0.4, 0.5];                 // per stjärna (1–5)
export const CHEST_RAR = [[90, 10, 0, 0], [75, 22, 3, 0], [60, 30, 9, 1], [45, 35, 16, 4], [30, 38, 24, 8]];   // per område
export const PITY = 15, SWARM_P = 0.15;
export const rarTable = (reg) => CHEST_RAR[Math.max(0, Math.min(CHEST_RAR.length - 1, reg | 0))];
export function rollRar(r, reg, twice) {
  const T = rarTable(reg), one = () => { let v = r() * 100; for (let i = 0; i < 4; i++) { v -= T[i]; if (v < 0) return i; } return 0; };
  return twice ? Math.max(one(), one()) : one();
}
// välj färdigheten: 70 % en klass gillet har en hjälte av, 30 % vilken som helst. Finns ingen rulle i den sällsyntheten
// tas närmaste lägre. Högst var tredje rulle är en dubblett, så länge det finns något nytt att få.
export function pickScroll(r, ri, o = {}) {
  const own = [...new Set((S.heroes || []).map((h) => h.cls))], mine = o.classes || (r() < 0.7 ? own : null);
  const all = allScrolls(), noDup = o.noDup || (S.rull.dup | 0) < 2;
  for (let k = Math.max(0, Math.min(3, ri)); k >= 0; k--) {
    const tier = all.filter((id) => rarIx(id) === k); if (!tier.length) continue;
    const mineT = mine ? tier.filter((id) => mine.includes(classOf(id))) : tier;
    if (noDup) for (const pool of [mineT, tier]) { const fresh = pool.filter((id) => !(S.scrolls[id] | 0)); if (fresh.length) return fresh[Math.floor(r() * fresh.length)]; }
    const l = mineT.length ? mineT : tier;   // dubbletten är tillåten, eller så är allt på den nivån redan hittat
    return l[Math.floor(r() * l.length)];
  }
  return '';
}
export function give(id) { const g = addScroll(id); if (g) S.rull.dup = g.dup ? 0 : Math.min(9, (S.rull.dup | 0) + 1); return g; }
// o: { q (uppdraget: d = stjärnor, r = område), boss, heroes, r (slump), day }. Ger { scroll, swarm } där
// scroll = { id, rar, dup, src: 'boss' } och swarm = { scroll } | { potion: 1 } | { gold }.
export function chestDrop(o) {
  const q = o.q, r = o.r, d = Math.max(1, Math.min(5, q.d | 0)), reg = Math.max(0, Math.min(4, q.r | 0)), out = { scroll: null, swarm: null };
  if (o.boss) {
    const open = S.stats.quests > 0 && (S.seen.guide | 0) >= 10;   // träningen är öppen
    if (open && !S.rull.first) {   // första rullen: en säker Common för en klass i gruppen
      S.rull.first = 1; S.rull.day = o.day;
      const id = pickScroll(r, 0, { classes: [...new Set(o.heroes.filter((h) => !h.guest).map((h) => h.cls))], noDup: true });
      if (id) out.scroll = give(id);
    } else if (open) {
      const daily = S.rull.day !== o.day, pity = reg >= 2 && (S.rull.pity | 0) + 1 >= PITY;
      if (daily) S.rull.day = o.day;
      if (daily || pity || r() < CHEST_P[d]) {
        let ri = rollRar(r, reg, d >= 4);
        if (pity) ri = Math.max(ri, 2);
        const id = pickScroll(r, ri);
        if (id) out.scroll = give(id);
      }
      if (reg >= 2) S.rull.pity = pity || (out.scroll && RARS.indexOf(out.scroll.rar) >= 2) ? 0 : (S.rull.pity | 0) + 1;
    }
    if (out.scroll) out.scroll.src = 'boss';
  }
  if (d >= 4) {   // svärmkistan
    if (r() < SWARM_P) { const id = pickScroll(r, r() < 0.7 ? 0 : 1); const g = id ? give(id) : null; out.swarm = g ? { scroll: { ...g, src: 'swarm' } } : { potion: 1 }; }
    else out.swarm = r() < 0.5 ? { potion: 1 } : { gold: Math.max(5, Math.round((q.gold | 0) * 0.15)) };
  }
  return out;
}
setRewardHook((o) => chestDrop({ ...o, day: today() }));

// ---------- rullhandlaren på marknaden (rapporten s106) ----------
// Två rullar om dagen för guld, samma för alla spelare den dagen. Plats 1: Common 70 %, Rare 30 %. Plats 2 öppnar med
// Vrakkusten: Rare 70 %, Very rare 27 %, Legendary 3 %. Lyktnatten (var 30:e dag) har plats 2 en säker Legendary.
export const LANTERN_EVERY = 30, SLOT2_REGION = 2;
const dayNo = (d) => Math.round(new Date(d + 'T12:00:00').getTime() / 864e5);
const drng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const lanternNight = (day) => dayNo(day) % LANTERN_EVERY === 0;
export const lanternIn = (day) => (LANTERN_EVERY - (dayNo(day) % LANTERN_EVERY)) % LANTERN_EVERY;   // dagar kvar (0 = i dag)
// dagens två rullar: [id, id]. Finns ingen rulle i den sällsyntheten ännu tas närmaste lägre.
export function traderStock(day) {
  const r = drng(dayNo(day) * 71 + 13), all = allScrolls();
  const of = (ri, not) => { for (let k = ri; k >= 0; k--) { const l = all.filter((id) => rarIx(id) === k && id !== not); if (l.length) return l[Math.floor(r() * l.length)]; } return ''; };
  const a = of(r() < 0.7 ? 0 : 1, ''), v = r(), b = of(lanternNight(day) ? 3 : v < 0.7 ? 1 : v < 0.97 ? 2 : 3, a);
  return [a, b];
}
export const slot2Open = () => regionOpen(SLOT2_REGION);
// det handlaren visar i dag: [{ slot, id, rar, price, sold, locked }]
export function scrollMarket() {
  const day = today(); if (S.rull.shop.day !== day) S.rull.shop = { day, sold: [] };
  return traderStock(day).map((id, slot) => ({ slot, id, rar: skillRar(id), price: scrollPrice(id), sold: S.rull.shop.sold.includes(slot), locked: slot === 1 && !slot2Open() })).filter((x) => x.id);
}
export function buyScroll(slot) {
  const it = scrollMarket().find((x) => x.slot === slot);
  if (!it || it.sold || it.locked || S.gold < it.price) return null;
  S.gold -= it.price; S.rull.shop.sold.push(slot);
  const g = addScroll(it.id); bumpDaily('market1'); persist();
  return g;
}
