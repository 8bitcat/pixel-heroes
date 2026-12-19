// Dagens taktikgåta (rapporten s204): reglerna. En liten strid per dag, samma för alla: datumet är fröet, så alla får samma
// tre hjältar, samma fiender och samma slump utan någon server. Målet är att vinna på så få turer som möjligt.
// En tur = en handling av en hjälte (anfall, färdighet, försvar, genombrott). Stridsmotorn är den vanliga (battle.js),
// uppdraget har q.mode = 'gata' och egna vågor (q.waves), precis som tornet och veckans boss.
//   Stjärnor: 1 för att vinna, 2 för att vinna på högst par2 turer, 3 för högst par3 turer.
//   par2 = turerna gruppen behöver på Auto (samma frö ger samma strid), par3 = det bästa provet hittade (se solve()).
// Det som ritas ligger i gatavy.js. Filen går att köra i node (tools/gataprov.mjs).
//   S.gata = { day, tries, best, stars, won, streak, last, wins, total }
import { CLASSES, CLS_ORDER, FOES, NAMES, REGIONS } from './data.js';
import { newBattle, autoCmd, heroAct, monsterAct, current } from './battle.js';
import { S, today, setModeHook, goldKey } from './state.js';

export const GATA_START = '2026-12-19';   // gåta nummer 1
export const GATA_OPEN = 3;               // klarade uppdrag innan gåtan syns i salen
export const GATA_GOLD = 100, GATA_WEEK = 7;   // första vinsten för dagen ger 100 guld, sju dagar i rad med vinst ger en dryck
export const GATA_ID = 90001;             // hjältarna i gåtan har egna id som aldrig finns i gillet

// ---------- frö och slump ----------
const hashStr = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickR = (R, a) => a[Math.floor(R() * a.length) % a.length];
const dayNum = (d) => Math.round((Date.parse(d + 'T12:00:00Z') - Date.parse(GATA_START + 'T12:00:00Z')) / 864e5);
export const gataNo = (d = today()) => dayNum(d) + 1;

// ---------- en strid spelad till slutet av en regel för hjältarnas val ----------
// pol(B) → kommando eller null (då väljer Auto). Svarar { win, turns, dmg, log }.
// färdigheterna står i gåtan (h.sk), så att den blir likadan oavsett vilka moduler som är laddade (rullarnas regel)
const fresh = (P) => { const B = newBattle(P.q, P.heroes, null, 0, P.seed, false); B.units.forEach((u) => { const h = P.heroes.find((x) => GATA_ID + u.slot === x.id); if (u.side === 'h' && h) u.sk = h.sk.slice(); }); return B; };
export function play(P, pol, cap = 80) {
  const B = fresh(P);
  let turns = 0, guard = 0; const log = [];
  while (!B.over && guard++ < 2000) {
    const u = current(B); if (!u) break;
    if (u.side === 'm') { monsterAct(B); continue; }
    const cmd = (pol && pol(B)) || autoCmd(B);
    const ev = heroAct(B, cmd);
    if (!ev.length) { heroAct(B, { k: 'defend' }); }
    turns++; log.push(cmd.k[0]);
    if (turns >= cap) break;
  }
  const dmg = B.units.filter((u) => u.side === 'h').reduce((a, u) => a + (u.dmg | 0), 0);
  return { win: B.over === 'win', turns, dmg, log: log.join('') };
}
// det bästa provet: Auto med lite slump i valen (en annan färdighet, ett annat mål), 60 försök, med samma frö varje dag
function solve(P, n = 60) {
  const R = rng(P.seed ^ 0x51ed), best = { turns: 0 };
  for (let k = 0; k < n; k++) {
    const eps = 0.15 + (k % 4) * 0.1;
    const pol = (B) => {
      if (R() >= eps) return null;
      const u = current(B), foes = B.units.filter((x) => x.side === 'm' && !x.ko);
      const opts = [{ k: 'attack', tgt: pickR(R, foes).id }, ...u.sk.map((id) => ({ k: 'skill', id, tgt: pickR(R, foes).id }))];
      if (u.lim >= 100) opts.push({ k: 'limit', tgt: pickR(R, foes).id });
      return pickR(R, opts);
    };
    const r = play(P, pol);
    if (r.win && (!best.turns || r.turns < best.turns)) Object.assign(best, r);
  }
  return best;
}

