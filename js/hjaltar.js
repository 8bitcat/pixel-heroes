// Hjältarna i Pixel Heroes, ritade bildpunkt för bildpunkt med Drömgårdens kit (window.ARK).
// Figuren är 24×32 bildpunkter och tittar åt vänster (monstren står till vänster i striden). Stort huvud, tydlig
// siluett per klass, och utrustningen syns: vapnet ritas i handen, rustningen byter kropp efter typ (tung, lätt,
// kåpa) och nivå (färgramp per område), och amuletten blänker på bröstet.
// Poser: 0 stå, 1–2 gå, 3 anfall, 4 trolla, 5 träffad, 7 försvar, 8 seger. Fallen = poser 0 vriden (strid.js).
// Regler (grafikstilar/dromgarden): ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur, varmt.
import { ITEM } from './data.js';

const A = window.ARK, C = A.PAL, K = C.kontur;
const TRA = C.tra, STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, LILA = C.lila, BLA = C.bla, VIT = C.vitt, JORD = C.jord;
const KRI = [0x9ad4cc, 0x6cb8b0, 0x4f9d9a, 0x36706e], GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420];
const NATT = [0x8a9ad0, 0x5c6aa8, 0x3c4680, 0x262c58];
export const HAIR = [[0x8a5a34, 0x6a4024, 0x4a2a18], [0xf0d080, 0xd8a848, 0xa87a30], [0xd06a3a, 0xa84a2a, 0x7a3020], [0x4a3a3a, 0x2e2426, 0x1e1618], [0xe8e0d0, 0xc8bca8, 0x9a8e7c], [0x9a6ab0, 0x7a4c90, 0x52307c]];
export const HERO_W = 24, HERO_H = 32;

// klassens egna kläder när ingen rustning är på: [ljus, bas, skugga, mörk]
const BASE = {
  guardian: [KRI[0], KRI[1], KRI[2], KRI[3]], mage: [LILA[0], LILA[1], LILA[2], LILA[3]], cleric: [VIT[0], VIT[1], VIT[2], 0xb8a888],
  rogue: [0x8a8aa0, 0x64647c, 0x48485c, 0x30303e], ranger: [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], berserker: [GLOD[0], GLOD[1], GLOD[2], GLOD[3]], bard: [BLA[0], BLA[1], BLA[2], BLA[3]],
};
// rustningens färg per familj och nivå (området den kommer från)
const ARMOR = {
  heavy: [[STEN[0], STEN[1], STEN[2], STEN[3]], [0xb8d0a0, 0x8aaa78, 0x648458, 0x46603e], [0xd8f0ee, 0xa8d4d0, 0x6cb0b0, 0x46807e], [0x7a6a78, 0x54485a, 0x3a3040, 0x241c28], [GUL[0], GUL[1], GUL[2], GUL[3]]],
  light: [[JORD[0], JORD[1], JORD[2], JORD[3]], [0xb8dc8a, 0x86b85a, 0x5c8e3e, 0x3e6a2e], [0xf6e08a, 0xd8b450, 0xa8843a, 0x7a5c28], [0xe89070, 0xc0603e, 0x8e3e2c, 0x60281e], [0xe0f0ff, 0xa8ccf0, 0x6c9cd8, 0x4a6eb0]],
  robe: [[0xf4e8d0, 0xdcc8a4, 0xb8a07c, 0x8c7458], [0xa8d0b8, 0x78a890, 0x52806c, 0x38584c], [0xa8d4f4, 0x6ca8e0, 0x3e78c0, 0x28509a], [0xc87878, 0x9a4c54, 0x70323e, 0x4a2030], [0xf0d8ff, 0xc8a8f0, 0x9a7ad0, 0x6c52a8]],
};
// amulettens sten per nivå
const GEM = [GRAS[1], KRI[1], VAT[1], GLOD[1], 0xfff0a0];

