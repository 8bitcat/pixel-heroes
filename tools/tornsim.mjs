// Balansprov för tornet och veckans boss (rapporten s114, s115): automatiska strider utan webbläsare.
// node tools/tornsim.mjs   → våningar per nivå i tornet (utan och med veckans särdrag), och skadan på veckans boss per sort, särdrag och nivå
import { newBattle, autoStep, bossDamage } from '../js/battle.js';
import { BOSS } from '../js/data.js';
import { towerQuest, weeklyQuest, weeklyNominal, WEEK_MODS, TOWER_MODS, WEEKLY_HP, WEEKLY_ATK, WEEKLY_GOAL } from '../js/lagen.js';
const party = (lvl, cls = ['guardian', 'mage', 'cleric']) => cls.map((c, i) => ({ id: i + 1, name: c, cls: c, lvl, gear: { w: '', a: '', t: '' }, skr: {} }));
const run = (B, max) => { let n = 0; while (!B.over && n++ < max) autoStep(B); return B; };
const avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10;
console.log('TORNET: gruppens nivå → våning (snitt, lägst, högst av 12)');
for (const lvl of [1, 3, 5, 8, 12, 16, 20, 25, 30]) {
  const rs = Array.from({ length: 12 }, (_, i) => { const B = run(newBattle(towerQuest(1, 0, i + 1), party(lvl), null, 3, i + 1), 20000); return B.wave + (B.over === 'win' ? 1 : 0); });
  console.log(String(lvl).padStart(3), avg(rs), Math.min(...rs), Math.max(...rs));
}
console.log('TORNET MED VECKANS SÄRDRAG (s207): snittvåning per nivå');
for (const mod of TOWER_MODS) {
  const out = [];
  for (const lvl of [5, 12, 20, 30]) {
    const rs = Array.from({ length: 12 }, (_, i) => { const q = towerQuest(1, 0, i + 1); q.mods = { hp: mod.hp || 1, atk: mod.atk || 1, def: mod.def || 1, spd: mod.spd || 1 }; const B = run(newBattle(q, party(lvl), null, 3, i + 1), 20000); return B.wave + (B.over === 'win' ? 1 : 0); });
    out.push('nv ' + lvl + ': ' + avg(rs));
  }
  console.log(' ', mod.id.padEnd(9), out.join('   '));
}
console.log('VECKANS BOSS: skadan på ett försök i en vanlig boss liv (snitt av tre grupper × 6), och målet för veckan');
const P = [['guardian', 'mage', 'cleric'], ['berserker', 'ranger', 'rogue'], ['guardian', 'ranger', 'cleric']];
for (const type of BOSS) for (const mod of WEEK_MODS) {
  const out = [];
  for (const lvl of [3, 8, 16, 25]) {
    const lv = Math.max(2, lvl + (lvl >= 6 ? 1 : 0)); let s = 0, n = 0;
    for (const cls of P) for (let i = 1; i <= 6; i++) {
      const q = weeklyQuest('x', lv, i); q.waves = [[type]]; q.r = BOSS.indexOf(type);
      q.boss = { hp: WEEKLY_HP * (mod.hp || 1), atk: WEEKLY_ATK * (mod.atk || 1), def: mod.def || 1, spd: mod.spd || 1 };
      s += bossDamage(run(newBattle(q, party(lvl, cls), null, 3, i), 5000)) / weeklyNominal(type, lv); n++;
    }
    out.push('nv ' + lvl + ': ' + (s / n).toFixed(2));
  }
  console.log(' ', type.padEnd(9), mod.id.padEnd(9), out.join('   '), '  mål', WEEKLY_GOAL[type]);
}
