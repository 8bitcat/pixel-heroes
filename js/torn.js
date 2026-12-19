// Det ändlösa tornet och veckans boss (rapporten s114, s115): reglerna som rör sparfilen. Det som ritas ligger i
// tornvy.js, och striden är den vanliga (battle.js läser q.mode, q.waves, q.lv0 …; uppdragen byggs i lagen.js).
//   S.torn  = { best, day, got: [5, 10], runs, wk }    bästa våningen, dagens öppnade kistvåningar och veckans bästa
//                                                       wk = { w: '2026-W51', best } (topplistan för veckan, s207)
//   S.vecka = { w, tries, dmg, best, lv, goal, won }   veckans försök, skadan sammanlagt och om rullen är hämtad
import { S, persist, now, today, weekOf, heroById, gainXp, goldKey, openRegions, setModeHook, freeTables, bumpDaily } from './state.js';
import { give, rollRar, pickScroll } from './rullar.js';
import { bossDamage } from './battle.js';
import { towerQuest, towerMod, weeklyQuest, weeklyBoss, weeklyGoal, CHEST_EVERY } from './lagen.js';

export const TOWER_OPEN = 3, WEEKLY_OPEN = 8;      // antal klarade uppdrag innan läget öppnas
export const WEEKLY_TRIES = 3, TOWER_CHESTS = 3;   // försök per vecka, tornkistor per dag
export const GC_WEEKLY = 'pixelheroes.lb.weekboss';   // Game Center-topplistan (veckovis, skapas i App Store Connect)
export const GC_TOWER = 'pixelheroes.lb.towerweek';   // veckans bästa våning i tornet (veckovis, rapporten s207)

// ---------- tornet ----------
export function tower() {
  if (!S.torn || typeof S.torn !== 'object') S.torn = { best: 0, day: '', got: [], runs: 0 };
  if (S.torn.day !== today()) { S.torn.day = today(); S.torn.got = []; }
  const w = weekOf(today());
  if (!S.torn.wk || S.torn.wk.w !== w) S.torn.wk = { w, best: 0 };
  return S.torn;
}
const cleared = () => S.stats.quests - (S.stats.fled | 0);   // klarade uppdrag: flykt räknas inte (rapporten m207)
export const towerOpen = () => cleared() >= TOWER_OPEN;
// den som nått våning 10 kan börja högre upp: fem våningar under den senaste kistvåningen
export const towerCheckpoint = () => { const b = tower().best; return b >= 10 ? 1 + CHEST_EVERY * (Math.floor(b / CHEST_EVERY) - 1) : 1; };
export const towerChestsLeft = () => Math.max(0, TOWER_CHESTS - tower().got.length);
// tornkistan: chansen till en rulle är 35 % + 1 % per våning (högst 75 %), sällsyntheten följer våningen (var tionde
// våning ett område upp) och slås två gånger. Bosskistan på tavlan ger 20–50 %.
export const towerScrollP = (f) => Math.min(0.75, 0.35 + f * 0.01);
export function towerNew(from) {
  const f = from === towerCheckpoint() ? from : 1, open = openRegions(), blk = Math.floor((f - 1) / CHEST_EVERY);
  return towerQuest(f, open[blk % open.length], Date.now(), weekOf(today()));
}
export const towerWeekMod = () => towerMod(weekOf(today()));
function towerFinish(B) {
  const q = B.q, t = tower(), cleared = B.wave + (B.over === 'win' ? 1 : 0), top = q.from - 1 + cleared, k = goldKey() ? 2 : 1;
  const hs = (B.ids || []).map(heroById).filter(Boolean);
  let gold = Math.max(0, (B.loot | 0) - (B.stolen | 0)), xp = 0;
  for (let f = q.from; f <= top; f++) { gold += Math.round(5 + f * 2) * k; xp += 3 + f * 0.6; }
  xp = Math.round(xp * (1 + 0.25 * S.up.yard));
  const chests = [];
  for (let f = q.from; f <= top; f++) {
    if (f % CHEST_EVERY || t.got.includes(f) || t.got.length >= TOWER_CHESTS) continue;
    t.got.push(f);
    const ch = { floor: f, gold: (30 + f * 8) * k, scroll: null };
    if (Math.random() < towerScrollP(f)) { const id = pickScroll(Math.random, rollRar(Math.random, Math.min(4, Math.floor(f / 10)), true)); const g = id ? give(id) : null; if (g) ch.scroll = { ...g, src: 'tower' }; }
    gold += ch.gold; chests.push(ch);
  }
  const newBest = top > (t.best | 0);
  if (newBest) t.best = top;
  const wkBest = (!q.week || q.week === t.wk.w) && top > (t.wk.best | 0);   // räknas på veckan klättringen började
  if (wkBest) t.wk.best = top;
  t.runs = (t.runs | 0) + 1;
  S.gold += gold;
  const ups = gainXp(hs, xp);
  // gruppen vilar efteråt som efter ett uppdrag: 45 s och 12 s per klarad våning, högst 10 minuter (Rastställe kortar)
  const t0 = now(), rest = Math.min(600, 45 + 12 * cleared) * (1 - 0.1 * S.up.stable) * 1000, g = B.units.find((u) => u.guest);
  const slim = { ...q, waves: [], top };
  if (hs.length) S.parties.push({ id: `${t0}`, q: slim, heroes: B.ids.slice(), guest: g ? { namn: g.name, klass: g.cls, niva: g.lvl, kod: B.guestKod || '' } : null, t0, t1: t0 + rest, res: 'ok', seed: 0, paid: true });
  if (cleared > 0) bumpDaily('send3');
  return { mode: 'tower', t: t0, from: q.from, top, cleared, best: t.best, newBest, wkBest, wk: t.wk.best, gold, xp, ups, chests, heroes: (B.ids || []).slice(), fled: B.over === 'fled', r: q.r, res: cleared > 0 ? 'ok' : 'fail', scroll: chests.map((c) => c.scroll).filter(Boolean)[0] || null, left: towerChestsLeft() };
}