// --------------------------------------------------------------------- vapnen i handen
// hx, hy = handens bildpunkt. pose 'up' (hålls upprätt), 'fwd' (hugg/skott framåt), 'raise' (lyft högt)
const WEAPON = {
  sword(P, hx, hy, m, pose) { blade(P, hx, hy, m, pose, 8, STEN, GUL[2]); },
  greatsword(P, hx, hy, m, pose) { blade(P, hx, hy, m, pose, 11, [0xfff8ec, 0xd8e4f0, 0xa8b8d0, 0x6c7c98], GUL[1], true); },
  cutlass(P, hx, hy, m, pose) { blade(P, hx, hy, m, pose, 8, STEN, GUL[1], false, true); },
  axe(P, hx, hy, m0, pose) {
    const m = STEN;
    if (pose === 'fwd') { for (let i = 0; i < 8; i++) P.px(hx - i, hy, TRA[2]); P.rect(hx - 9, hy - 3, 3, 6, m[1]); P.px(hx - 9, hy - 3, m[0]); P.rect(hx - 10, hy - 2, 1, 4, m[2]); }
    else { const dy = pose === 'raise' ? -4 : 0; for (let i = 0; i < 9; i++) P.px(hx, hy - i + 1 + dy, TRA[2]); P.rect(hx - 4, hy - 9 + dy, 4, 4, m[1]); P.rect(hx - 4, hy - 9 + dy, 4, 1, m[0]); P.px(hx - 5, hy - 8 + dy, m[2]); P.px(hx - 5, hy - 7 + dy, m[2]); }
  },
  hammer(P, hx, hy, m, pose) {
    const hd = [0x9a8a8a, 0x6a5c60, 0x4a3e44];
    if (pose === 'fwd') { for (let i = 0; i < 7; i++) P.px(hx - i, hy, TRA[3]); P.rect(hx - 10, hy - 3, 4, 7, hd[1]); P.rect(hx - 10, hy - 3, 4, 1, hd[0]); P.px(hx - 8, hy, GLOD[1]); P.px(hx - 8, hy + 1, GLOD[0]); }
    else { const dy = pose === 'raise' ? -4 : 0; for (let i = 0; i < 8; i++) P.px(hx, hy - i + 1 + dy, TRA[3]); P.rect(hx - 3, hy - 11 + dy, 7, 4, hd[1]); P.rect(hx - 3, hy - 11 + dy, 7, 1, hd[0]); P.px(hx, hy - 9 + dy, GLOD[1]); P.px(hx + 1, hy - 9 + dy, GLOD[0]); }
  },
  staff(P, hx, hy, m, pose) { rod(P, hx, hy, pose, 12, TRA, () => [GRAS[1], GRAS[0]], 'knot'); },
  wand(P, hx, hy, m, pose) { rod(P, hx, hy, pose, 8, [0xd8c8ac, 0xb0a088, 0x8a7c68], () => [0xc8f0a0, 0xffffc0], 'wisp'); },
  coral(P, hx, hy, m, pose) { rod(P, hx, hy, pose, 12, [ROD[0], ROD[1], ROD[2]], () => [VAT[1], VAT[0]], 'coral'); },
  orb(P, hx, hy, m, pose) { rod(P, hx, hy, pose, 12, [0x7a6a78, 0x54485a, 0x3a3040], () => [GLOD[1], GLOD[0]], 'orb'); },
  star(P, hx, hy, m, pose) { rod(P, hx, hy, pose, 12, [GUL[1], GUL[2], GUL[3]], () => [0xfff0a0, 0xfff8ec], 'star'); },
  bow(P, hx, hy, m, pose) { bow(P, hx, hy, pose, TRA, 9); },
  longbow(P, hx, hy, m, pose) { bow(P, hx, hy, pose, [0xf0e4cc, 0xd8c8ac, 0xa89878], 11); },
  harpoon(P, hx, hy, m, pose) { bow(P, hx, hy, pose, [KRI[1], KRI[2], KRI[3]], 9, true); },
  skybow(P, hx, hy, m, pose) { bow(P, hx, hy, pose, [0xe0f0ff, 0xa8ccf0, 0x6c9cd8], 11); },
};
function blade(P, hx, hy, m, pose, len, s, guard, big, curved) {
  if (pose === 'fwd') {   // svärdet sticks fram åt vänster
    P.rect(hx + 1, hy, 2, 1, TRA[3]); P.rect(hx - 1, hy - 1, 1, 3, guard);
    for (let i = 0; i < len; i++) { const y = hy + (curved && i > len - 4 ? 1 : 0); P.px(hx - 2 - i, y, s[1]); if (big) P.px(hx - 2 - i, y - 1, s[0]); else if (i % 2 === 0) P.px(hx - 2 - i, y - 1, s[0]); P.px(hx - 2 - i, y + 1, s[2]); }
    P.px(hx - 2 - len, hy, s[0]);
  } else {                // upprätt, spetsen uppåt
    const dy = pose === 'raise' ? -5 : 0;
    P.rect(hx, hy + 1 + dy, 1, 2, TRA[3]); P.rect(hx - 1, hy + dy, 3, 1, guard);
    for (let i = 0; i < len; i++) { const x = hx + (curved && i > len - 4 ? -1 : 0); P.px(x, hy - 1 - i + dy, s[1]); P.px(x - 1, hy - 1 - i + dy, s[0]); if (big) P.px(x + 1, hy - 1 - i + dy, s[2]); }
    P.px(hx - (curved ? 1 : 0), hy - 1 - len + dy, s[0]);
  }
}
function rod(P, hx, hy, pose, len, wood, gemC, top) {
  const dy = pose === 'raise' ? -6 : pose === 'fwd' ? -3 : 0, dx = pose === 'fwd' ? -2 : 0;
  for (let i = -2; i < len; i++) P.px(hx + dx - (pose === 'fwd' ? Math.floor(i / 4) : 0), hy - i + dy, i % 3 ? wood[1] : wood[2]);
  const tx = hx + dx - (pose === 'fwd' ? Math.floor(len / 4) : 0), ty = hy - len + dy;
  const [g, gl] = gemC();
  if (top === 'knot') { P.rect(tx - 1, ty - 2, 3, 3, wood[0]); P.px(tx, ty - 3, g); P.px(tx - 1, ty - 3, gl); }
  else if (top === 'wisp') { P.rect(tx - 1, ty - 2, 3, 3, g); P.px(tx - 1, ty - 2, gl); P.px(tx + 1, ty - 4, gl); }
  else if (top === 'coral') { P.px(tx - 1, ty - 1, wood[0]); P.px(tx - 2, ty - 2, wood[0]); P.px(tx + 1, ty - 1, wood[1]); P.px(tx + 2, ty - 3, wood[1]); P.rect(tx - 1, ty - 3, 2, 2, g); P.px(tx - 1, ty - 3, gl); }
  else if (top === 'orb') { P.ellips(tx, ty - 2, 2, 2, g); P.px(tx - 1, ty - 3, gl); P.px(tx - 2, ty, wood[0]); P.px(tx + 2, ty, wood[0]); }
  else if (top === 'star') { P.rect(tx - 2, ty - 2, 5, 1, g); P.rect(tx, ty - 4, 1, 5, g); P.px(tx - 1, ty - 3, g); P.px(tx + 1, ty - 1, g); P.px(tx, ty - 2, gl); }
}
function bow(P, hx, hy, pose, w, len, harpoon) {
  const half = Math.floor(len / 2), dx = pose === 'fwd' ? -2 : 0;
  for (let i = -half; i <= half; i++) { const bend = Math.abs(i) < half - 1 ? 2 : Math.abs(i) < half ? 1 : 0; P.px(hx - 1 - bend + dx, hy + i, i < 0 ? w[0] : w[1]); }
  P.px(hx - 1 + dx, hy - half, w[2]); P.px(hx - 1 + dx, hy + half, w[2]);
  const pull = pose === 'fwd' ? 3 : 0;
  for (let i = -half + 1; i < half; i++) { const x = hx - 1 + dx + Math.round(pull * (1 - Math.abs(i) / half)); P.px(x, hy + i, VIT[1]); }
  if (pose === 'fwd') {   // pil (eller harpun) på strängen
    for (let i = 0; i < 9; i++) P.px(hx + 2 - i + dx, hy, harpoon ? STEN[2] : TRA[2]);
    P.px(hx - 7 + dx, hy - 1, STEN[1]); P.px(hx - 7 + dx, hy + 1, STEN[1]); P.px(hx - 8 + dx, hy, STEN[0]);
    if (!harpoon) { P.px(hx + 2 + dx, hy - 1, ROD[1]); P.px(hx + 2 + dx, hy + 1, ROD[1]); }
  }
}

