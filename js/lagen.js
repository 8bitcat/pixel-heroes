// De två lägena utöver uppdragstavlan (rapporten s114, s115), utan sparläge och utan något som ritas, så att
// balansprovet (tools/tornsim.mjs) kan köra dem i node. Reglerna som rör sparfilen ligger i torn.js.
//   Det ändlösa tornet: svärm efter svärm tills gruppen faller. Var femte våning är en boss med en kista.
//   Veckans boss: en förstärkt boss, samma sort och samma särdrag för alla spelare den veckan.
import { towerWaves, monStats } from './battle.js';
import { BOSS } from './data.js';

// ---------- tornet ----------
export const TOWER_NAME = ['The Endless Tower', 'Det ändlösa tornet'];
export const TOWER_STEP = 0.75, CHEST_EVERY = 5;
// monstrens nivå på en våning: våning 1 = nivå 1, våning 20 = nivå 15, våning 40 = nivå 30
export const floorLevel = (f) => 1 + (f - 1) * TOWER_STEP;
// veckans särdrag i tornet (rapporten s207): samma för alla den veckan, bestämt av veckans namn som veckobossens. Det
// gäller alla monster i tornet, så det är hälften så starkt som veckobossens (namnen är samma).
export const TOWER_MODS = [
  { id: 'enraged', n: ['Enraged', 'Rasande'], d: ['Monsters hit 10% harder.', 'Monstren slår 10 % hårdare.'], atk: 1.1 },
  { id: 'ironclad', n: ['Ironclad', 'Järnklädd'], d: ['Monsters have 25% more defence. Magic helps.', 'Monstren har 25 % mer försvar. Magi hjälper.'], def: 1.25 },
  { id: 'swift', n: ['Swift', 'Kvick'], d: ['Monsters act 15% more often.', 'Monstren agerar 15 % oftare.'], spd: 1.15 },
  { id: 'giant', n: ['Giant', 'Jättelik'], d: ['Monsters have 15% more life.', 'Monstren har 15 % mer liv.'], hp: 1.15 },
];
export const towerMod = (week) => TOWER_MODS[hash('torn ' + week) % TOWER_MODS.length];
// week = veckans namn ('2026-W51'); utan vecka (balansprovet) blir det inget särdrag
export function towerQuest(from, reg, id, week) {
  const m = week ? towerMod(week) : null;
  return { id: String(id), qi: 0, mode: 'tower', name: TOWER_NAME, r: reg | 0, d: 2, kind: 'slime', client: '', min: 0, gold: 0, xp: 0, rep: 0,
    from, waves: towerWaves(from, CHEST_EVERY), lv0: floorLevel(from), lvStep: TOWER_STEP, rec: Math.max(1, Math.round(floorLevel(from + 2))),
    ...(m ? { week, mods: { hp: m.hp || 1, atk: m.atk || 1, def: m.def || 1, spd: m.spd || 1 }, modN: m.n } : {}) };
}

// ---------- veckans boss ----------
export const WEEKLY_NAME = ['Boss of the Week', 'Veckans boss'];
export const WEEKLY_TURNS = 40;    // så många turer (hjältarnas och bossens) står bossen kvar
export const WEEKLY_HP = 12;       // gånger en vanlig boss: den ska inte gå att fälla på ett försök
export const WEEKLY_ATK = 0.75;    // bossen slår lite lösare än på tavlan, så att gruppen hinner göra skada (och blir argare för varje tur)
// skadan på tre försök som ger rullen, räknat i en vanlig boss liv. Bossarna är olika svåra att skada, så målet följer
// sorten: ungefär två genomsnittliga försök (tools/tornsim.mjs).
export const WEEKLY_GOAL = { oak: 9, mire: 7.5, kraken: 7.5, dragon: 5.5, colossus: 5.5 };
// särdraget: samma för alla den veckan
export const WEEK_MODS = [
  { id: 'enraged', n: ['Enraged', 'Rasande'], d: ['Hits 20% harder.', 'Slår 20 % hårdare.'], atk: 1.2 },
  { id: 'ironclad', n: ['Ironclad', 'Järnklädd'], d: ['Has 50% more defence. Magic and piercing skills help.', 'Har 50 % mer försvar. Magi och genomborrande färdigheter hjälper.'], def: 1.5 },
  { id: 'swift', n: ['Swift', 'Kvick'], d: ['Acts 25% more often.', 'Agerar 25 % oftare.'], spd: 1.25 },
  { id: 'giant', n: ['Giant', 'Jättelik'], d: ['Has more life and hits 10% harder.', 'Har mer liv och slår 10 % hårdare.'], hp: 1.25, atk: 1.1 },
];
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// veckans boss ur veckans namn ('2026-W51'): samma för alla
export function weeklyBoss(week) { const h = hash('veckoboss ' + week); const r = h % 5; /* de fem första bossarna: Glödgruvornas boss ändrar inte veckans boss */ return { type: BOSS[r], r, mod: WEEK_MODS[(h >>> 8) % WEEK_MODS.length] }; }
// en vanlig boss liv på den nivån (måttet som målet räknas i)
export const weeklyNominal = (type, lv) => Math.round(monStats(type, lv + 1).hp * 0.6 * 1.05);
export const weeklyGoal = (week, lv) => { const t = weeklyBoss(week).type; return Math.round(weeklyNominal(t, lv) * (WEEKLY_GOAL[t] || 6)); };
export function weeklyQuest(week, lv, id) {
  const b = weeklyBoss(week), m = b.mod;
  return { id: String(id), qi: 0, mode: 'weekly', name: WEEKLY_NAME, week, r: b.r, d: 5, kind: 'slime', client: '', min: 0, gold: 0, xp: 0, rep: 0,
    waves: [[b.type]], lv0: lv, rec: lv, turns: WEEKLY_TURNS, boss: { hp: WEEKLY_HP * (m.hp || 1), atk: WEEKLY_ATK * (m.atk || 1), def: m.def || 1, spd: m.spd || 1 } };
}