// ---------- veckans boss ----------
export function weekly() {
  const w = weekOf(today());
  if (!S.vecka || S.vecka.w !== w) S.vecka = { w, tries: 0, dmg: 0, best: 0, lv: 0, goal: 0, won: 0 };
  const v = S.vecka;
  if (!v.lv) {   // bossens nivå sätts första gången i veckan: snittet av gillets tre högsta hjältar, + 1 från nivå 6
    const top = S.heroes.map((h) => h.lvl || 1).sort((a, b) => b - a).slice(0, 3);
    const avg = Math.round(top.reduce((a, b) => a + b, 0) / Math.max(1, top.length));
    v.lv = Math.max(2, avg + (avg >= 6 ? 1 : 0));
    v.goal = weeklyGoal(w, v.lv);
  }
  return v;
}
export const weeklyOpen = () => cleared() >= WEEKLY_OPEN;
export const weeklyLeft = () => Math.max(0, WEEKLY_TRIES - weekly().tries);
export const weeklyInfo = () => ({ ...weeklyBoss(weekly().w), ...weekly() });
export const weeklyNew = () => { const v = weekly(); return weeklyQuest(v.w, v.lv, Date.now()); };
// belöningen: en säker Very rare-rulle (finns ingen än tas närmaste lägre). Ges när skadan på veckans försök når målet,
// eller när Game Center visar att spelaren ligger i den övre halvan av topplistan (claimByRank).
function reward(v) {
  if (v.won) return null;
  const id = pickScroll(Math.random, 2, { noDup: true }), g = id ? give(id) : null;
  v.won = 1;
  return g ? { ...g, src: 'weekly' } : null;
}
export const weeklyReached = () => { const v = weekly(); return v.dmg >= v.goal; };
export function claimByRank(rank, total) {
  const v = weekly();
  if (v.won || !v.tries || !(rank >= 1) || !(total >= 1) || rank > Math.ceil(total / 2)) return null;
  const sc = reward(v); persist();
  return sc || { none: true };
}
function weeklyFinish(B) {
  const v = weekly(), dmg = Math.max(0, bossDamage(B) | 0), hs = (B.ids || []).map(heroById).filter(Boolean);
  // ett försök räknas på veckan striden började (appen kan ha legat över midnatt till måndag)
  const same = B.q.week === v.w;
  if (same) { v.tries = Math.min(WEEKLY_TRIES, v.tries + 1); v.dmg += dmg; v.best = Math.max(v.best, dmg); }
  const some = dmg > 0 ? 1 : 0;   // inget för den som flyr direkt
  const gold = some * Math.round((40 + (B.q.lv0 | 0) * 12) * (goldKey() ? 2 : 1)), xp = some * Math.round((10 + (B.q.lv0 | 0) * 4) * (1 + 0.25 * S.up.yard));
  S.gold += gold;
  const ups = gainXp(hs, xp);
  const scroll = same && v.dmg >= v.goal ? reward(v) : null;
  S.stats.weekly = (S.stats.weekly | 0) + 1;
  return { mode: 'weekly', t: now(), week: v.w, dmg, total: v.dmg, goal: v.goal, tries: v.tries, left: weeklyLeft(), gold, xp, ups, scroll, won: !!v.won, heroes: (B.ids || []).slice(), fled: B.over === 'fled', r: B.q.r, res: 'ok' };
}

setModeHook((B) => (B.q.mode === 'tower' ? towerFinish(B) : weeklyFinish(B)));
// kan en grupp ge sig av nu? '' = ja, annars varför inte
export const modeBlock = (mode) => (S.battle ? 'battle' : freeTables() <= 0 ? 'tables' : mode === 'weekly' && weeklyLeft() <= 0 ? 'tries' : '');
// Game Center: veckans sammanlagda skada (js/gamecenter.js skickar den när den har blivit högre)
export const gcWeekly = () => { const v = weekly(); return { id: GC_WEEKLY, week: v.w, score: v.dmg | 0 }; };
export const gcTowerWeek = () => { const t = tower(); return { id: GC_TOWER, week: t.wk.w, score: t.wk.best | 0 }; };
