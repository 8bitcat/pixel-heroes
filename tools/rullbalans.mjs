// Balansprov för rullarnas färdigheter (s102–s104): hur mycket varje ny färdighet gör per användning jämfört med ett
// vanligt anfall, hur stor del av gruppens skada den står för, och hur vinstandelen ändras med och utan dem.
// node tools/rullbalans.mjs [antal]
import { newBattle, autoStep, recLevel } from '../js/battle.js';
import { ITEMS, SKILLS, NEW_SKILLS, CLS_ORDER } from '../js/data.js';
const N = +process.argv[2] || 60;
const wpn = { guardian: 'blade', mage: 'staff', cleric: 'staff', rogue: 'blade', ranger: 'bow', berserker: 'blade', bard: 'staff', alchemist: 'staff', harpooner: 'bow', shadow: 'blade', tinker: 'bow' };
const arm = { guardian: 'heavy', mage: 'robe', cleric: 'robe', rogue: 'light', ranger: 'light', berserker: 'heavy', bard: 'light', alchemist: 'robe', harpooner: 'light', shadow: 'light', tinker: 'light' };
const gearFor = (cls, t) => ({ w: ITEMS.find((i) => i.s === 'w' && i.f === wpn[cls] && i.t === t)?.id || '', a: ITEMS.find((i) => i.s === 'a' && i.f === arm[cls] && i.t === t)?.id || '', t: ITEMS.find((i) => i.s === 't' && i.t === t)?.id || '' });
const LAG = [['guardian', 'mage', 'cleric'], ['berserker', 'rogue', 'cleric'], ['ranger', 'alchemist', 'guardian'], ['harpooner', 'bard', 'cleric'], ['shadow', 'tinker', 'cleric'], ['bard', 'berserker', 'mage'], ['tinker', 'harpooner', 'guardian'], ['shadow', 'ranger', 'alchemist']];
const stat = {}, wins = {};
const S = (id) => (stat[id] ||= { use: 0, dmg: 0, heal: 0, share: 0, battles: 0 });
for (const [r, d, dl] of [[2, 4, -3], [3, 5, -4], [4, 5, -5], [4, 5, -2]]) for (const party of LAG) for (const mode of ['utan', 'rare', 'vrare', 'alla']) {
  const q = { id: 'x', r, d, kind: 'ghost' }, lvl = Math.max(1, recLevel(q) + dl);
  const hs = party.map((cls, i) => ({ id: i + 1, name: cls, cls, lvl, gear: gearFor(cls, Math.min(4, r)) }));
  const ok = (id) => !NEW_SKILLS[id] || mode === 'alla' || (mode === 'vrare' && NEW_SKILLS[id].rar !== 'legendary') || (mode === 'rare' && NEW_SKILLS[id].rar === 'rare');
  let win = 0;
  for (let k = 0; k < N; k++) {
    q.id = `${r}${d}-${k}`;
    const B = newBattle(q, hs, null, 1, k * 7919 + 1);
    for (const u of B.units) if (u.side === 'h') u.sk = u.sk.filter(ok);
    const per = {}; let tot = 0, base = {}, g = 0;
    while (!B.over && g++ < 3000) {
      const cur = B.units.find((u) => u.id === B.cur), fo = B.units.filter((u) => u.side === 'm' && !u.ko), D0 = fo.reduce((x, f) => x + f.def, 0) / Math.max(1, fo.length), A0 = { atk: cur.atk, mag: cur.mag };
      const ev = autoStep(B), a = ev.find((e) => e.e === 'act');
      if (cur.side !== 'h' || !a) continue;
      let dm = 0, hl = 0; for (const e of ev) { if (e.e === 'wave' || e.e === 'tick') break; if (e.e === 'dmg' && !e.recoil && e.src === cur.id && e.u[0] === 'm') dm += e.n; if (e.e === 'heal') hl += e.n; }
      tot += dm;
            if (a.k === 'skill' && mode === 'alla') { const p = (per[a.id] ||= { n: 0, dmg: 0, heal: 0, cls: cur.cls, b: 0 }); p.n++; p.dmg += dm; p.heal += hl; const mg = SKILLS[a.id].k === 'mag' || SKILLS[a.id].k === 'heal', A = mg ? A0.mag : A0.atk, D = D0 * (mg ? 0.7 : 1); p.b += A * A / (A + D) * 0.95; }
    }
    if (B.over === 'win') win++;
    if (mode === 'alla') for (const [id, p] of Object.entries(per)) { const s = S(id); s.use += p.n; s.dmg += p.dmg; s.heal += p.heal; s.share += tot ? p.dmg / tot : 0; s.battles++; s.atk = (s.atk || 0) + p.b; s.atkN = (s.atkN || 0) + p.n; }
  }
  const key = `r${r} d${d} lv${lvl}`; (wins[key] ||= {})[mode] = ((wins[key] || {})[mode] || 0) + win / N / LAG.length; if (process.argv.includes('lag')) console.log(key, mode.padEnd(6), party.join('+').padEnd(28), Math.round(win / N * 100) + ' %');
}
console.log('Vinstandel (åtta lag, svåra uppdrag med för låg nivå): utan nya → bara Rare → + Very rare → + Legendary');
for (const [k, w] of Object.entries(wins)) console.log('  ' + k.padEnd(14) + ['utan', 'rare', 'vrare', 'alla'].map((m) => String(Math.round(w[m] * 100)).padStart(3) + ' %').join(' → '));
console.log('\nPer färdighet (läget «alla»): användningar per strid, skada per användning mot ett vanligt anfall (×), andel av gruppens skada');
for (const cls of CLS_ORDER) for (const rar of ['old', 'rare', 'vrare', 'legendary']) for (const [id, s] of Object.entries(stat)) {
  const K = SKILLS[id]; const c = NEW_SKILLS[id]?.cls, rr = NEW_SKILLS[id]?.rar || 'old';
  if (rr !== rar) continue; if (rar === 'old') continue; if (c !== cls) continue;
  console.log(`  ${cls.padEnd(10)} ${rar.padEnd(9)} ${id.padEnd(13)} ${(s.use / s.battles).toFixed(1).padStart(4)}/strid  ×${(s.atk ? s.dmg / s.atk : 0).toFixed(1).padStart(4)}  ${String(Math.round(s.share / s.battles * 100)).padStart(3)} % av skadan${s.heal ? '  +' + Math.round(s.heal / s.use) + ' liv' : ''}`);
}
const old = Object.entries(stat).filter(([id]) => !NEW_SKILLS[id]).map(([id, s]) => `${id} ×${(s.atk ? s.dmg / s.atk : 0).toFixed(1)}`);
console.log('\nDe gamla, som jämförelse: ' + old.join(', '));
