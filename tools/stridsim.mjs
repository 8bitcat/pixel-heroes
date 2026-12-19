// Balansprov för stridsmotorn: kör många automatiska strider per område och svårighet.
// node tools/stridsim.mjs [antal]
import { newBattle, autoStep, recLevel, threat } from '../js/battle.js';
import { ITEMS } from '../js/data.js';
const N = +process.argv[2] || 300; if (process.argv[3] && process.argv[3] !== 'nya') globalThis.__MT = JSON.parse(process.argv[3]);
const parties = { 0: ['guardian', 'mage', 'cleric'], 1: ['guardian', 'rogue', 'cleric'], 2: ['ranger', 'mage', 'cleric'], 3: ['berserker', 'guardian', 'cleric'], 4: ['bard', 'berserker', 'mage'], 5: ['ranger', 'guardian', 'cleric'] };   // 5 = Glödgruvorna (s211)
// lag med de nya klasserna: node tools/stridsim.mjs 60 nya   (varje lag körs i klassens eget område och de efter)
const NYA = [['guardian', 'alchemist', 'cleric', 1], ['harpooner', 'rogue', 'cleric', 2], ['shadow', 'berserker', 'cleric', 3], ['tinker', 'bard', 'guardian', 4], ['alchemist', 'harpooner', 'guardian', 2], ['shadow', 'tinker', 'cleric', 4]];
const wpn = { guardian: 'blade', mage: 'staff', cleric: 'staff', rogue: 'blade', ranger: 'bow', berserker: 'blade', bard: 'staff', alchemist: 'staff', harpooner: 'bow', shadow: 'blade', tinker: 'bow' };
const arm = { guardian: 'heavy', mage: 'robe', cleric: 'robe', rogue: 'light', ranger: 'light', berserker: 'heavy', bard: 'light', alchemist: 'robe', harpooner: 'light', shadow: 'light', tinker: 'light' };
const gearFor = (cls, t) => t < 0 ? {} : { w: ITEMS.find((i) => i.s === 'w' && i.f === wpn[cls] && i.t === t)?.id || '', a: ITEMS.find((i) => i.s === 'a' && i.f === arm[cls] && i.t === t)?.id || '', t: ITEMS.find((i) => i.s === 't' && i.t === t)?.id || '' };
const rows = [], nya = process.argv.includes('nya');
const lag = nya ? NYA.flatMap((p) => [0, 1, 2, 3, 4, 5].filter((r) => r >= p[3]).map((r) => [r, p.slice(0, 3)])) : [0, 1, 2, 3, 4, 5].map((r) => [r, parties[r]]);
const sum = {};
for (const [r, party] of lag) for (const d of [1, 2, 3, 4, 5]) for (const dl of [-2, 0, 2]) {
  const q = { id: `${r}${d}x`, r, d, kind: ['slime', 'beast', 'goblin', 'ghost', 'star'][d - 1] };
  const lvl = Math.max(1, Math.min(30, recLevel(q) + dl)), tier = Math.max(-1, Math.min(5, r - (d <= 2 ? 1 : 0)));
  const hs = party.map((cls, i) => ({ id: i + 1, name: cls, cls, lvl, gear: gearFor(cls, tier) }));
  let win = 0, turns = 0, hpLeft = 0, ko = 0, ht = 0, dg = 0, sko = 0;
  for (let k = 0; k < N; k++) {
    q.id = `${r}${d}-${k}`;
    const B = newBattle(q, hs, null, 1, k * 7919 + 1);
    let g = 0; while (!B.over && g++ < 2000) { if (B.units.find((u) => u.id === B.cur)?.side === "h") ht++; const ev = autoStep(B); for (const e of ev) { if (e.e === 'dodge') dg++; if (e.e === 'ko' && B.units.find((u) => u.id === e.u)?.cls === 'shadow') sko++; } }
    if (B.over === 'win') { win++; const H = B.units.filter((u) => u.side === 'h'); hpLeft += H.reduce((a, u) => a + u.hp / u.mhp, 0) / H.length; ko += H.filter((u) => u.ko).length; }
    turns += B.turns;
  }
  const key = party.join('+') + ' ' + (dl >= 0 ? '+' : '') + dl; (sum[key] ||= []).push(win / N);
  rows.push(`${nya ? party.join('+').padEnd(28) : ''}r${r} d${d} lv${String(lvl).padStart(2)} (${dl >= 0 ? '+' : ''}${dl}) hot ${threat(q, hs)}  vinst ${String(Math.round(win / N * 100)).padStart(3)}%  hjälteturer ${String(Math.round(ht / N)).padStart(3)}  hp kvar ${Math.round(hpLeft / Math.max(1, win) * 100)}%  KO/vinst ${(ko / Math.max(1, win)).toFixed(2)}${dg ? `  väjt ${(dg / N).toFixed(1)}/strid  skuggan föll ${(sko / N).toFixed(2)}/strid` : ''}`);
}
console.log(rows.join('\n'));
console.log('\nSnitt per lag och nivå (vinstandel över alla områden och svårigheter):');
for (const k of Object.keys(sum)) console.log('  ' + k.padEnd(34) + Math.round(sum[k].reduce((a, b) => a + b, 0) / sum[k].length * 100) + ' %  (lägst ' + Math.round(Math.min(...sum[k]) * 100) + ' %)');
