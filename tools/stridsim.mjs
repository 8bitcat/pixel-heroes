// Balansprov för stridsmotorn: kör många automatiska strider per område och svårighet.
// node tools/stridsim.mjs [antal]
import { newBattle, autoStep, recLevel, threat } from '../js/battle.js';
import { ITEMS } from '../js/data.js';
const N = +process.argv[2] || 300; if (process.argv[3]) globalThis.__MT = JSON.parse(process.argv[3]);
const parties = { 0: ['guardian', 'mage', 'cleric'], 1: ['guardian', 'rogue', 'cleric'], 2: ['ranger', 'mage', 'cleric'], 3: ['berserker', 'guardian', 'cleric'], 4: ['bard', 'berserker', 'mage'] };
const wpn = { guardian: 'blade', mage: 'staff', cleric: 'staff', rogue: 'blade', ranger: 'bow', berserker: 'blade', bard: 'staff' };
const arm = { guardian: 'heavy', mage: 'robe', cleric: 'robe', rogue: 'light', ranger: 'light', berserker: 'heavy', bard: 'light' };
const gearFor = (cls, t) => t < 0 ? {} : { w: ITEMS.find((i) => i.s === 'w' && i.f === wpn[cls] && i.t === t)?.id || '', a: ITEMS.find((i) => i.s === 'a' && i.f === arm[cls] && i.t === t)?.id || '', t: ITEMS.find((i) => i.s === 't' && i.t === t)?.id || '' };
const rows = [];
for (const r of [0, 1, 2, 3, 4]) for (const d of [1, 2, 3, 4, 5]) for (const dl of [-2, 0, 2]) {
  const q = { id: `${r}${d}x`, r, d, kind: ['slime', 'beast', 'goblin', 'ghost', 'star'][d - 1] };
  const lvl = Math.max(1, recLevel(q) + dl), tier = Math.max(-1, Math.min(4, r - (d <= 2 ? 1 : 0)));
  const hs = parties[r].map((cls, i) => ({ id: i + 1, name: cls, cls, lvl, gear: gearFor(cls, tier) }));
  let win = 0, turns = 0, hpLeft = 0, ko = 0, ht = 0;
  for (let k = 0; k < N; k++) {
    q.id = `${r}${d}-${k}`;
    const B = newBattle(q, hs, null, 1, k * 7919 + 1);
    let g = 0; while (!B.over && g++ < 2000) { if (B.units.find((u) => u.id === B.cur)?.side === "h") ht++; autoStep(B); }
    if (B.over === 'win') { win++; const H = B.units.filter((u) => u.side === 'h'); hpLeft += H.reduce((a, u) => a + u.hp / u.mhp, 0) / H.length; ko += H.filter((u) => u.ko).length; }
    turns += B.turns;
  }
  rows.push(`r${r} d${d} lv${String(lvl).padStart(2)} (${dl >= 0 ? '+' : ''}${dl}) hot ${threat(q, hs)}  vinst ${String(Math.round(win / N * 100)).padStart(3)}%  hjälteturer ${String(Math.round(ht / N)).padStart(3)}  hp kvar ${Math.round(hpLeft / Math.max(1, win) * 100)}%  KO/vinst ${(ko / Math.max(1, win)).toFixed(2)}`);
}
console.log(rows.join('\n'));
