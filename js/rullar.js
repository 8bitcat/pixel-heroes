// Färdighetsrullarna (Carl 18 dec: «köpa scrolls med färdigheter eller hitta skills som är common, rare, very rare och
// legendary … scrollen gör att man kan träna färdigheterna sen»). Här bor reglerna, utan något som ritas:
//   S.scrolls = { frost: 1, chain: 2 }   gillets rullsamling: antal rullar per färdighet (2 = en dubblett över)
//   S.rull                               rullsystemets eget läge (nya rullar, dagens kista, handlaren, albumet)
//   h.kan = ['frost']                    färdigheter hjälten kunde före rullarna (gamla sparfiler förlorar inget)
//   h.load = ['ember', 'frost', …]       de högst fyra färdigheter hjälten tar med i striden (saknas = Auto)
// En rulle låser upp färdigheten för träning i hela gillet och förbrukas inte. Klassens första färdighet kan hjälten
// från start. En färdighet kan användas i striden när den har tränats till rang I (eller stod i h.kan).
// Systemet läser bara SKILLS[id].rar (och .lv, .cls om de finns) och CLASSES[k].sk, så nya färdigheter kommer med av sig själva.
import { S, persist, pending } from './state.js';
import { CLASSES, CLS_ORDER, SKILLS } from './data.js';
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
