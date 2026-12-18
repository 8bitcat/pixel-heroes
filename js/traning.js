// Träningen hemma (Carl 18 dec: «hemma kan man gå till biblioteket och träna upp sina magiska färdigheter … vi behöver
// en miljö för de olika klasserna, magi, melee, ranged»). Här bor reglerna: vilken plats en klass tränar på, hur lång
// tid en rang tar och vad rangen ger. Det som ritas (platserna, scenen, rutorna) ligger i traningsvy.js.
//   h.skr = { ember: 2 }            färdighetens rang 0–5, sparad på hjälten
//   h.train = { id, t0, t1 }        hjälten tränar färdigheten id fram till t1 (heroState ger då 'train')
import { S, now, persist, heroState, upgrade, upCost } from './state.js';
import { CLASSES, SKILLS } from './data.js';
import { UPGRADES, UP_ORDER } from './data.js';
import { heroSkills, rankSkill } from './battle.js';
import { L } from './i18n.js';
import { say1 } from './app.js';
import { play } from './sound.js';

// platserna. En ny plats (t.ex. en musiksal för barden) = en rad här, en rad i CLASS_PLACE och en bakgrund i traningsvy.js
export const PLACES = {
  library: { name: ['The Library', 'Biblioteket'], icon: 'book', blurb: ['Mages, clerics and bards study spells here and try them on a straw dummy.', 'Här läser magiker, präster och barder in sina formler och provar dem på en halmdocka.'] },
  yard: { name: ['The Weapon Yard', 'Vapengården'], icon: 'sword', blurb: ['Guardians, berserkers and shadow dancers drill their moves against the quintain.', 'Här nöter väktare, bärsärkar och skuggdansare sina hugg mot den snurrande dockan.'] },
  range: { name: ['The Archery Range', 'Skjutbanan'], icon: 'bow', blurb: ['Rangers, rogues, harpooners and crossbow tinkers shoot and throw at targets near and far.', 'Här skjuter och kastar jägare, skälmar, harpunerare och armborstskyttar på tavlor nära och långt bort.'] },
  workshop: { name: ['The Alchemy Workshop', 'Alkemistverkstaden'], icon: 'flask', blurb: ['Alchemists brew by the cauldron and throw their flasks at a straw dummy. It often goes off in their face.', 'Här brygger alkemisterna vid kitteln och kastar sina flaskor på en halmdocka. Ofta smäller det i ansiktet.'] },
};
export const PLACE_ORDER = Object.keys(PLACES);
export const CLASS_PLACE = { mage: 'library', cleric: 'library', bard: 'library', guardian: 'yard', berserker: 'yard', rogue: 'range', ranger: 'range', alchemist: 'workshop', harpooner: 'range', shadow: 'yard', tinker: 'range' };
export const placeOf = (h) => CLASS_PLACE[h.cls] || 'yard';

// platserna byggs i gillet innan någon kan träna där. Uppgraderingen hittas via fältet place i UPGRADES (data.js), eller
// via up på platsen. En plats utan uppgradering är alltid öppen. Nivån sätter hur högt man kan träna: 1 → II, 2 → IV, 3 → V
export const RANK_CAP = [0, 2, 4, 5];
export const placeUp = (pl) => PLACES[pl]?.up || Object.keys(UPGRADES).find((k) => UPGRADES[k].place === pl) || '';
export const placeLevel = (pl) => { const k = placeUp(pl); return k ? Math.max(0, Math.min(3, S.up[k] | 0)) : 3; };
export const rankCap = (pl) => RANK_CAP[placeLevel(pl)];
// uppgraderingarna som visas: en träningsplats som inte finns än (PLACES) hoppas över
export const upList = () => UP_ORDER.filter((k) => !UPGRADES[k].place || PLACES[UPGRADES[k].place]);

export const MAX_RANK = 5;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
export const skillRank = (h, id) => Math.max(0, Math.min(MAX_RANK, (h && h.skr && h.skr[id]) | 0));
export const roman = (r) => ROMAN[Math.max(0, Math.min(MAX_RANK, r | 0))];
// « II» efter färdighetens namn (tomt på rang 0). src = hjälten eller stridsenheten (båda har skr)
export const rankTxt = (src, id) => { const r = skillRank(src, id); return r ? ' ' + ROMAN[r] : ''; };
export const unlockLv = (cls, id) => (CLASSES[cls]?.sk.find(([k]) => k === id) || [0, 1])[1];

// hur lång tid nästa rang tar (ms): 60 s för första rangen av den första färdigheten, längre för svårare
// färdigheter (högre upplåsningsnivå) och för högre rang
export const BASE_MS = 60e3;
export function trainMs(h, id) { return Math.round(BASE_MS * (1 + 0.5 * (unlockLv(h.cls, id) - 1)) * (1 + skillRank(h, id))); }

// träningen visas först när guiden är klar och första uppdraget är gjort
export const trainOpen = () => S.stats.quests > 0 && (S.seen.guide | 0) >= 10;   // från guidens träningssteg (m104)
// varför det inte går att träna just nu: 'build' = platsen är inte byggd, 'cap' = platsen måste byggas ut för nästa rang
export const trainBlock = (h, id) => { const lv = placeLevel(placeOf(h)), r = skillRank(h, id); return !lv ? 'build' : r < MAX_RANK && r >= RANK_CAP[lv] ? 'cap' : ''; };
export const canTrain = (h, id) => !!h && heroState(h) === 'home' && heroSkills(h).includes(id) && skillRank(h, id) < MAX_RANK && !trainBlock(h, id);
export function startTraining(h, id) {
  if (!canTrain(h, id)) return false;
  const t0 = now();
  h.train = { id, t0, t1: t0 + trainMs(h, id) };
  if (!S.seen.train) S.seen.train = 1;
  persist();
  return true;
}
// bygg (eller bygg ut) platsen om det är det som hindrar, och börja sedan träna: ett tryck i valet (rapporten u102)
export const buildCost = (h, id) => { const k = placeUp(placeOf(h)); return trainBlock(h, id) && k ? upCost(k) : null; };
export function buildAndTrain(h, id) {
  if (!h || heroState(h) !== 'home') return false;
  if (trainBlock(h, id)) { const k = placeUp(placeOf(h)); if (!k || !upgrade(k)) return false; }
  return startTraining(h, id);
}
// färdighetens sällsynthet. Förberett för rullsystemet: h.rar = { ember: 'rare' } på hjälten går före SKILLS[id].rar,
// och allt annat är 'common'. Valets kort (traningsvy.js) ritar ramen och namnet ur RARITY.
export const RARITY = {
  common: { n: ['Common', 'Vanlig'], col: '' },
  rare: { n: ['Rare', 'Sällsynt'], col: '#5a90dc', lite: '#b8d8ff' },
  vrare: { n: ['Very rare', 'Mycket sällsynt'], col: '#a874d0', lite: '#e0b8f0' },
  legendary: { n: ['Legendary', 'Legendarisk'], col: '#f0843c', lite: '#ffe070' },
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
    if (SKILLS[t.id]) h.skr[t.id] = Math.min(MAX_RANK, skillRank(h, t.id) + 1);
    delete h.train;
    justDone.set(h.id, { id: t.id, rank: skillRank(h, t.id), t: n });
    done.push([h, t.id]);
  }
  if (!done.length) return;
  persist();
  play('levelup', 0.7);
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
