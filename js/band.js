// Gillets band (rapporten 19 dec, s205): tio par av klasser ger en bonus när de går i samma grupp. Alla elva klasser
// finns i minst ett band. Bara reglerna bor här (ingen grafik, så att balansprovet tools/stridsim.mjs kan köra dem i
// node); lappen och listan ritas i bandvy.js. battle.js anropar applyBands när en ny strid börjar och läser B.band.
//   fx: def/mag/hp/crit/chg   gruppens värden (andel, crit i procentenheter)
//       dot                   gift och brand som gruppen sätter varar så många turer längre
//       weak/slow             skadan mot en fiende som är svag (märkt) eller långsam (snärjd) gånger detta
//       heal                  all läkning på gruppen gånger detta
//       tough: [klass, f]     den klassen tar f gånger skadan
// En väns hjälte (gäst) räknas med, eftersom hon går i gruppen.
export const BANDS = [
  { id: 'shield', a: 'guardian', b: 'cleric', n: ['Shield and Light', 'Sköld och ljus'], d: ['+10 % defence for the party', '+10 % försvar för gruppen'], fx: { def: 0.1 } },
  { id: 'venom', a: 'rogue', b: 'alchemist', n: ['Poison and Fire', 'Gift och eld'], d: ['Poison and burning last a turn longer', 'Gift och brand varar en tur längre'], fx: { dot: 1 } },
  { id: 'storm', a: 'mage', b: 'bard', n: ['Storm and Song', 'Storm och sång'], d: ['+10 % magic for the party', '+10 % magi för gruppen'], fx: { mag: 0.1 } },
  { id: 'hunt', a: 'ranger', b: 'tinker', n: ['The Hunting Party', 'Jägarlaget'], d: ['Marked (weak) enemies take +15 % damage', 'Märkta (svaga) fiender tar +15 % skada'], fx: { weak: 1.15 } },
  { id: 'sea', a: 'harpooner', b: 'shadow', n: ['Folk of the Sea', 'Havets folk'], d: ['Snared (slow) enemies take +15 % damage', 'Snärjda (långsamma) fiender tar +15 % skada'], fx: { slow: 1.15 } },
  { id: 'wrath', a: 'berserker', b: 'guardian', n: ['The Wrathful Pair', 'Vredens par'], d: ['The Berserker takes 7 % less damage', 'Bärsärken tar 7 % mindre skada'], fx: { tough: ['berserker', 0.93] } },
  { id: 'herbs', a: 'cleric', b: 'alchemist', n: ['Herbs and Prayers', 'Örter och böner'], d: ['+15 % healing on the party', '+15 % läkning på gruppen'], fx: { heal: 1.15 } },
  { id: 'night', a: 'rogue', b: 'shadow', n: ['Children of the Night', 'Nattens barn'], d: ['+6 % chance of a critical hit', '+6 % chans till fullträff'], fx: { crit: 0.06 } },
  { id: 'shanty', a: 'bard', b: 'harpooner', n: ['The Sea Shanty', 'Sjömansvisan'], d: ['+5 % life for the party', '+5 % liv för gruppen'], fx: { hp: 0.05 } },
  { id: 'spark', a: 'mage', b: 'tinker', n: ['Spark and Spring', 'Gnista och fjäder'], d: ['The Limit fills 15 % faster', 'Genombrottet laddas 15 % fortare'], fx: { chg: 0.15 } },
];
export const BAND = Object.fromEntries(BANDS.map((b) => [b.id, b]));
// gruppens band: klasserna i gruppen → banden där båda klasserna finns
export const bandsOf = (classes) => { const s = new Set(classes); return BANDS.filter((b) => s.has(b.a) && s.has(b.b)); };
// band som saknar en hjälte: en av klasserna finns i gruppen, den andra inte (visas gråa på lappen)
export const nearBands = (classes) => { const s = new Set(classes); return BANDS.filter((b) => s.has(b.a) !== s.has(b.b)); };
export const bandsWith = (cls) => BANDS.filter((b) => b.a === cls || b.b === cls);
// stridsmotorn (battle.js newBattle): banden läggs på hjältarna en gång, när striden börjar. B.band = { ids, dot, weak, slow, heal }
export function applyBands(B) {
  if (globalThis.__NOBAND) return;   // balansprovet: samma strid utan band
  const hs = B.units.filter((u) => u.side === 'h'), list = bandsOf(hs.map((u) => u.cls));
  if (!list.length) return;
  const fx = { def: 0, mag: 0, hp: 0, crit: 0, chg: 0, dot: 0, weak: 1, slow: 1, heal: 1 }, tough = [];
  for (const b of list) for (const [k, v] of Object.entries(b.fx)) { if (k === 'tough') tough.push(v); else if (k === 'weak' || k === 'slow' || k === 'heal') fx[k] *= v; else fx[k] += v; }
  for (const u of hs) {
    if (fx.def) u.def = Math.round(u.def * (1 + fx.def));
    if (fx.mag) u.mag = Math.round(u.mag * (1 + fx.mag));
    if (fx.hp) { u.mhp = Math.round(u.mhp * (1 + fx.hp)); u.hp = u.mhp; }
    if (fx.crit) u.crit = (u.crit || 0) + fx.crit;
    if (fx.chg) u.chg = (u.chg || 1) * (1 + fx.chg);
    for (const [cls, f] of tough) if (u.cls === cls) u.tough = (u.tough || 1) * f;
  }
  B.band = { ids: list.map((b) => b.id), dot: fx.dot, weak: fx.weak, slow: fx.slow, heal: fx.heal };
}
