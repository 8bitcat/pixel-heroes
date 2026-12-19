// Rullarnas ekonomi (rapporten s105, s106): hur ofta kistan ger en Legendary, och hur många dagar guldet tar.
// node tools/rullsim.mjs [antal kistor]
// Ett dygn = 7 uppdrag i området (snitt över uppdragens längd och stjärnorna man klarar där: 1–3 i Ängsmarken och
// Dystermyren, 1–4 i Vrakkusten och Sotödemarken, 1–5 i Himlaruinerna, som i rapporten), bosskistans 40 % extra guld,
// och dagens tre uppgifter (3 × 60 + 100 guld). Rullarna i kistorna slås med spelets egna regler (js/rullar.js).
const mem = new Map(); globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { S } = await import('../js/state.js');
const { REGIONS, DAILY_GOLD, DAILY_BONUS, SKILLS, CLASSES } = await import('../js/data.js');
const R = await import('../js/rullar.js');
const N = +process.argv[2] || 200000, PER_DAY = 7;
const DUR = { 1: [2, 3, 5], 2: [5, 8, 12], 3: [12, 20, 30], 4: [30, 45, 60], 5: [60, 90, 120] };
const qGold = (r, d, min) => Math.round((8 + min * 1.2) * (1 + r * 0.9) * (0.85 + d * 0.1));
const STARS = [3, 3, 4, 4, 5];
const avgGold = (r) => { let s = 0, n = 0; for (let d = 1; d <= STARS[r]; d++) for (const m of DUR[d]) { s += qGold(r, d, m) * 1.4; n++; } return s / n; };
const name = (r) => REGIONS[r].name[1].padEnd(14);
let seed = 12345; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

console.log('Guld per dag och dagar till en rulle hos handlaren');
console.log('område         guld/dag   Common  Rare  Very rare  Legendary');
for (const r of [0, 1, 2, 3, 4]) {
  const g = avgGold(r) * PER_DAY + 3 * DAILY_GOLD + DAILY_BONUS, dg = (k) => (R.RAR_PRICE[k] / g).toFixed(1).padStart(7);
  console.log(`${name(r)} ${String(Math.round(g)).padStart(8)}  ${dg('common')} ${dg('rare')} ${dg('vrare')}  ${dg('legendary')}`);
}

console.log(`\nSällsyntheten ur bosskistan (${N} slag med rollRar, gånger chansen per stjärna)`);
console.log('område         stjärnor  rulle   Rare    Very rare  Legendary  = 1 på');
for (const r of [0, 1, 2, 3, 4]) for (const d of [1, 3, 5]) {
  const c = [0, 0, 0, 0]; for (let i = 0; i < N; i++) c[R.rollRar(rnd, r, d >= 4)]++;
  const p = R.CHEST_P[d], f = (i) => (c[i] / N * p * 100).toFixed(2).padStart(7) + ' %';
  console.log(`${name(r)} ${d}        ${String(Math.round(p * 100)).padStart(3)} % ${f(1)} ${f(2)}  ${f(3)}   ${c[3] ? Math.round(1 / (c[3] / N * p)) : '–'}`);
}

// ett helt spelat år per område med spelets egna regler: dagens första kista, garantin och dubblettspärren är med
console.log('\nEtt spelat år (365 dagar × 7 bosskistor med 5 stjärnor, tre klasser i gillet), rullar per sällsynthet');
const has = R.RARS.map((k) => R.allScrolls().filter((id) => R.skillRar(id) === k).length);
console.log(`rullar i spelet nu: Common ${has[0]}, Rare ${has[1]}, Very rare ${has[2]}, Legendary ${has[3]} (saknas en nivå ger kistan närmaste lägre)`);
for (const r of [0, 2, 4]) {
  S.scrolls = {}; S.rull = { v: 1, nya: {}, day: '', pity: 0, dup: 2, first: 1, shop: { day: '', sold: [] }, album: {}, all: 0 };
  S.stats.quests = 10; S.seen.guide = 99; S.heroes = ['guardian', 'mage', 'cleric'].map((cls, i) => ({ id: i + 1, cls, lvl: 10 }));
  const got = { common: 0, rare: 0, vrare: 0, legendary: 0 }; let n = 0, dup = 0, firstFull = 0;
  for (let day = 0; day < 365; day++) for (let k = 0; k < PER_DAY; k++) {
    const o = R.chestDrop({ q: { r, d: 5, gold: 100 }, boss: true, heroes: S.heroes, r: rnd, day: 'd' + day });
    for (const sc of [o.scroll, o.swarm && o.swarm.scroll]) if (sc) { got[sc.rar]++; n++; if (sc.dup) dup++; }
    if (!firstFull && R.albumCount() >= R.albumTotal()) firstFull = day + 1;
  }
  console.log(`${name(r)} rullar ${n} (dubbletter ${dup})  Common ${got.common}  Rare ${got.rare}  Very rare ${got.vrare}  Legendary ${got.legendary}  albumet fullt dag ${firstFull || '–'}`);
}