// --------------------------------------------------------------------- figuren
// h = { cls, skin, hair, gear:{w,a,t} }, pose, blink
function drawHero(P, h, pose, blink) {
  const sk = C.hud[h.skin % 5], hr = HAIR[h.hair % HAIR.length], cls = h.cls;
  const g = h.gear || {}, wpn = g.w && ITEM[g.w], arm = g.a && ITEM[g.a], charm = g.t && ITEM[g.t];
  const fam = arm ? arm.f : cls === 'mage' || cls === 'cleric' ? 'robe' : cls === 'guardian' || cls === 'berserker' ? 'heavy0' : 'cloth';
  const M = arm ? ARMOR[arm.f][arm.t] : BASE[cls];
  const step = pose === 1 ? 1 : pose === 2 ? 2 : 0;
  const bob = step ? 1 : 0, hurt = pose === 5, lean = hurt ? 1 : pose === 3 ? -1 : 0;
  const ox = lean, oy = bob;
  const px = (x, y, c) => P.px(ox + x, oy + y, c), rect = (x, y, w, hh, c) => P.rect(ox + x, oy + y, w, hh, c);
  const isRobe = fam === 'robe', heavy = fam === 'heavy' || fam === 'heavy0';
  const weaponLook = wpn ? wpn.look : null;

  // --- bakom allt: kappa, luta, koger, bakre armen
  if (cls === 'guardian' || cls === 'berserker') { const cape = cls === 'guardian' ? [ROD[1], ROD[2], ROD[3]] : [0x8a6a4a, 0x6a4e36, 0x4a3424]; rect(14, 14, 4, 12, cape[1]); rect(17, 16, 1, 11, cape[2]); px(14, 25, cape[2]); rect(15, 26, 3, 1, cape[2]); }
  if (cls === 'bard') { P.ellips(ox + 17, oy + 20, 3, 3, TRA[1]); P.ellips(ox + 17, oy + 20, 1, 1, TRA[4]); for (let i = 0; i < 7; i++) P.px(ox + 15 - (i >> 1), oy + 16 - i, TRA[3]); P.rect(ox + 11, oy + 9, 2, 2, TRA[2]); }
  if (cls === 'ranger' || (cls === 'rogue' && wpn?.f === 'bow')) { rect(15, 13, 3, 9, TRA[2]); rect(15, 13, 3, 1, TRA[1]); px(17, 14, TRA[3]); for (let i = 0; i < 3; i++) { px(15 + i, 11, ROD[1]); px(15 + i, 12, VIT[0]); } }
  // bakre arm (mörkare), hand vid höften
  const armC = heavy && arm ? [M[1], M[2]] : isRobe ? [M[2], M[3]] : [M[2], M[3]];
  if (pose === 4 || pose === 8) { rect(15, 9, 2, 6, armC[0]); px(15, 8, sk[1]); px(16, 8, sk[2]); }
  else { rect(15, 15, 2, 5, armC[0]); rect(16, 16, 1, 4, armC[1]); px(15, 20, sk[2]); px(16, 20, sk[2]); }

  // --- ben och stövlar
  const legC = isRobe ? null : heavy ? [M[1], M[2]] : fam === 'cloth' ? [TRA[3], TRA[4]] : [M[2], M[3]];
  const bootC = heavy ? [M[2], M[3]] : [TRA[3], TRA[4]];
  const fl = step === 1 ? -1 : step === 2 ? 1 : 0, bl = step === 2 ? -1 : step === 1 ? 1 : 0;
  const fUp = step === 1 ? 1 : 0, bUp = step === 2 ? 1 : 0;
  if (!isRobe) {
    rect(12 + bl, 22, 3, 6 - bUp, legC[1]); rect(12 + bl, 28 - bUp, 4, 2, bootC[1]); px(12 + bl, 28 - bUp, bootC[0]);
    rect(8 + fl, 22, 3, 6 - fUp, legC[0]); px(10 + fl, 22, legC[1]); rect(7 + fl, 28 - fUp, 4, 2, bootC[0]); rect(7 + fl, 29 - fUp, 4, 1, bootC[1]); px(7 + fl, 28 - fUp, heavy ? M[0] : TRA[2]);
  } else {
    rect(12 + bl, 28 - bUp, 3, 2, bootC[1]); rect(7 + fl, 28 - fUp, 4, 2, bootC[0]); px(7 + fl, 28 - fUp, TRA[2]);
  }

  // --- kroppen efter rustningsfamilj
  if (isRobe) {
    // kåpa som vidgas nedåt till fötterna
    for (let y = 14; y <= 28; y++) { const sp = Math.floor((y - 14) / 4); const x0 = 8 - sp, x1 = 15 + Math.min(1, sp); for (let x = x0; x <= x1; x++) px(x, y, x === x0 ? M[0] : x >= x1 - 1 ? M[2] : M[1]); }
    rect(8, 14, 8, 1, M[0]); rect(5, 28, 12, 1, M[3]);
    rect(8, 20, 8, 1, cls === 'cleric' ? GUL[1] : M[3]); px(9, 20, cls === 'cleric' ? GUL[0] : M[2]);   // skärp
    if (cls === 'cleric') { rect(11, 15, 2, 4, GUL[1]); rect(10, 16, 4, 1, GUL[1]); px(11, 15, GUL[0]); }       // lyktmärket
    if (cls === 'mage') { px(10, 23, GUL[0]); px(13, 25, GUL[0]); px(8, 26, GUL[1]); }                            // gnistor på kåpan
    if (arm && arm.t >= 2) { for (let x = 6; x <= 16; x += 2) px(x, 27, arm.t >= 4 ? 0xfff0a0 : M[0]); }
  } else if (heavy) {
    rect(8, 14, 8, 8, M[1]); rect(8, 14, 8, 1, M[0]); rect(8, 15, 1, 7, M[0]); rect(15, 15, 1, 7, M[2]);
    rect(9, 17, 6, 1, M[2]); rect(11, 15, 1, 2, M[0]); rect(8, 21, 8, 1, TRA[3]); px(11, 21, GUL[1]);   // bröstplåt, bälte
    if (arm && arm.t >= 3) { rect(10, 18, 4, 2, M[2]); px(11, 18, arm.t === 3 ? GLOD[1] : 0xfff8ec); px(12, 19, arm.t === 3 ? GLOD[2] : GUL[2]); }
    if (cls === 'berserker' && !arm) { rect(9, 15, 6, 5, sk[1]); rect(9, 15, 6, 1, sk[0]); px(11, 17, sk[2]); px(13, 17, sk[2]); rect(8, 20, 8, 2, [0x8a6a4a, 0x6a4e36][0]); }
  } else {
    // lätt: tunika/väst med bälte och väska
    const shirt = fam === 'cloth' ? BASE[cls] : [VIT[1], VIT[1], VIT[2], VIT[2]];
    rect(8, 14, 8, 8, shirt[1]); rect(8, 14, 8, 1, shirt[0]); rect(15, 15, 1, 7, shirt[2]);
    if (arm) { rect(8, 14, 3, 8, M[1]); rect(13, 14, 3, 8, M[2]); rect(8, 14, 3, 1, M[0]); px(10, 16, M[3]); px(13, 16, M[3]); if (arm.t >= 2) { px(9, 15, M[0]); px(14, 15, M[1]); } }
    else rect(8, 14, 8, 1, shirt[0]);
    rect(8, 20, 8, 2, TRA[3]); rect(8, 20, 8, 1, TRA[2]); px(10, 20, GUL[1]); rect(13, 21, 2, 2, TRA[2]);
    if (cls === 'rogue') { rect(8, 14, 8, 2, 0x48485c); px(9, 14, 0x8a8aa0); }   // halsduk
  }
  // amuletten
  if (charm) { px(12, 15, GUL[2]); px(12, 16, GEM[charm.t] || GEM[0]); px(11, 16, GUL[3]); }

  // --- huvudet (stort, tittar åt vänster)
  const headRows = [[9, 14], [8, 15], [7, 16], [7, 16], [7, 16], [7, 16], [7, 16], [8, 15], [9, 14]];
  headRows.forEach(([a, b], i) => { const y = 4 + i; for (let x = a; x <= b; x++) px(x, y, sk[1]); px(b, y, sk[2]); px(b - 1, y, sk[1]); });
  rect(8, 6, 3, 3, sk[0]); px(9, 5, sk[0]);
  rect(10, 13, 4, 1, sk[2]);                                   // hakskugga/hals
  // ögon (vänster sida = framsidan)
  const happy = pose === 8, shut = blink || hurt;
  if (shut) { rect(8, 9, 2, 1, K); rect(12, 9, 2, 1, K); if (hurt) { px(8, 8, K); px(13, 8, K); } }
  else if (happy) { px(8, 9, K); px(9, 8, K); px(10, 9, K); px(12, 9, K); px(13, 8, K); px(14, 9, K); }
  else { rect(8, 8, 2, 2, K); rect(12, 8, 2, 2, K); px(8, 8, VIT[0]); px(12, 8, VIT[0]); }
  px(7, 10, ROD[0]); px(15, 10, ROD[0]);
  if (pose === 3 || pose === 8) { rect(9, 11, 3, 1, ROD[2]); px(10, 12, ROD[3]); } else { px(10, 11, sk[2]); px(11, 11, sk[2]); }
  // hår och huvudbonader per klass
  const hairBack = () => { rect(14, 4, 4, 7, hr[1]); rect(17, 6, 1, 5, hr[2]); px(14, 11, hr[2]); };
  const fringe = () => { rect(8, 3, 9, 3, hr[1]); rect(9, 2, 6, 1, hr[1]); rect(9, 2, 3, 1, hr[0]); px(8, 6, hr[1]); px(10, 6, hr[2]); px(12, 6, hr[1]); };
  if (cls === 'guardian') {
    // hjälm med visir och plym
    const hm = heavy && arm ? M : [STEN[0], STEN[1], STEN[2], STEN[3]];
    for (let y = 1; y <= 7; y++) { const a = y === 1 ? 9 : 7, b = y === 1 ? 15 : 17; for (let x = a; x <= b; x++) px(x, y, hm[1]); px(b, y, hm[2]); }
    rect(8, 2, 4, 2, hm[0]); rect(7, 7, 11, 1, hm[3]); rect(7, 6, 11, 1, hm[2]); rect(14, 8, 3, 4, hm[1]); rect(16, 8, 1, 4, hm[2]);
    rect(11, -1, 4, 2, ROD[1]); px(11, -1, ROD[0]); rect(14, 0, 3, 2, ROD[2]); px(17, 1, ROD[2]);
  } else if (cls === 'mage') {
    hairBack(); fringe();
    // hög spetsig hatt med brätte och stjärnspänne, spetsen böjd bakåt
    rect(5, 4, 15, 2, LILA[2]); rect(5, 4, 15, 1, LILA[1]); rect(6, 5, 13, 1, LILA[3]);
    rect(8, 0, 9, 4, LILA[2]); rect(9, -2, 7, 2, LILA[2]); rect(10, -4, 5, 2, LILA[2]); rect(12, -6, 4, 2, LILA[2]); rect(15, -7, 3, 1, LILA[2]); px(18, -7, LILA[3]);
    rect(8, 0, 2, 4, LILA[1]); rect(9, -2, 2, 2, LILA[1]); rect(8, 3, 9, 1, GUL[2]); rect(11, 2, 3, 3, GUL[1]); px(12, 3, 0xfff8ec);
  } else if (cls === 'cleric') {
    hairBack();
    // vit huva med guldkant och en liten lykta i pannan
    for (let y = 1; y <= 12; y++) { px(17, y, VIT[2]); px(16, y, VIT[1]); if (y > 3) { px(7, y > 8 ? y - 8 + 6 : 7, VIT[1]); } }
    rect(8, 1, 9, 4, VIT[0]); rect(9, 0, 6, 1, VIT[0]); rect(7, 4, 10, 1, GUL[1]); px(8, 4, GUL[0]); rect(15, 5, 2, 8, VIT[1]); rect(14, 11, 3, 2, VIT[2]);
    rect(11, 2, 2, 2, GUL[1]); px(11, 2, 0xfff8ec);
    px(8, 5, hr[1]); px(9, 5, hr[1]); px(10, 5, hr[2]);
  } else if (cls === 'rogue') {
    hairBack(); fringe();
    // bandana med knut bakåt och hästsvans
    rect(7, 4, 11, 2, 0x64647c); rect(7, 4, 11, 1, 0x8a8aa0); rect(18, 4, 2, 2, 0x48485c); px(20, 6, 0x48485c); px(19, 7, 0x48485c);
    rect(17, 7, 2, 5, hr[1]); px(18, 12, hr[2]);
    rect(7, 11, 7, 2, 0x48485c); px(8, 11, 0x64647c);   // halsduk upp över munnen
  } else if (cls === 'ranger') {
    hairBack(); fringe();
    // pannband med löv och långt hår
    rect(7, 5, 11, 1, GRAS[3]); px(8, 5, GRAS[2]); rect(17, 4, 2, 2, GRAS[2]); px(19, 3, GRAS[1]);
    rect(15, 8, 3, 7, hr[1]); rect(17, 9, 1, 6, hr[2]);
  } else if (cls === 'berserker') {
    // hjälm med horn, och ett yvigt skägg
    for (let y = 1; y <= 6; y++) { const a = y === 1 ? 9 : 7, b = y === 1 ? 15 : 17; for (let x = a; x <= b; x++) px(x, y, STEN[2]); px(b, y, STEN[3]); }
    rect(8, 2, 4, 1, STEN[1]); rect(7, 6, 11, 1, STEN[3]); px(12, 3, STEN[1]);
    rect(5, 1, 2, 2, VIT[1]); px(4, -1, VIT[0]); px(4, 0, VIT[1]); rect(18, 1, 2, 2, VIT[2]); px(20, -1, VIT[1]); px(20, 0, VIT[2]);
    rect(7, 10, 8, 3, hr[1]); rect(8, 13, 6, 2, hr[1]); rect(9, 15, 3, 1, hr[2]); px(9, 10, sk[1]); px(10, 10, ROD[2]); px(11, 10, sk[1]); px(7, 11, hr[0]);
    rect(15, 7, 2, 5, hr[1]);
  } else if (cls === 'bard') {
    hairBack(); fringe();
    // basker med fjäder
    rect(6, 2, 12, 3, BLA[2]); rect(7, 1, 9, 1, BLA[2]); rect(6, 2, 5, 1, BLA[1]); rect(6, 4, 12, 1, BLA[3]);
    rect(15, -2, 1, 4, ROD[1]); rect(16, -4, 1, 3, ROD[1]); px(17, -5, ROD[0]); px(16, -1, ROD[2]); px(11, 3, GUL[1]);
  }

  // --- främre armen och vapnet (överst)
  const fa = heavy && arm ? [M[0], M[1]] : isRobe ? [M[1], M[2]] : fam === 'cloth' ? [BASE[cls][1], BASE[cls][2]] : [M[1], M[2]];
  let hx = 7, hy = 20, wpose = 'up';
  if (pose === 3) { rect(4, 16, 5, 2, fa[0]); rect(4, 17, 5, 1, fa[1]); hx = 3; hy = 16; wpose = 'fwd'; P.px(ox + 2, oy + 16, sk[1]); P.px(ox + 3, oy + 17, sk[2]); }
  else if (pose === 4 || pose === 8) { rect(7, 9, 2, 6, fa[0]); px(8, 9, fa[1]); hx = 7; hy = 8; wpose = 'raise'; px(7, 8, sk[1]); px(8, 8, sk[2]); }
  else if (pose === 7) { rect(6, 15, 2, 4, fa[0]); rect(5, 18, 3, 2, fa[0]); hx = 5; hy = 18; wpose = 'up'; }
  else { rect(7, 15, 2, 5, fa[0]); px(8, 19, fa[1]); px(7, 20, sk[1]); px(8, 20, sk[2]); }
  if (heavy && arm) { rect(6, 14, 4, 2, M[0]); px(9, 15, M[2]); }   // axelskydd
  if (weaponLook && WEAPON[weaponLook]) WEAPON[weaponLook](P, ox + hx, oy + hy, M, wpose);
  else if (!weaponLook && pose === 3) { P.rect(ox + 1, oy + 15, 2, 3, sk[1]); }   // knytnäve
  // väktarens sköld på armen (alltid), framför
  if (cls === 'guardian') {
    const sx = pose === 7 ? 1 : pose === 3 ? 6 : 3, sy = pose === 7 ? 13 : 15;
    const sm = arm ? ARMOR.heavy[arm.t] : [STEN[0], STEN[1], STEN[2], STEN[3]];
    P.rect(ox + sx, oy + sy, 6, 9, sm[1]); P.rect(ox + sx + 1, oy + sy + 9, 4, 1, sm[1]); P.px(ox + sx + 2, oy + sy + 10, sm[2]);
    P.rect(ox + sx, oy + sy, 6, 1, sm[0]); P.rect(ox + sx, oy + sy, 1, 9, sm[0]); P.rect(ox + sx + 5, oy + sy + 1, 1, 8, sm[2]);
    P.rect(ox + sx + 2, oy + sy + 2, 2, 5, ROD[1]); P.rect(ox + sx + 1, oy + sy + 3, 4, 2, ROD[1]); P.px(ox + sx + 2, oy + sy + 2, ROD[0]);
  }
}
const cache = new Map();
export function hero(h, pose = 0, blink = false) {
  const g = h.gear || {};
  const key = `H:${h.cls}:${h.skin}:${h.hair}:${g.w || ''}:${g.a || ''}:${g.t || ''}:${pose}:${blink ? 1 : 0}`;
  let c = cache.get(key);
  if (!c) {
    // ritytan är större än figuren så att plym, hatt och vapen får plats; figuren ritas med 8 punkters marginal
    const P = A.Pix(HERO_W + 16, HERO_H + 12), off = { x: 8, y: 8 };
    const W = { ...P, px: (x, y, col, al) => P.px(x + off.x, y + off.y, col, al), rect: (x, y, w, hh, col, al) => P.rect(x + off.x, y + off.y, w, hh, col, al), ellips: (cx, cy, rx, ry, col, al) => P.ellips(cx + off.x, cy + off.y, rx, ry, col, al) };
    drawHero(W, h, pose, blink);
    P.kontur();
    c = P.canvas(); cache.set(key, c);
  }
  return c;
}
export const HERO_OX = 8, HERO_OY = 8;   // var figurens (0,0) ligger i bilden
// rita figuren med fötterna mitt på (fx, fy). flip = tittar åt höger
export function drawHeroAt(c, h, fx, fy, o = {}) {
  const im = hero(h, o.pose || 0, !!o.blink), x = Math.round(fx - 12 - HERO_OX), y = Math.round(fy - 30 - HERO_OY);
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  if (o.flip) { c.save(); c.translate(Math.round(fx) * 2, 0); c.scale(-1, 1); c.drawImage(im, x, y); c.restore(); }
  else if (o.ko) { c.save(); c.translate(Math.round(fx) - 16, Math.round(fy) + 2); c.rotate(-Math.PI / 2); c.drawImage(im, -HERO_OY - 1, -HERO_OX - 2); c.restore(); }
  else c.drawImage(im, x, y);
  if (o.alpha != null) c.restore();
}
// porträtt: huvudet (20×18) i en ruta
export function portrait(c, h, x, y) { const im = hero(h, 0, false); c.drawImage(im, HERO_OX + 2, HERO_OY - 2, 20, 18, Math.round(x), Math.round(y), 20, 18); }

