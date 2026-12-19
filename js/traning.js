// Träningen hemma (Carl 18 dec: «hemma kan man gå till biblioteket och träna upp sina magiska färdigheter … vi behöver
// en miljö för de olika klasserna, magi, melee, ranged»). Här bor reglerna: vilken plats en klass tränar på, hur lång
// tid en rang tar och vad rangen ger. Det som ritas (platserna, scenen, rutorna) ligger i traningsvy.js.
//   h.skr = { ember: 2 }            färdighetens rang 0–5, sparad på hjälten
//   h.train = { id, t0, t1, pl }    hjälten tränar färdigheten id fram till t1 på platsen pl (heroState ger då 'train')
import { S, now, persist, heroState, upgrade, upCost } from './state.js';
import { CLASSES, SKILLS } from './data.js';
import { UPGRADES, UP_ORDER } from './data.js';
import { rankSkill } from './battle.js';
import { hasScroll, needLv, classSkills, learned, spare, takeSpare, rarIx, skillRar, RARS, RAR_MUL } from './rullar.js';
import { L } from './i18n.js';
import { say1 } from './app.js';
import { play } from './sound.js';

// platserna. En ny plats (t.ex. en musiksal för barden) = en rad här, en rad i CLASS_PLACE och en bakgrund i traningsvy.js
export const PLACES = {
  library: { name: ['The Library', 'Biblioteket'], icon: 'book', blurb: ['Mages and clerics study spells here and try them on a straw dummy.', 'Här läser magiker och präster in sina formler och provar dem på en halmdocka.'] },
  yard: { name: ['The Weapon Yard', 'Vapengården'], icon: 'sword', blurb: ['Guardians, berserkers and shadow dancers drill their moves against the quintain.', 'Här nöter väktare, bärsärkar och skuggdansare sina hugg mot den snurrande dockan.'] },
  range: { name: ['The Archery Range', 'Skjutbanan'], icon: 'bow', blurb: ['Rangers, rogues, harpooners and crossbow tinkers shoot and throw at targets near and far.', 'Här skjuter och kastar jägare, skälmar, harpunerare och armborstskyttar på tavlor nära och långt bort.'] },
  workshop: { name: ['The Alchemy Workshop', 'Alkemistverkstaden'], icon: 'flask', blurb: ['Alchemists brew by the cauldron and throw their flasks at a straw dummy. It often goes off in their face.', 'Här brygger alkemisterna vid kitteln och kastar sina flaskor på en halmdocka. Ofta smäller det i ansiktet.'] },
  music: { name: ['The Music Hall', 'Musiksalen'], icon: 'music', blurb: ['Bards read the notes at the stand and sing to a straw dummy. The chime of bells rings along and the echo answers.', 'Här läser barderna noterna vid notstället och sjunger för en halmdocka. Klockspelet ringer med och ekot svarar.'] },
};
export const PLACE_ORDER = Object.keys(PLACES);
export const CLASS_PLACE = { mage: 'library', cleric: 'library', bard: 'music', guardian: 'yard', berserker: 'yard', rogue: 'range', ranger: 'range', alchemist: 'workshop', harpooner: 'range', shadow: 'yard', tinker: 'range' };
// Platsen står i h.train medan hjälten tränar. Barden tränade i biblioteket innan musiksalen fanns (s116): en bard som
// redan tränar utan sparad plats (en äldre sparfil) tränar klart i biblioteket.
export const placeOf = (h) => (h.train && (PLACES[h.train.pl] ? h.train.pl : h.cls === 'bard' ? 'library' : '')) || CLASS_PLACE[h.cls] || 'yard';

// platserna byggs i gillet innan någon kan träna där. Uppgraderingen hittas via fältet place i UPGRADES (data.js), eller
// via up på platsen. En plats utan uppgradering är alltid öppen. Nivån sätter vilken sällsynthet man kan träna där
// (rapporten s107): 1 Common, 2 Rare, 3 Very rare, 4 Legendary. Rang I–V går alltid att träna; tiden gör resten (trainMs).
export const PLACE_MAX = 4;
export const RANK_CAP = [0, 5, 5, 5, 5];   // inget rangtak längre; står kvar för äldre kod som frågar
export const placeUp = (pl) => PLACES[pl]?.up || Object.keys(UPGRADES).find((k) => UPGRADES[k].place === pl) || '';
// platsens nivå 0–4 (0 = inte byggd). Hallbilderna och salens valv läser nivån här.
export const placeLevel = (pl) => { const k = placeUp(pl); return k ? Math.max(0, Math.min(PLACE_MAX, S.up[k] | 0)) : PLACE_MAX; };
export const rankCap = () => MAX_RANK;
// sällsyntheten en nivå tränar ('' på nivå 0), och nivån en färdighet kräver
export const levelRar = (lv) => RARS[Math.max(0, Math.min(PLACE_MAX, lv | 0)) - 1] || '';
export const placeRar = (pl) => levelRar(placeLevel(pl));
export const placeNeed = (id) => rarIx(id) + 1;
// uppgraderingarna som visas: en träningsplats som inte finns än (PLACES) hoppas över
export const upList = () => UP_ORDER.filter((k) => !UPGRADES[k].place || PLACES[UPGRADES[k].place]);

