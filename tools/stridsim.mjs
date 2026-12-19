// Balansprov för stridsmotorn: kör många automatiska strider per område och svårighet.
// node tools/stridsim.mjs [antal]
import { newBattle, autoStep, recLevel, threat } from '../js/battle.js';
import { ITEMS } from '../js/data.js';
const N = +process.argv[2] || 300; if (process.argv[3] && !['nya', 'vagar', 'saga'].includes(process.argv[3])) globalThis.__MT = JSON.parse(process.argv[3]);
const parties = { 0: ['guardian', 'mage', 'cleric'], 1: ['guardian', 'rogue', 'cleric'], 2: ['ranger', 'mage', 'cleric'], 3: ['berserker', 'guardian', 'cleric'], 4: ['bard', 'berserker', 'mage'], 5: ['ranger', 'guardian', 'cleric'] };   // 5 = Glödgruvorna (s211)
// lag med de nya klasserna: node tools/stridsim.mjs 60 nya   (varje lag körs i klassens eget område och de efter)
const NYA = [['guardian', 'alchemist', 'cleric', 1], ['harpooner', 'rogue', 'cleric', 2], ['shadow', 'berserker', 'cleric', 3], ['tinker', 'bard', 'guardian', 4], ['alchemist', 'harpooner', 'guardian', 2], ['shadow', 'tinker', 'cleric', 4]];
const wpn = { guardian: 'blade', mage: 'staff', cleric: 'staff', rogue: 'blade', ranger: 'bow', berserker: 'blade', bard: 'staff', alchemist: 'staff', harpooner: 'bow', shadow: 'blade', tinker: 'bow' };
const arm = { guardian: 'heavy', mage: 'robe', cleric: 'robe', rogue: 'light', ranger: 'light', berserker: 'heavy', bard: 'light', alchemist: 'robe', harpooner: 'light', shadow: 'light', tinker: 'light' };
const gearFor = (cls, t) => t < 0 ? {} : { w: ITEMS.find((i) => i.s === 'w' && i.f === wpn[cls] && i.t === t)?.id || '', a: ITEMS.find((i) => i.s === 'a' && i.f === arm[cls] && i.t === t)?.id || '', t: ITEMS.find((i) => i.s === 't' && i.t === t)?.id || '' };
// hjältens väg (s209): node tools/stridsim.mjs 100 vagar   (varje klass utan väg och med båda vägarna, nivå 20+, område 3–5)
// berättelserna (s210): node tools/stridsim.mjs 100 saga   (varje klass del 1–3 med två följeslagare)
const run = (q, hs, n) => { let win = 0, hp = 0, ht = 0; for (let k = 0; k < n; k++) { q.id = `${q.id0}-${k}`; const B = newBattle(q, hs, null, 1, k * 7919 + 1); let g = 0; while (!B.over && g++ < 3000) { if (B.units.find((u) => u.id === B.cur)?.side === 'h') ht++; autoStep(B); } if (B.over === 'win') { win++; const H = B.units.filter((u) => u.side === 'h'); hp += H.reduce((a, u) => a + u.hp / u.mhp, 0) / H.length; } } return { win: win / n, hp: hp / Math.max(1, win), ht: ht / n }; };
const MATE = { guardian: ['mage', 'cleric'], mage: ['guardian', 'cleric'], cleric: ['guardian', 'mage'], rogue: ['guardian', 'cleric'], ranger: ['guardian', 'cleric'], berserker: ['guardian', 'cleric'], bard: ['guardian', 'mage'], alchemist: ['guardian', 'cleric'], harpooner: ['guardian', 'cleric'], shadow: ['guardian', 'cleric'], tinker: ['guardian', 'cleric'] };
const pct = (v) => String(Math.round(v * 100)).padStart(3) + '%';
if (process.argv.includes('vagar')) {
  const { PATHS } = await import('../js/vagar.js');
  for (const cls of Object.keys(PATHS)) {
    const out = [];
    for (const path of ['', ...PATHS[cls].map((p) => p.id)]) {
      let w = 0, hp = 0, ht = 0, n = 0;
      for (const r of [3, 4, 5]) for (const d of [3, 4, 5]) {
        const q = { id0: `v${r}${d}`, r, d, kind: ['slime', 'beast', 'goblin', 'ghost', 'star'][d - 1] }, lvl = Math.max(20, recLevel(q)), tier = Math.min(5, r - 1);
        const hs = [cls, ...MATE[cls]].map((c, i) => ({ id: i + 1, name: c, cls: c, lvl, gear: gearFor(c, tier), path: i === 0 ? path : '' }));
        const x = run(q, hs, N); w += x.win; hp += x.hp; ht += x.ht; n++;
      }
      out.push(`${(path || 'ingen väg').padEnd(10)} vinst ${pct(w / n)}  hp kvar ${pct(hp / n)}  turer ${Math.round(ht / n)}`);
    }
    console.log(cls.padEnd(10) + '  ' + out.join('   |   '));
  }
  process.exit(0);
}
if (process.argv.includes('saga')) {
  const { STORY, storyQuest } = await import('../js/berattelser.js');
  for (const cls of Object.keys(STORY)) {
    const out = [];
    for (const p of [0, 1, 2]) {
      const lvl = [5, 12, 20][p], tier = [0, 2, 3][p], q0 = storyQuest({ id: 1, cls, lvl, story: p });
      const hs = [cls, ...MATE[cls]].map((c, i) => ({ id: i + 1, name: c, cls: c, lvl, gear: gearFor(c, tier) }));
      for (const dl of [0, 2]) { const x = run({ ...q0, id0: `s${cls}${p}` }, hs.map((h) => ({ ...h, lvl: h.lvl + dl })), N); out.push(`del ${p + 1}${dl ? ' +2' : '   '} ${pct(x.win)} hp ${pct(x.hp)}`); }
    }
    console.log(cls.padEnd(10) + '  ' + out.join('  '));
  }
  process.exit(0);
}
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
