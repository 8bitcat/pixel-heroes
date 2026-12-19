// Expeditionernas balans mot rullarna (rapporten s203): tar rullarna slut fortare med expeditionerna?
// node tools/expsim.mjs [antal körningar]
// Samma dygn som tools/rullsim.mjs (7 bosskistor med 5 stjärnor, guldet från 7 uppdrag och dagens uppgifter), och allt
// guld går till rullhandlaren (köp varje rulle som saknas när guldet räcker). Det är det snabbaste sättet att fylla
// albumet, alltså den övre gränsen. Med expeditioner: två expeditioner på 8 timmar om dagen (natt och dag, båda platserna),
// eller fyra (två på 8 och två på 4 timmar, dagens tak). Guldet och rullarna räknas med spelets regler (js/expedition.js).
const mem = new Map(); globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const ST = await import('../js/state.js');
const { S } = ST;
const { REGIONS, DAILY_GOLD, DAILY_BONUS } = await import('../js/data.js');
const R = await import('../js/rullar.js');
const X = await import('../js/expedition.js');
const RUNS = +process.argv[2] || 12, DAYS = 120, PER_DAY = 7;
const ONLY = (process.argv[3] || '0,1,2,3,4').split(',').map(Number);
if (process.env.EXP_GOLD) process.env.EXP_GOLD.split(',').forEach((g, k) => { X.EXP[k].gold = +g; });   // prova andra värden
const DUR = { 1: [2, 3, 5], 2: [5, 8, 12], 3: [12, 20, 30], 4: [30, 45, 60], 5: [60, 90, 120] };
const qGold = (r, d, min) => Math.round((8 + min * 1.2) * (1 + r * 0.9) * (0.85 + d * 0.1));
const STARS = [3, 3, 4, 4, 5];
const avgGold = (r) => { let s = 0, n = 0; for (let d = 1; d <= STARS[r]; d++) for (const m of DUR[d]) { s += qGold(r, d, m) * 1.4; n++; } return s / n; };
const dayStr = (i) => { const d = new Date(Date.UTC(2027, 0, 1 + i, 12)); return d.toISOString().slice(0, 10); };
// expeditionerna slår med en egen slump, så att kistornas slag blir desamma med och utan expeditioner
let xs = 99; const xr = () => { xs = (xs + 0x6D2B79F5) | 0; let t = Math.imul(xs ^ (xs >>> 15), 1 | xs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let seed = 777; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// spelets «i dag» styrs med skip() (state.js today() läser klockan): vi räknar dagen själva och ger collectExp tiden
const realNow = Date.now;

function run(r, pattern) {
  S.scrolls = {}; S.rull = { v: 1, nya: {}, day: '', pity: 0, dup: 2, first: 1, shop: { day: '', sold: [] }, album: {}, all: 0 };
  S.stats.quests = 10; S.seen.guide = 99; S.gold = 0; S.potions = 0; S.rep = REGIONS[r].rep; S.exp = { list: [], day: '', n: 0, sday: '', done: 0 };
  S.heroes = ['guardian', 'mage', 'cleric', 'rogue'].map((cls, i) => ({ id: i + 1, cls, lvl: 10, xp: 0, gear: {}, done: 0, hurt: 0 }));
  const G0 = avgGold(r) * PER_DAY + 3 * DAILY_GOLD + DAILY_BONUS;
  let full = 0, expGold = 0, expScrolls = 0; const at = {};
  for (let day = 0; day < DAYS; day++) {
    const ds = dayStr(day);
    S.gold += G0;
    for (let k = 0; k < PER_DAY; k++) R.chestDrop({ q: { r, d: 5, gold: 100 }, boss: true, heroes: S.heroes, r: rnd, day: ds });
    // expeditionerna: skickas och tas hem samma dag (räknat i guld och rullar, tiden spelar ingen roll här)
    for (const k of pattern) {
      const h = S.heroes[0], w = X.expReward(h, k, r);
      S.gold += w.gold; expGold += w.gold;
      if (S.exp.sday !== ds && xr() < X.EXP[k].p) { const id = R.pickScroll(xr, Math.min(X.EXP_RAR_MAX, R.rollRar(xr, Math.max(0, r - 1), false))); const g = id ? R.addScroll(id) : null; if (g) { S.exp.sday = ds; expScrolls++; } }
    }
    // rullhandlaren: köp det som saknas när guldet räcker
    R.traderStock(ds).forEach((id, slot) => { if (!id || (slot === 1 && r < R.SLOT2_REGION) || (S.scrolls[id] | 0) > 0) return; const p = R.scrollPrice(id); if (S.gold >= p) { S.gold -= p; R.addScroll(id); } });
    if ([7, 14, 30, 60].includes(day + 1)) at[day + 1] = R.albumCount();
    if (!full && R.albumCount() >= R.albumTotal()) full = day + 1;
  }
  return { full: full || DAYS + 1, at, expGold: expGold / DAYS, G0, expScrolls };
}
void realNow;
const PATTERNS = { 'utan expeditioner': [], 'två på 8 h om dagen': [2, 2], 'dagens tak: 2 × 8 h + 2 × 4 h': [2, 2, 1, 1] };
console.log(`Albumet (${R.albumTotal()} rullar) med 7 bosskistor om dagen och allt guld till rullhandlaren, snitt av ${RUNS} körningar`);
console.log('område         mönster                          guld/dag  +exp     fullt dag   dag 7  dag 14  dag 30  rullar ur exp');
for (const r of ONLY) {
  for (const [name, pat] of Object.entries(PATTERNS)) {
    const res = []; seed = 777 + r * 1000; xs = 99 + r;
    for (let i = 0; i < RUNS; i++) res.push(run(r, pat));
    const avg = (f) => res.reduce((a, x) => a + f(x), 0) / res.length;
    const fd = avg((x) => x.full);
    console.log(`${REGIONS[r].name[1].padEnd(14)} ${name.padEnd(32)} ${String(Math.round(avg((x) => x.G0))).padStart(7)}  ${('+' + Math.round(avg((x) => x.expGold) / avg((x) => x.G0) * 100) + ' %').padStart(6)}  ${(fd > DAYS ? '> ' + DAYS : fd.toFixed(1)).padStart(8)}  ${avg((x) => x.at[7]).toFixed(1).padStart(6)} ${avg((x) => x.at[14]).toFixed(1).padStart(6)} ${avg((x) => x.at[30]).toFixed(1).padStart(6)}   ${(avg((x) => x.expScrolls) / DAYS * 30).toFixed(1)} / 30 d`);
  }
}
