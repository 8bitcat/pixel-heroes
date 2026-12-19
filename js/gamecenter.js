// Game Center (1.1): prestationer och topplistor. Pluginet är vårt eget (ios-linux/mall/GameCenterPlugin.swift,
// jsName GameCenter, samma som Hollowmere och Imperium). Id:na skapas i App Store Connect med asc/asc-gamecenter.mjs
// och måste vara samma som i js/mal.js. Inloggningen är tyst, spelet väntar aldrig på Game Center, och utan
// inloggning händer ingenting. En prestation rapporteras en gång, en topplista bara när resultatet blivit bättre.
import { gcAchievements, gcScores } from './mal.js';

const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const GC = () => (native() ? window.Capacitor?.Plugins?.GameCenter || null : null) || window.__gcTest || null;
const KEY = 'pixelheroes.gc';
let mem; try { mem = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { mem = {}; }
if (!mem || typeof mem !== 'object') mem = {};
mem.done ||= []; mem.best ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* fullt */ } };
let inne = false, busy = false;

export const gcAvailable = () => !!GC();

export async function gcCheck() {
  const g = GC();
  if (!g || !inne || busy) return;
  busy = true;
  try {
    let done = [], score = {};
    try { done = gcAchievements() || []; score = gcScores() || {}; } catch { return; }
    for (const id of done) {
      if (mem.done.includes(id)) continue;
      const r = await g.reportAchievement({ id, percent: 100 }).catch(() => null);
      if (r?.ok) { mem.done.push(id); save(); }
    }
    for (const [id, v0] of Object.entries(score)) {
      const v = Math.floor(Number(v0) || 0);
      if (!(v > (mem.best[id] | 0))) continue;
      const r = await g.submitScore({ leaderboardId: id, score: v }).catch(() => null);
      if (r?.ok) { mem.best[id] = v; save(); }
    }
  } finally { busy = false; }
}

// Veckans boss (rapporten s115): topplistan börjar om varje vecka, så det bästa resultatet minns per vecka.
export async function gcWeeklyScore({ id, week, score }) {
  const g = GC(); score = Math.floor(Number(score) || 0);
  if (!g || !inne || !(score > 0)) return false;
  const m = mem.wk && mem.wk[id];
  if (m && m.w === week && m.v >= score) return true;
  const r = await g.submitScore({ leaderboardId: id, score }).catch(() => null);
  if (!r?.ok) return false;
  mem.wk = { ...(mem.wk || {}), [id]: { w: week, v: score } }; save();
  return true;
}
// spelarens plats på en topplista → { rank, total }, eller null (inte inloggad, ingen plats än, äldre app utan loadRank)
export async function gcRank(id) {
  const g = GC();
  if (!g?.loadRank || !inne) return null;
  const r = await g.loadRank({ leaderboardId: id }).catch(() => null);
  return r?.ok && r.rank > 0 ? { rank: r.rank | 0, total: Math.max(r.rank | 0, r.total | 0) } : null;
}

async function signIn() { const g = GC(); if (!g) return; try { inne = !!(await g.signIn())?.inloggad; } catch { inne = false; } }

// → 'ok' | 'login' (spelaren måste logga in i Inställningar) | 'none'
export async function gcShow() {
  const g = GC();
  if (!g) return 'none';
  let r = null;
  try { r = await g.show(); } catch { r = null; }
  setTimeout(() => signIn().then(gcCheck), 4000);
  return r?.ok === false && r?.inloggad === false ? 'login' : 'ok';
}

export function gcStart() {
  if (!GC()) return;
  setTimeout(() => signIn().then(gcCheck), 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !inne) signIn().then(gcCheck); });
}