// ---------- dagens gåta ----------
const POOL_HERO = CLS_ORDER;
function build(day, salt) {
  const R = rng(hashStr('gata:' + day + ':' + salt));
  const r = Math.floor(R() * REGIONS.length) % REGIONS.length;
  // tre olika klasser, högst en av dem som mest stöttar (präst, barde)
  let cls = [];
  for (let g = 0; g < 50 && cls.length < 3; g++) { const c = pickR(R, POOL_HERO); if (cls.includes(c)) continue; if ((c === 'cleric' || c === 'bard') && cls.some((x) => x === 'cleric' || x === 'bard')) continue; cls.push(c); }
  const lvl = 4 + r * 3 + Math.floor(R() * 3);
  const names = []; while (names.length < 3) { const n = pickR(R, NAMES); if (!names.includes(n)) names.push(n); }
  const heroes = cls.map((c, i) => ({ id: GATA_ID + i, name: names[i], cls: c, lvl, xp: 0, gear: { w: '', a: '', t: '' }, skin: Math.floor(R() * 5), hair: Math.floor(R() * 5), skr: {}, sk: CLASSES[c].sk.filter(([, l]) => lvl >= l).map(([id]) => id).slice(0, 4) }));
  const kinds = Object.keys(FOES), kind = pickR(R, kinds), pool = FOES[kind][r].split(' ');
  const waves = [[pickR(R, pool), pickR(R, pool)], [pickR(R, pool), pickR(R, pool), pickR(R, pool)]];
  if (R() < 0.35) waves[0].push(pickR(R, pool));
  const lv0 = Math.max(1, lvl - 1 + Math.floor(R() * 2)), seed = hashStr('strid:' + day + ':' + salt) & 0x7fffffff;
  const q = { id: 'gata-' + day, mode: 'gata', day, no: gataNo(day), r, d: 2, kind, waves, lv0, lvStep: 1, rec: lvl, gold: 0, xp: 0, rep: 0, name: ['Daily Tactics Puzzle', 'Dagens taktikgåta'] };
  return { day, no: q.no, q, heroes, seed, salt };
}
// gåtan för ett datum: fienderna så starka som möjligt men så att Auto ändå vinner (på 8–40 turer). Då måste spelaren
// tänka för att slå Auto. par2 = Auto, par3 = det bästa provet.
const memo = new Map();
export function puzzle(day = today()) {
  if (memo.has(day)) return memo.get(day);
  let P = null, last = null;
  for (let salt = 0; salt < 12 && !P; salt++) {
    const p = build(day, salt), base = p.q.lv0;
    for (const off of [4, 3, 2, 1, 0]) {
      p.q.lv0 = base + off;
      const a = play(p, null);
      if (!last || a.win) last = { p, a, lv0: p.q.lv0 };
      if (a.win && a.turns >= 8 && a.turns <= 40) { P = Object.assign(p, { auto: a.turns }); break; }
    }
  }
  if (!P) { last.p.q.lv0 = last.lv0; P = Object.assign(last.p, { auto: last.a.turns || 30 }); }
  const best = solve(P);
  P.par2 = P.auto; P.par3 = Math.min(P.auto, best.turns || P.auto);
  if (P.par3 === P.par2 && P.par2 > 8) P.par3 = P.par2 - 1;   // tre stjärnor ska alltid kräva mer än Auto
  memo.set(day, P);
  return P;
}
export const starsFor = (P, win, turns) => (!win ? 0 : turns <= P.par3 ? 3 : turns <= P.par2 ? 2 : 1);

// ---------- sparfilen ----------
export function gata() {
  if (!S.gata || typeof S.gata !== 'object') S.gata = { day: '', tries: 0, best: 0, stars: 0, won: 0, streak: 0, last: '', wins: 0, total: 0, log: '' };
  const g = S.gata;
  if (g.day !== today()) { g.day = today(); g.tries = 0; g.best = 0; g.stars = 0; g.won = 0; g.log = ''; g.dmg = 0; }
  return g;
}
export const gataOpen = () => (S.stats.quests | 0) >= GATA_OPEN;
export const gataPlayed = () => gata().tries > 0;
// en strid i gåtan: hjältarna finns bara i striden, och inget bord eller ingen dryck används
export function gataBattle() {
  const P = puzzle();
  const B = fresh(P);
  B.ids = []; B.gn = 0; B.gl = ''; B.t0 = Date.now();
  return B;
}
// en hjältes handling räknas (gatavy.js ropar den från G.onBattleCmd)
export function gataCount(B, cmd) { if (!B || B.q.mode !== 'gata' || !cmd) return; B.gn = (B.gn | 0) + 1; B.gl = (B.gl || '') + (cmd.k || 'a')[0]; }

const prevDay = (d) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); };
function finish(B) {
  const g = gata(), P = puzzle(B.q.day || today()), same = B.q.day === today();
  const win = B.over === 'win', turns = B.gn | 0, stars = starsFor(P, win, turns);
  const dmg = B.units.filter((u) => u.side === 'h').reduce((a, u) => a + (u.dmg | 0), 0);
  let gold = 0, potion = 0, firstWin = false, newBest = false;
  if (same) {
    g.tries++;
    if (win) {
      if (!g.won) {
        firstWin = true; g.won = 1; g.wins = (g.wins | 0) + 1;
        g.streak = g.last === prevDay(today()) ? (g.streak | 0) + 1 : 1; g.last = today();
        gold = GATA_GOLD * (goldKey() ? 2 : 1); S.gold += gold;
        if (g.streak % GATA_WEEK === 0) { potion = 1; S.potions = (S.potions | 0) + 1; }
      }
      if (!g.best || turns < g.best) { newBest = true; g.total = (g.total | 0) + Math.max(0, stars - (g.stars | 0)); g.best = turns; g.stars = Math.max(g.stars | 0, stars); g.log = B.gl || ''; g.dmg = dmg; }
    }
  }
  return { mode: 'gata', t: Date.now(), no: P.no, day: P.day, win, fled: B.over === 'fled', turns, stars, par2: P.par2, par3: P.par3, dmg, log: B.gl || '', gold, potion, firstWin, newBest, best: g.best, bestStars: g.stars, streak: g.streak | 0, heroes: [], ups: [], r: B.q.r, res: win ? 'ok' : 'fail' };
}
setModeHook(finish, 'gata');