// liten kartfigur (9×12) i klassens färger, två gångsteg
export function mini(cls, step) {
  const key = `m:${cls}:${step}`;
  let c = cache.get(key);
  if (!c) {
    const P = A.Pix(9, 13);
    const body = BASE[cls] ? BASE[cls][1] : KRI[1];
    const hat = { guardian: STEN[1], mage: LILA[2], cleric: VIT[0], rogue: 0x64647c, ranger: GRAS[3], berserker: STEN[2], bard: BLA[2] }[cls] || STEN[1];
    const sk = C.hud[0];
    P.rect(2, 3, 5, 4, sk[1]); P.px(2, 3, sk[0]); P.px(3, 5, K); P.px(5, 5, K);
    P.rect(2, 2, 5, 2, hat); if (cls === 'mage') { P.rect(3, 1, 3, 1, hat); P.px(4, 0, hat); P.rect(1, 3, 7, 1, hat); } if (cls === 'guardian') P.px(4, 1, ROD[1]); if (cls === 'berserker') { P.px(1, 2, VIT[0]); P.px(7, 2, VIT[0]); }
    P.rect(2, 7, 5, 3, body); P.px(2, 7, VIT[0]);
    const s = step % 2; P.rect(2 + s, 10, 1, 2, TRA[4]); P.rect(5 - s, 10, 1, 2, TRA[4]);
    P.kontur(); c = P.canvas(); cache.set(key, c);
  }
  return c;
}
export { NATT };