export const MAX_RANK = 5;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
export const skillRank = (h, id) => Math.max(0, Math.min(MAX_RANK, (h && h.skr && h.skr[id]) | 0));
export const roman = (r) => ROMAN[Math.max(0, Math.min(MAX_RANK, r | 0))];
// « II» efter färdighetens namn (tomt på rang 0). src = hjälten eller stridsenheten (båda har skr)
export const rankTxt = (src, id) => { const r = skillRank(src, id); return r ? ' ' + ROMAN[r] : ''; };
export const unlockLv = (cls, id) => needLv(id);   // hjältens nivå för att träna färdigheten (sällsyntheten sätter den, js/rullar.js)

// hur lång tid nästa rang tar (ms): 60 s för rang I av en Common, gånger rangen som tränas (rang V = 5 min), gånger
// sällsynthetens faktor: Common ×1, Rare ×2,5, Very rare ×6, Legendary ×15 (hela vägen I–V: 15 min … 3 tim 45 min)
export const BASE_MS = 60e3;
export function trainMs(h, id) { return Math.round(BASE_MS * RAR_MUL[skillRar(id)] * (1 + skillRank(h, id))); }

// träningen visas först när guiden är klar och första uppdraget är gjort
export const trainOpen = () => S.stats.quests > 0 && (S.seen.guide | 0) >= 10;   // från guidens träningssteg (m104)
// varför det inte går att träna just nu: 'scroll' = gillet har inte rullen, 'level' = hjälten har för låg nivå,
// 'build' = platsen är inte byggd, 'cap' = platsen måste byggas ut
export const trainBlock = (h, id) => { const lv = placeLevel(placeOf(h)); return !hasScroll(id) ? 'scroll' : (h.lvl || 1) < needLv(id) ? 'level' : !lv ? 'build' : placeNeed(id) > lv ? 'cap' : ''; };
export const canTrain = (h, id) => !!h && heroState(h) === 'home' && classSkills(h.cls).includes(id) && skillRank(h, id) < MAX_RANK && !trainBlock(h, id);
// Träna tillsammans (rapporten s117): tränar en annan hjälte på samma plats går det 15 % fortare för båda, och finns
// en mästare (rang V i färdigheten) av samma klass hemma lär den ut färdigheten på halva tiden.
export const DUO = 0.85, MASTER = 0.5;
export const duoPartner = (h) => S.heroes.find((x) => x !== h && heroState(x) === 'train' && placeOf(x) === placeOf(h)) || null;
export const masterOf = (h, id) => S.heroes.find((x) => x !== h && x.cls === h.cls && skillRank(x, id) >= MAX_RANK && /^(home|train)$/.test(heroState(x))) || null;
export const trainTime = (h, id) => Math.round(trainMs(h, id) * (duoPartner(h) ? DUO : 1) * (masterOf(h, id) ? MASTER : 1));
export function startTraining(h, id) {
  if (!canTrain(h, id)) return false;
  const t0 = now(), duo = duoPartner(h), master = masterOf(h, id);
  h.train = { id, t0, t1: t0 + trainTime(h, id), pl: placeOf(h) };
  if (master) h.train.by = master.id;
  // den som redan tränade här får också sin tid kortad, en gång: 15 % av det som är kvar
  if (duo) { h.train.duo = duo.id; if (!duo.train.duo) { duo.train.t1 = t0 + Math.round(Math.max(0, duo.train.t1 - t0) * DUO); duo.train.duo = h.id; } }
  if (!S.seen.train) S.seen.train = 1;
  persist();
  return true;
}
// bygg (eller bygg ut) platsen om det är det som hindrar, och börja sedan träna: ett tryck i valet (rapporten u102)
const needsBuild = (h, id) => { const b = trainBlock(h, id); return b === 'build' || b === 'cap'; };
export const buildCost = (h, id) => { const k = placeUp(placeOf(h)); return needsBuild(h, id) && k ? upCost(k) : null; };
// ger 2 = byggt och tränar, 1 = byggt men platsen räcker inte än, 0 = ingenting hände
export function buildAndTrain(h, id) {
  if (!h || heroState(h) !== 'home') return 0;
  let built = 0;
  if (trainBlock(h, id)) { const k = placeUp(placeOf(h)); if (!needsBuild(h, id) || !k || !upgrade(k)) return 0; built = 1; }
  return startTraining(h, id) ? 2 : built;
}
// en dubblett av rullen ger nästa rang direkt, utan väntan (rapporten s101). Hjälten ska kunna träna färdigheten.
export const canUseSpare = (h, id) => spare(id) > 0 && canTrain(h, id);
export function useSpare(h, id) {
  if (!canUseSpare(h, id) || !takeSpare(id)) return false;
  if (!h.skr) h.skr = {};
  h.skr[id] = skillRank(h, id) + 1;
  if (h.skr[id] === 1) learned(h, id);
  persist();
  return true;
}
// färdighetens sällsynthet. Förberett för rullsystemet: h.rar = { ember: 'rare' } på hjälten går före SKILLS[id].rar,
// och allt annat är 'common'. Valets kort (traningsvy.js) ritar ramen och namnet ur RARITY.
export const RARITY = {
  common: { n: ['Common', 'Vanlig'], col: '#8c96a6', lite: '#d4dae6', dark: '#4a5068', ton: 'steel' },
  rare: { n: ['Rare', 'Sällsynt'], col: '#5a90dc', lite: '#b8d8ff', dark: '#2c4c8c', ton: 'water' },
  vrare: { n: ['Very rare', 'Mycket sällsynt'], col: '#a874d0', lite: '#e0b8f0', dark: '#5c3484', ton: 'dark' },
  legendary: { n: ['Legendary', 'Legendarisk'], col: '#f6d050', lite: '#fff0a0', dark: '#a87020', ton: 'gold' },
};
export const RARITY_ORDER = Object.keys(RARITY);
export const rarityOf = (h, id) => { const r = (h && h.rar && h.rar[id]) || SKILLS[id]?.rar || 'common'; return RARITY[r] ? r : 'common'; };
export function cancelTraining(h) { if (!h || !h.train) return false; delete h.train; persist(); return true; }
export const trainers = () => S.heroes.filter((h) => heroState(h) === 'train');
export const trainLeft = (h) => (h.train ? Math.max(0, h.train.t1 - now()) : 0);
export const trainFrac = (h) => (h.train ? Math.max(0, Math.min(1, (now() - h.train.t0) / Math.max(1, h.train.t1 - h.train.t0))) : 1);

// tiden är ute: rangen stiger, hjälten är hemma igen och spelaren får ett meddelande. Anropas varje bildruta (main.js).
export const justDone = new Map();   // hjältens id → { id, rank, t } (scenen visar segern om den är öppen)
export function tickTraining() {
  const n = now(), done = [];
  for (const h of S.heroes) {
    const t = h.train; if (!t || t.t1 > n) continue;
    if (!h.skr) h.skr = {};
    if (SKILLS[t.id]) { h.skr[t.id] = Math.min(MAX_RANK, skillRank(h, t.id) + 1); if (h.skr[t.id] === 1) learned(h, t.id); }
    delete h.train;
    justDone.set(h.id, { id: t.id, rank: skillRank(h, t.id), t: n });
    done.push([h, t.id]);
  }
  if (!done.length) return;
  persist();
  play('skill_up', 0.7);   // färdigheten har gått upp en rang (reserv: levelup)
  if (done.length === 1) { const [h, id] = done[0]; say1(L(['{0} finished training: {1} is now rank {2}!', '{0} har tränat klart: {1} har nu rang {2}!'], h.name, L(SKILLS[id]?.n || ''), skillRank(h, id))); }
  else say1(L(['{0} heroes have finished training!', '{0} hjältar har tränat klart!'], done.length));
  try { window.stats8?.h('traning_klar'); } catch { /* ingen statistik */ }
}

// vad en rang ger, som text: «Kraft +20 %», «4 turer», «70 % chans»
export function rankEffect(id, r) {
  const s = SKILLS[id]; if (!s) return '';
  if (s.p) return L(['Power +{0}%', 'Kraft +{0} %'], r * 10);
  const k = rankSkill(s, r), out = [];
  if (k.turns) out.push(L(['{0} turns', '{0} turer'], k.turns));
  if (k.chance) out.push(L(['{0}% chance', '{0} % chans'], Math.round(k.chance * 100)));
  return out.join(', ');
}
// nästa rang som faktiskt ändrar något (buffar utan chans får sin extra tur vid rang 3 och 5)
export function nextGainRank(id, r) { for (let k = r + 1; k <= MAX_RANK; k++) if (rankEffect(id, k) !== rankEffect(id, r)) return k; return 0; }
