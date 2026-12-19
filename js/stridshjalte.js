// Stridens hjältar (Carl 17 dec, efter hans egen skiss): ca 26×40 bildpunkter, drygt 2,5 huvuden höga, dämpade
// jordfärger, 5–6 toner per material, mörk kontur som följer varje form, hår i lockar, guldkanter längs manteln.
// Figuren tittar åt vänster (monstren står till vänster). Skelettet (skel) ger lederna per pos, formerna ritas med
// form.js. Poser: 0 stå, 1–2 gå, 3 anfall, 4 trolla, 5 träffad, 7 försvar, 8 seger. Fallen = pos 0 vriden.
// Stridens rörelser: 9–10 springa, 11 vapnet lyft bakåt, 12 mitt i svingen, 13 genomslaget (vapnet nere framför),
// 14 bågen efter skottet (handen tom för den som kastat flaskan eller harpunen), 15 kliar sig i huvudet (träningen),
// 16 kast med bortre handen (skälmens kastknivar). De ritas i en större bild (BW×BH) så att ett lyft storsvärd får plats.
// Listor och gillesalen använder fortfarande den lilla figuren i hjaltar.js (deras rutor är 28×36).
import { ITEM } from './data.js';
import { Form, ramp, strimma } from './form.js';
import { HAIR } from './hjaltar.js';
import { pathLook, pathOf } from './vagar.js';

const A = window.ARK, C = A.PAL;
const K = 0x1c1218, VIT = 0xf6eedc;
const r5 = (c, o) => ramp(c, 5, o), r6 = (c, o) => ramp(c, 6, o);
const GOLD = r5(0xcda448, { mid: 1, cool: 20, shift: 18 }), LEATHER = r5(0x7c5438), DARKL = r5(0x4e3828), WOOD = r5(0x8e6038), BONE = r5(0xddd0b0, { mid: 1, cool: 300 });
const CREAM = r5(0xcfc4ac, { mid: 1, cool: 280 }), STEEL = r6(0x8c96a6), BLADE = r5(0xc4ccd8, { mid: 1 }), WINE = r5(0x8c3038), LINNE = r5(0xa89e90, { mid: 1, cool: 280 });
const EYES = [0x7a3c2a, 0x3c5c8a, 0x4a7a44, 0x8a3030, 0x5a4a8a, 0x8a6a2a];
// klassens tyg och hur kroppen är byggd utan rustning
const LOOK = {
  guardian: { cloth: 0x3d6a74, fam: 'heavy', metal: 0x8c96a6 }, mage: { cloth: 0x4c3668, fam: 'robe' }, cleric: { cloth: 0xcfc4a8, fam: 'robe' },
  rogue: { cloth: 0x463c62, fam: 'light' }, ranger: { cloth: 0x556e3c, fam: 'light' }, berserker: { cloth: 0x8a3c2e, fam: 'bare' }, bard: { cloth: 0x2f5a84, fam: 'light' },
  // de fyra nya (Carl 18 dec). w = klassens eget vapen, som alltid ritas: vapnet i utrustningen ger färgen (nivån)
  alchemist: { cloth: 0x3f7a62, fam: 'robe', w: 'flask' }, harpooner: { cloth: 0xc79a34, fam: 'light', w: 'harpoon' },
  shadow: { cloth: 0x2e2b46, fam: 'light', w: 'daggers' }, tinker: { cloth: 0x8a4e30, fam: 'light', w: 'crossbow' },
};
const SCARF = r5(0xb8343c), ROPE = r5(0xc4a878, { mid: 1 }), TOPHAT = r5(0x4a3428), BRASS = r5(0xd0a040, { mid: 1, cool: 20, shift: 18 });
const LIQ = [0x7cd44c, 0x4fc8b4, 0x5aa4ec, 0xf07a3c, 0xf4d860, 0xffc860];             // flaskans innehåll per vapennivå
const EDGE = [0xc4ccd8, 0xa8d8b0, 0x9cd8dc, 0xe8a070, 0xf4e4a0, 0xb4c4e4];            // eggens/spetsens stål per vapennivå
// rustningens färg per familj och nivå (området den kommer från)
const TIER = {
  heavy: [0x8c96a6, 0x7c9670, 0x8ab4b0, 0x4e4658, 0xc8a44c, 0x66748e], light: [0x8a6240, 0x6c9050, 0xb89a50, 0xa45a42, 0x86a6cc, 0x6e4a3a], robe: [0xc4b290, 0x6a9682, 0x5a8cc0, 0x8a4650, 0xa48cd0, 0x6a3e7a],
};
const skinOf = (h) => { const u = C.hud[h.skin % 5]; return A.mix(u[1], u[0], 0.45); };
const hairOf = (h) => HAIR[(h.cls === 'berserker' && h.hair % HAIR.length === 5 ? 2 : h.hair) % HAIR.length][1];   // bärsärken får inget lila skägg
// vägens färger (rapporten s209): tyget byts och metallen blandas mot vägens, samma ramper och samma pixelstorlek.
// Berättelsens mantel (s210) är en kappa i klassens egen färg med guldfåll; h.mantle = färgen.
const pathMetal = (h, base) => { const pv = pathLook(h); return pv ? A.mix(base, pv.metal, 0.6) : base; };
const heroKey = (h) => `${pathOf(h)?.id || ''}:${h.mantle || ''}`;
const GEM = [0x7cb84c, 0x5cb0a8, 0x5aa0d8, 0xe87a3c, 0xffe890, 0xffb838];
export const HERO_W = 28, HERO_H = 40, HERO_OX = 14, HERO_OY = 18;
const CW = 56, CH = 60, BW = 84, BH = 76, BOX = 32, BOY = 30;

const ATK = (p) => p === 3 || p === 12 || p === 13 || p === 14;
function skel(pose, cls, armed) {
  if (pose === 14) pose = 3;
  const kast = pose === 16; if (kast) pose = 3;
  const J = { hd: [13, 10], ch: [14, 20], hp: [14, 25], sN: [9.5, 18.5], eN: [8, 22], hN: [8.5, 25.5], sF: [18.5, 18.5], eF: [20, 22], hF: [20, 25.5], lN: [12, 27], kN: [11, 32], fN: [10.5, 37.5], lF: [16.5, 27], kF: [17.5, 32], fF: [18.5, 37.5] };
  const mv = (ks, dx, dy) => { for (const k of ks) J[k] = [J[k][0] + dx, J[k][1] + dy]; };
  const UP = ['hd', 'ch', 'sN', 'eN', 'hN', 'sF', 'eF', 'hF'], g = cls === 'guardian';
  if (!g) { J.eN = [7, 22.5]; J.hN = [5, 24.5]; }
  if (pose === 1) { mv([...UP, 'hp'], 0, -1); J.fN = [8.5, 37.5]; J.kN = [10, 32]; J.fF = [20, 36.5]; J.kF = [18.5, 32]; }
  else if (pose === 2) { J.fN = [12.5, 36.5]; J.kN = [11, 32.5]; J.fF = [16.5, 37.5]; }
  else if (pose === 3) {
    mv(UP, -3, 1); mv(['hp'], -1.5, 0.5); J.fN = [6.5, 37.5]; J.kN = [8, 32.5]; J.fF = [21, 37.5]; J.kF = [18.5, 32.5];
    if (g) { J.eF = [8, 20]; J.hF = [3, 21]; J.eN = [8, 24]; J.hN = [11, 26]; } else { J.eN = [4, 21.5]; J.hN = [1, 22]; J.eF = [19, 23]; J.hF = [21, 25]; }
  }
  else if (pose === 4) { if (g) { J.eF = [21.5, 15]; J.hF = [21, 10]; } else { J.eN = [6.5, 17]; J.hN = [6, 12]; J.eF = [21, 20.5]; J.hF = [23, 18]; } }
  else if (pose === 5) { mv(UP, 3, 1); mv(['hd'], 2, 0); mv(['hp'], 1.5, 0.5); J.sN = [13, 19]; J.eN = [9.5, 18.5]; J.hN = [6.5, 15.5]; J.eF = [25, 19]; J.hF = [27.5, 15.5]; J.kN = [10, 31]; J.fN = [8, 35.5]; J.kF = [19.5, 32.5]; J.fF = [21, 37.5]; }
  else if (pose === 7) { mv(UP, 0, 2); mv(['hp'], 0, 1); J.kN = [9.5, 32.5]; J.kF = [19, 32.5]; J.eN = [7, 23.5]; J.hN = [9, 24]; J.eF = [20.5, 24]; J.hF = [19, 26.5]; }
  else if (pose === 9) {   // språng: brett kliv, kroppen framåtlutad
    mv(UP, -2, 0); mv(['hp'], -1, 0); J.kN = [8.5, 31]; J.fN = [5.5, 36.5]; J.kF = [19.5, 31.5]; J.fF = [23, 34.5];
    if (!g) { J.eN = [5.5, 22]; J.hN = [3, 24]; J.eF = [21.5, 21]; J.hF = [23.5, 23]; }
  }
  else if (pose === 10) {  // språng: benen möts, kroppen i luften
    mv(UP, -2, -1); mv(['hp'], -1, -1); J.kN = [10, 30.5]; J.fN = [13.5, 34.5]; J.kF = [16, 31.5]; J.fF = [14.5, 36.5];
    if (!g) { J.eN = [6, 21]; J.hN = [3.5, 22.5]; J.eF = [20, 21.5]; J.hF = [21, 24.5]; }
  }
  else if (pose === 11) {  // tar sats: vapnet högt över huvudet, tyngden bak
    mv(UP, 1, 0); J.fN = [8, 37.5]; J.kN = [9.5, 32.5]; J.fF = [20.5, 37.5]; J.kF = [18.5, 32.5];
    if (g) { J.eF = [22, 15]; J.hF = [20.5, 9]; }
    else if (armed) { J.eN = [6.5, 14.5]; J.hN = [8, 8.5]; J.eF = [21.5, 22]; J.hF = [23, 25]; }
    else { J.eN = [13, 22]; J.hN = [9.5, 20]; J.eF = [21, 22]; J.hF = [18, 23]; }
  }
  else if (pose === 12) {  // mitt i svingen: vapnet snett upp framför
    mv(UP, -2, 0); mv(['hp'], -1, 0); J.fN = [7, 37.5]; J.kN = [8.5, 32.5]; J.fF = [21, 37.5]; J.kF = [18.5, 32.5];
    if (g) { J.eF = [9, 15.5]; J.hF = [5, 11.5]; J.eN = [8, 24]; J.hN = [11, 26]; }
    else if (armed) { J.eN = [4.5, 15.5]; J.hN = [2, 11.5]; J.eF = [19.5, 23]; J.hF = [21.5, 25]; }
    else { J.eN = [5, 20.5]; J.hN = [2, 20]; J.eF = [20, 22]; J.hF = [22, 24]; }
  }
  else if (pose === 13) {  // genomslaget: djupt utfall, vapnet nere framför
    mv(UP, -3, 1); mv(['hp'], -1.5, 0.5); J.fN = [6.5, 37.5]; J.kN = [8, 32.5]; J.fF = [21, 37.5]; J.kF = [18.5, 32.5];
    if (g) { J.eF = [8, 23]; J.hF = [3.5, 26]; J.eN = [8.5, 24]; J.hN = [12, 26]; }
    else if (armed) { J.eN = [4.5, 23]; J.hN = [1.5, 26.5]; J.eF = [19, 23]; J.hF = [21, 25]; }
    else { J.eN = [3.5, 21]; J.hN = [-0.5, 21]; J.eF = [19, 23]; J.hF = [21, 25]; }
  }
  else if (pose === 15) { mv(['hd'], 1, 1); J.eF = [22.5, 15]; J.hF = [19, 7.5]; }   // förvirrad: bortre handen upp i håret
  else if (pose === 8) { mv(UP, 0, -1); if (g) { J.eF = [21.5, 13]; J.hF = [21, 7]; } else { J.eN = [6.5, 15]; J.hN = [6, 9]; J.eF = [21.5, 17]; J.hF = [23, 12]; } }
  if (kast && !g) { J.eF = [10, 18.5]; J.hF = [5, 19.5]; J.eN = [9, 24.5]; J.hN = [12, 27]; }   // bortre handen har just släppt kniven, vapnet hålls lågt
  // ---------- fallet när hjälten slås ut (strid.js, rapporten a105): 31 knäna viker sig, 32 på knä, 33 sjunker ihop ----------
  if (pose >= 31 && pose <= 33) {
    const d = pose - 31, dy = [3, 8, 13][d], dx = [1, 2, 5][d];
    mv(UP, dx, dy); mv(['hp'], dx * 0.5, [2, 6, 10][d]); mv(['hd'], [0, 1, 3][d], [1, 2, 3][d]);
    J.kN = [[8.5, 32], [8, 35], [8.5, 36.5]][d]; J.kF = [[15.5, 32.5], [14.5, 36], [14.5, 37]][d];
    if (d) { J.fN = [13.5, 37.5]; J.fF = [21, 37.5]; }
    J.eN = [J.sN[0] - 1.5, J.sN[1] + 4]; J.hN = [J.eN[0] - 0.5 + d, J.eN[1] + 3.5]; J.eF = [J.sF[0] + 1.5, J.sF[1] + 4]; J.hF = [J.eF[0] + d, J.eF[1] + 3.5];
  }
  return J;
}

// --------------------------------------------------------------------- vapnen
// (x, y) = handen, (dx, dy) = riktningen mot spetsen. sida = åt vilket håll eggen/huvudet vetter (−1 vänster)
function weapon(F, look, x, y, dx, dy, pose, tier = 0) {
  const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; let px = -dy, py = dx; if (px > 0 || (px === 0 && py < 0)) { px = -px; py = -py; }   // px,py pekar mot fienden/nedåt
  const at = (a, b = 0) => [x + dx * a + px * b + 0.5, y + dy * a + py * b + 0.5];
  const cap = (a0, a1, r0, r1, R, b0 = 0, b1 = 0, o) => { const p = at(a0, b0), q = at(a1, b1); F.cap(p[0] - 0.5, p[1] - 0.5, q[0] - 0.5, q[1] - 0.5, r0, r1, R, o); };
  const blad = (len, wid, R, guard, curve = 0) => {
    cap(-2, 1, 0.8, 0.8, DARKL); F.px(...at(-3).map(Math.floor), GOLD[1]);
    const hw = wid / 2, side = (xx, yy) => ((xx - x) * px + (yy - y) * py) < 0 ? 0.35 : -0.25;
    F.poly([at(2, -hw), at(len - 2.5, -hw + curve * 0.5), at(len, curve), at(len - 2, hw + curve * 0.6), at(2, hw)], R, { l: 0.45, bev: 0, f: side });
    const g0 = at(1.6, -hw - 1.6), g1 = at(1.6, hw + 1.6); F.cap(g0[0] - 0.5, g0[1] - 0.5, g1[0] - 0.5, g1[1] - 0.5, 0.9, 0.9, guard);
  };
  const skaft = (a0, a1, R, r = 0.85) => cap(a0, a1, r, r, R);
  F.part({ shadow: false });
  if (look === 'flask') {   // alkemistens rundkolv: glas, färgad brygd, kork
    const cx = x - 0.5, cy = y - 3, G = r5(0xbfe4dc, { mid: 1 }), q = LIQ[tier] || LIQ[0];
    F.cap(cx, cy - 2, cx, cy - 5.5, 1.1, 1, G); F.ell(cx, cy, 3, 3, G, { dl: 0.15 });
    for (let yy = -1; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) if (xx * xx + yy * yy <= 5.5 && yy >= 0 - (xx < 0 ? 0 : 0)) F.px(Math.round(cx) + xx, Math.round(cy) + yy, yy === 0 ? A.mix(q, 0xffffff, 0.35) : xx > 0 || yy > 1 ? A.mul(q, 0.72) : q);
    F.px(Math.round(cx) - 2, Math.round(cy) - 2, VIT); F.px(Math.round(cx) - 1, Math.round(cy) - 1, A.mix(q, 0xffffff, 0.6));
    F.pxs(WOOD[1], Math.round(cx), Math.round(cy) - 7); F.pxs(WOOD[3], Math.round(cx) + 1, Math.round(cy) - 7); F.px(Math.round(cx) + 1, Math.round(cy) - 9 - (pose === 0 ? 0 : 1), A.mix(q, 0xffffff, 0.5));
  }
  else if (look === 'harpoon') {   // harpunen: långt skaft, hullingar och en ögla med lina
    const kastas = pose === 11 || pose === 12, a0 = pose === 3 ? -13 : kastas ? -9 : pose >= 9 || pose === 4 || pose === 8 ? -5 : -Math.min(15, (38 - y) / Math.max(0.3, dy < 0 ? -dy : 0.3)), len = a0 + 23, ST = r5(EDGE[tier] || EDGE[0], { mid: 1 });
    skaft(a0, len, WOOD, 0.9); cap(a0, a0 + 1.5, 1.3, 1.3, DARKL); cap(len - 4, len - 1, 1.2, 1.2, DARKL);
    F.poly([at(len - 1, -1.6), at(len + 5.5, 0), at(len - 1, 1.6)], ST, { l: 0.45, bev: 0.2 });
    const b0 = at(len + 1, -3.2), b1 = at(len + 1, 3.2), c0 = at(len + 3, -0.6), c1 = at(len + 3, 0.6);
    F.cap(c0[0] - 0.5, c0[1] - 0.5, b0[0] - 0.5, b0[1] - 0.5, 0.7, 0.4, ST); F.cap(c1[0] - 0.5, c1[1] - 0.5, b1[0] - 0.5, b1[1] - 0.5, 0.7, 0.4, ST, { dl: -0.2 });
    F.px(...at(len + 5).map(Math.floor), VIT);
    const r0 = at(a0 + 2, 1.5), r1 = at(a0 + 5, 3.5), r2 = at(a0 + 8, 1); F.cap(r0[0] - 0.5, r0[1] - 0.5, r1[0] - 0.5, r1[1] - 0.5, 0.6, 0.6, ROPE); F.cap(r1[0] - 0.5, r1[1] - 0.5, r2[0] - 0.5, r2[1] - 0.5, 0.6, 0.6, ROPE, { dl: -0.2 });
  }
  else if (look === 'dagger') {   // skuggdansarens dolk: kort, bred vid fästet, mörk parerstång
    const B2 = r5(EDGE[tier] || EDGE[0], { mid: 1 });
    cap(-2, 0.5, 0.8, 0.8, r5(0x6a2a34)); F.px(...at(-3).map(Math.floor), GOLD[1]);
    const side = (xx, yy) => ((xx - x) * px + (yy - y) * py) < 0 ? 0.35 : -0.3;
    F.poly([at(1.5, -1.5), at(6, -1), at(9, 0), at(6, 1), at(1.5, 1.5)], B2, { l: 0.45, bev: 0, f: side });
    const g0 = at(1.2, -2.4), g1 = at(1.2, 2.4); F.cap(g0[0] - 0.5, g0[1] - 0.5, g1[0] - 0.5, g1[1] - 0.5, 0.8, 0.8, DARKL);
    F.px(...at(8.5).map(Math.floor), VIT);
  }
  else if (look === 'crossbow') {   // armborstet: kolv med mässingsbeslag, stålbåge tvärs över, kugghjul på sidan
    const ST = r5(EDGE[tier] || EDGE[0], { mid: 1 }), loaded = pose !== 14;
    const P2 = (q) => at(8.5 - (Math.abs(q) ** 1.7) * 3.2, q * 7.5).map((v) => v - 0.5), nock = at(loaded ? 1.5 : 7.5).map((v) => v - 0.5), t0 = P2(-1), t1 = P2(1);
    F.line(Math.round(t0[0]), Math.round(t0[1]), Math.round(nock[0]), Math.round(nock[1]), LINNE, 0.6); F.line(Math.round(t1[0]), Math.round(t1[1]), Math.round(nock[0]), Math.round(nock[1]), LINNE, 0.3);
    F.part({ shadow: false });
    for (let i = -8; i < 8; i++) { const p = P2(i / 8), q = P2((i + 1) / 8), r = 1.3 - Math.abs(i + 0.5) / 8 * 0.6; F.cap(p[0], p[1], q[0], q[1], r, r, ST); }
    F.part({ shadow: false });
    cap(-6, 9.5, 1.5, 1.1, WOOD); cap(-7, -4.5, 1.9, 1.7, DARKL); cap(7.5, 10, 1.4, 1.2, BRASS);
    if (loaded) { cap(1.5, 11.5, 0.5, 0.5, STEEL, -1.3, -1.3); F.px(...at(12.5, -1.3).map(Math.floor), VIT); F.px(...at(2, -1.3).map(Math.floor), 0xb84a40); }
    const gc = at(2.5, 1.6).map((v) => v - 0.5); F.ell(gc[0], gc[1], 2.1, 2.1, BRASS, { flat: 0.5 }); F.px(Math.round(gc[0]), Math.round(gc[1]), DARKL[3]);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6; F.px(Math.round(gc[0] + Math.cos(a) * 3), Math.round(gc[1] + Math.sin(a) * 3), BRASS[2]); }
  }
  else if (look === 'sword') blad(13, 2.4, BLADE, GOLD);
  else if (look === 'cutlass') blad(13, 3, BLADE, GOLD, 1.6);
  else if (look === 'greatsword') { blad(17, 4, r5(0xb8d0ec, { mid: 1 }), GOLD); const p = at(4), q = at(13); F.addLine(p[0] - 0.5, p[1] - 0.5, q[0] - 0.5, q[1] - 0.5, -0.5); F.px(...at(1.6).map(Math.floor), 0x6cc0e8); }
  else if (look === 'axe') {
    skaft(-4, 12, WOOD); const R = STEEL;
    F.poly([at(8.5, 0), at(11.5, 0), at(13.5, 5.5), at(10, 6.5), at(6.5, 5.5)], R, { l: 0.3, bev: 0.3, f: (xx, yy) => ((xx - x) * px + (yy - y) * py) > 4.2 ? 0.5 : 0 });
    F.poly([at(9, 0), at(11, 0), at(11, -2.5), at(9, -2.5)], R, { l: 0, bev: 0.2 });
  }
  else if (look === 'hammer') {
    skaft(-4, 11, DARKL); const R = r5(0x6a6068);
    F.poly([at(9, -4.5), at(14, -4.5), at(14, 4.5), at(9, 4.5)], R, { l: 0.3, bev: 0.4 });
    const e = at(11.5, 0).map(Math.floor); F.px(e[0], e[1], 0xffb060); F.px(e[0] + 1, e[1], 0xe8703c); F.px(e[0], e[1] + 1, 0xe8703c); F.px(e[0] - 1, e[1], 0xffe890);
  }
  else if (['staff', 'wand', 'coral', 'orb', 'star'].includes(look)) {
    const long = look !== 'wand', len = long ? 13 : 8, down = pose === 3 || pose === 4 || pose === 8 || pose >= 9 || !long ? -3 : -Math.min(14, (38 - y) / Math.max(0.3, dy < 0 ? -dy : 0.3));
    const SH = look === 'staff' ? WOOD : look === 'wand' ? BONE : look === 'coral' ? r5(0xc86a5c) : look === 'orb' ? r5(0x54485c) : GOLD;
    skaft(down, len, SH, long ? 0.9 : 0.7);
    const t = at(len + 1.5).map((v) => v - 0.5);
    if (look === 'staff') { cap(len - 1, len + 2, 1.2, 1.8, WOOD, 0, 1.5); cap(len + 2, len + 1, 1.6, 1, WOOD, 1.5, -1.5); const gp = at(len + 0.6, 0.4).map(Math.floor); F.px(gp[0], gp[1], 0x9ad85c); F.px(gp[0], gp[1] - 1, 0xd8f8a0); }
    else if (look === 'wand') { F.ell(t[0], t[1], 2, 2, r5(0xa8e890, { mid: 2 })); F.px(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 0xf4ffd8); F.px(Math.round(t[0]) + 2, Math.round(t[1]) - 3, 0xd8f8a0); }
    else if (look === 'coral') { cap(len - 1, len + 3, 1, 0.7, SH, 0, 2.5); cap(len - 1, len + 4, 1, 0.7, SH, 0, -1.5); cap(len + 1, len + 3, 0.8, 0.6, SH, -1, -3.5); F.ell(t[0], t[1] + 0.5, 1.6, 1.6, r5(0x5ab0d8, { mid: 2 })); F.px(Math.round(t[0]) - 1, Math.round(t[1]), 0xd8f4ff); }
    else if (look === 'orb') { cap(len - 1, len + 2, 0.8, 0.6, SH, 2, 3); cap(len - 1, len + 2, 0.8, 0.6, SH, -2, -3); F.ell(t[0], t[1] - 0.5, 2.6, 2.6, r5(0xe8703c, { mid: 2, cool: 350 })); F.px(Math.round(t[0]) - 1, Math.round(t[1]) - 2, 0xffe8a0); }
    else { const R = r5(0xf0d060, { mid: 2, cool: 30 }), c = at(len + 2.5); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.2, q = [c[0] + Math.cos(a) * 4.2, c[1] + Math.sin(a) * 4.2]; F.cap(c[0] - 0.5, c[1] - 0.5, q[0] - 0.5, q[1] - 0.5, 1.3, 0.4, R); } F.ell(c[0] - 0.5, c[1] - 0.5, 1.8, 1.8, R); F.px(Math.floor(c[0]) - 1, Math.floor(c[1]) - 1, VIT); }
  }
  else {   // bågar: greppet i handen, hornen böjda bakåt mot skytten
    const half = look === 'longbow' || look === 'skybow' ? 9 : 7.5, R = look === 'bow' ? WOOD : look === 'longbow' ? BONE : look === 'harpoon' ? r5(0x4f9d9a) : r5(0x9cc0e8, { mid: 1 });
    const bx = dx, by = dy; dx = 0; dy = -1; px = -1; py = 0; void bx; void by;
    const P = (s) => at(s * half, -(Math.abs(s) ** 1.8) * 4.2).map((v) => v - 0.5), drawn = pose === 3, pull = drawn ? 6 : 0;
    const top = P(1), bot = P(-1), mid = [x + pull, y];
    F.line(Math.round(top[0]), Math.round(top[1]), Math.round(mid[0] + (drawn ? 0 : top[0] - x)), Math.round(mid[1]), LINNE, 0.6); F.line(Math.round(bot[0]), Math.round(bot[1]), Math.round(mid[0] + (drawn ? 0 : bot[0] - x)), Math.round(mid[1]), LINNE, 0.3);
    F.part({ shadow: false });
    for (let i = -8; i < 8; i++) { const p = P(i / 8), q = P((i + 1) / 8), r = 1.15 - Math.abs(i + 0.5) / 8 * 0.5; F.cap(p[0], p[1], q[0], q[1], r, r, R); }
    F.cap(x, y - 1.5, x, y + 1.5, 1.3, 1.3, DARKL);
    if (look === 'skybow') { F.px(Math.round(top[0]) + 1, Math.round(top[1]) - 1, VIT); F.px(Math.round(bot[0]) + 1, Math.round(bot[1]) + 1, VIT); }
    if (drawn) { const sh = look === 'harpoon' ? STEEL : WOOD; F.cap(x + pull, y, x - 8, y, 0.5, 0.5, sh); F.pxs(BLADE[0], x - 9, y, x - 10, y); F.pxs(BLADE[2], x - 8, y - 1, x - 8, y + 1); if (look !== 'harpoon') F.pxs(0xb84a40, x + pull, y - 1, x + pull + 1, y - 1, x + pull, y + 1, x + pull + 1, y + 1); else F.pxs(BLADE[2], x - 7, y - 2, x - 7, y + 2); }
  }
}

// --------------------------------------------------------------------- huvudet
// (hx, hy) = skallens mitt. Skallen är 13 bred. Ansiktet tittar snett åt vänster.
function head(F, h, hx, hy, pose, blink, M, hasArm) {
  const cls = h.cls, sk = r5(skinOf(h), { mid: 1, cool: 350, shift: 16, dark: 0.46 }), hr = ramp(hairOf(h), 6, { mid: 2 }), iris = EYES[(h.hair + h.skin) % EYES.length];
  const cl = r5((LOOK[cls] || LOOK.guardian).cloth), lock = (pts, o) => F.kedja(pts.map(([x, y, r]) => [hx + x, hy + y, r]), hr, o);
  // bakom skallen: nackhår, huva, hästsvans
  F.part();
  if (cls === 'mage') lock([[3, -3, 3.5], [5.5, 3, 3], [5, 9, 2.2], [6.5, 13, 1]], { f: strimma(0.5, 3, 4, true) });
  else if (cls === 'ranger') lock([[3, -3, 3.5], [5.5, 3, 2.8], [5, 8, 1.8], [4, 11, 0.8]], { f: strimma(0.5, 3, 4, true) });
  else if (cls === 'bard') { lock([[3, -3, 3.5], [5.5, 2, 3], [6.5, 5, 2]], { f: strimma(0.5, 3, 3, true) }); F.ell(hx + 6.5, hy + 6, 1.8, 1.5, hr); }
  else if (cls === 'rogue') { F.ell(hx + 2, hy - 0.5, 7.6, 7.8, cl); F.cap(hx + 5, hy + 4, hx + 4.5, hy + 8, 3.4, 3, cl); F.cap(hx + 6.5, hy - 6, hx + 9, hy - 3.5, 2, 0.6, cl); }
  else if (cls === 'cleric') { const cw = r5(0xd8ceb6, { mid: 1, cool: 280 }); F.ell(hx + 1.5, hy - 0.5, 7.6, 7.6, cw); F.cap(hx + 4.5, hy + 4, hx + 4.5, hy + 8.5, 3.6, 3.4, cw); }
  else if (cls === 'shadow') { lock([[3, -2, 3.5], [5, 2, 2.2]]); lock([[4.5, -3.5, 2.2], [8, -4.5, 2], [10.5, -1.5, 1.5], [11, 3, 0.6]], { f: strimma(0.5, 3, 3, true) }); }   // hästsvansen högt bak
  else if (cls !== 'guardian' && cls !== 'berserker') lock([[3, -2, 3.5], [5, 3, 2.5]]);
  if (cls === 'berserker') lock([[3, -2, 3.5], [5.5, 3, 2.8], [6, 7, 1.6]], { f: strimma(0.5, 5, 3, true) });
  // skallen
  F.part({ line: cls !== 'rogue' && cls !== 'cleric' });
  F.ell(hx, hy, 6, 6, sk, { flat: 0.3, dl: 0.08 });
  F.ell(hx - 1.5, hy + 3.2, 4.2, 3.2, sk, { flat: 0.4, dl: 0.05 });                      // käken, lite smalare
  F.adds(-0.3, hx - 5, hy + 4, hx - 4, hy + 5, hx - 3, hy + 6);                         // hakans kant
  F.t(hx + 3.5, hy + 1, sk, 2); F.t(hx + 4, hy + 2, sk, 3); F.t(hx + 4, hy + 1, sk, 1);   // örat
  // ögonen: bortre (smalt) och närmre
  const ex = hx - 5, nx = hx - 2, ey = hy;
  const shut = blink || pose === 5, glad = pose === 8;
  if (shut) { F.pxs(K, ex, ey + 1, ex + 1, ey + 1, nx, ey + 1, nx + 1, ey + 1, nx + 2, ey + 1); if (pose === 5) F.pxs(K, ex + 1, ey, nx, ey); }
  else if (glad) F.pxs(K, ex, ey + 1, ex + 1, ey, nx, ey + 1, nx + 1, ey, nx + 2, ey + 1);
  else {
    F.pxs(K, ex, ey, ex + 1, ey, nx, ey, nx + 1, ey, nx + 2, ey);
    F.pxs(iris, ex, ey + 1, nx, ey + 1); F.pxs(A.mul(iris, 0.55), nx + 1, ey + 1); F.pxs(VIT, ex + 1, ey + 1, nx + 2, ey + 1);
    F.pxs(A.mul(iris, 0.7), ex, ey + 2, nx, ey + 2, nx + 1, ey + 2); F.t(ex + 1, ey + 2, sk, 2); F.t(nx + 2, ey + 2, sk, 2);
  }
  F.t(ex + 2, ey + 3, sk, 2);                                                            // näsan
  if (pose === 3 || pose === 8 || pose === 5 || pose === 16 || (pose >= 11 && pose <= 13)) { F.pxs(0x6a2a2a, hx - 4, hy + 4, hx - 3, hy + 4); F.px(hx - 4, hy + 5, 0x8a3a34); F.px(hx - 3, hy + 4, VIT); }
  else { F.t(hx - 4, hy + 4, sk, 3); F.t(hx - 3, hy + 4, sk, 2); }
  F.adds(-0.25, hx - 1, hy + 6, hx, hy + 6, hx + 1, hy + 5, hx + 2, hy + 5);              // skugga under hakan
  // hår och huvudbonad
  const lugg = (v) => {   // lockar från hjässan ner över pannan
    F.part({ shadow: false });
    const cp = F.clip; F.clip = (x, y) => y <= hy - 3 && (!cp || cp(x, y)); F.ell(hx + 0.8, hy - 2.6, 6.4, 4.4, hr, { f: strimma(0.35, 7, 3) }); F.clip = cp;
    lock([[1, -5, 2.4], [-4, -4, 1.8], [-6.2, -2, 0.7]]); lock([[2, -5, 2.2], [-1.5, -3.5, 1.5], [-3, -1.6, 0.6]], { dl: -0.15 });
    if (v !== 1) lock([[3, -5, 2.2], [1.5, -3, 1.4], [1, -1.4, 0.6]], { dl: 0.1 });
    lock([[4.5, -3, 2], [5, 1, 1.4], [3.5, 4.5, 0.6]], { dl: -0.1 });
    F.adds(0.5, hx - 1, hy - 6, hx - 2, hy - 5, hx - 3, hy - 4, hx + 2, hy - 6, hx + 1, hy - 5); F.adds(-0.35, hx - 1, hy - 3, hx, hy - 4, hx + 3, hy - 2, hx + 3, hy - 1);
    
  };
  if (cls === 'guardian') {
    const R = hasArm ? M : STEEL;
    F.part(); F.clip = (x, y) => y <= hy - 1 || x >= hx + 2; F.ell(hx + 0.6, hy - 0.8, 6.9, 6.9, R); F.clip = null;
    for (let x = hx - 6; x <= hx + 1; x++) { F.add(x, hy - 1, -0.55); F.add(x, hy - 2, 0.3); }             // brättet
    F.addLine(hx + 2, hy, hx + 2, hy + 5, 0.35); F.addLine(hx - 1, hy - 7, hx + 5, hy - 5, -0.3); F.pxs(GOLD[1], hx + 3, hy - 1, hx - 3, hy - 2); F.px(hx + 3, hy - 2, GOLD[0]);
    F.rect(hx - 3, hy - 1, 1, 3, R, { l: 0.5, bev: 0 });                                                     // nässkydd
    F.part({ shadow: false }); F.kedja([[hx - 1, hy - 7, 1.6], [hx + 3, hy - 10, 2.2], [hx + 8, hy - 8, 1.8], [hx + 10, hy - 3, 0.8]], WINE, { f: strimma(0.4, 2, 3) });   // plymen
  } else if (cls === 'mage') {
    lugg(0);
    const R = hasArm ? M : cl;
    F.part(); F.ell(hx + 0.5, hy - 3.6, 10, 2.3, R, { rot: -0.08 });                                        // brättet
    F.part({ shadow: false }); F.kedja([[hx + 0.5, hy - 5, 5.2], [hx + 2, hy - 9, 3.6], [hx + 4.5, hy - 13, 2], [hx + 8.5, hy - 14, 0.8]], R, { f: strimma(0.25, 4, 3) });
    for (let x = hx - 4; x <= hx + 6; x++) if (F.has(x, hy - 6)) F.t(x, hy - 6, GOLD, x < hx - 1 ? 0 : x < hx + 3 ? 1 : 3);
    F.pxs(GOLD[0], hx - 1, hy - 7, hx - 1, hy - 5, hx - 2, hy - 6); F.px(hx - 1, hy - 6, VIT);
    F.addLine(hx + 2, hy - 10, hx + 4, hy - 9, -0.4); F.addLine(hx + 4, hy - 13, hx + 6, hy - 12, -0.4);
  } else if (cls === 'cleric') {
    lugg(1);
    const cw = r5(0xd8ceb6, { mid: 1, cool: 280 });
    F.part(); F.clip = (x, y) => { const u = (x - (hx - 2.2)) / 5.6, v = (y - (hy + 1.6)) / 6.2; return u * u + v * v > 1; };
    F.ell(hx + 1.2, hy - 0.6, 7.4, 7.4, cw); F.clip = null;
    for (let a = -2.3; a < 1.9; a += 0.12) { const x = Math.round(hx - 2.2 + Math.cos(a) * 6), y = Math.round(hy + 1.6 + Math.sin(a) * 6.6); if (F.has(x, y) && y < hy + 7) F.t(x, y, GOLD, a < -1 ? 0 : a < 0.5 ? 1 : 2); }
    F.pxs(0xb84a40, hx - 2, hy - 6); F.pxs(GOLD[0], hx - 2, hy - 7, hx - 3, hy - 6, hx - 1, hy - 6);
  } else if (cls === 'rogue') {
    lugg(0);
    F.part(); F.clip = (x, y) => { const u = (x - (hx - 2.6)) / 5.4, v = (y - (hy + 1.2)) / 6.4; return u * u + v * v > 1; };
    F.ell(hx + 1.4, hy - 0.8, 7.5, 7.7, cl, { f: strimma(0.2, 9, 4, true) }); F.clip = null;
    for (let a = -2.4; a < 2.2; a += 0.1) { const x = Math.round(hx - 2.6 + Math.cos(a) * 5.8), y = Math.round(hy + 1.2 + Math.sin(a) * 6.8); if (F.has(x, y) && y < hy + 7) F.t(x, y, GOLD, a < -1.2 ? 0 : a < 0.4 ? 1 : 2); }
    F.part({ shadow: false, line: false }); lock([[-1, -4, 1.4], [-5, -2, 1.2], [-8, -0.5, 0.5]], { dl: 0.25 }); lock([[0, -3.5, 1.2], [-4, -0.5, 0.9], [-6, 2, 0.4]]);   // luggen sticker ut ur huvan
  } else if (cls === 'ranger') {
    lugg(0);
    F.part(); F.clip = (x, y) => y <= hy - 3; F.ell(hx + 1, hy - 3, 7, 4.6, cl); F.clip = null;
    F.cap(hx + 4, hy - 6, hx + 10, hy - 4.5, 2.2, 0.6, cl); F.cap(hx - 5, hy - 3.6, hx - 8, hy - 3, 1.2, 0.6, cl, { dl: -0.2 });
    for (let x = hx - 6; x <= hx + 7; x++) F.add(x, hy - 3, -0.12);
    F.part({ shadow: false }); F.cap(hx + 2, hy - 6, hx + 8, hy - 11, 1.3, 0.5, WINE); F.addLine(hx + 3, hy - 7, hx + 8, hy - 11, 0.4);
  } else if (cls === 'berserker') {
    const R = r5(0x5c6270);
    F.part(); F.cap(hx + 3, hy + 2.5, hx + 0.5, hy + 6, 1.2, 1.8, hr, { dl: -0.15 }); F.ell(hx - 2.5, hy + 6.3, 3.8, 2.6, hr); F.cap(hx - 3, hy + 7.5, hx - 2.5, hy + 11, 2.3, 0.6, hr);   // skägget: en ren klunga med spets
    F.addLine(hx - 5, hy + 5, hx - 1, hy + 5, 0.35); F.addLine(hx - 2, hy + 7, hx - 2, hy + 10, -0.35); F.pxs(0x6a2a2a, hx - 4, hy + 6, hx - 3, hy + 6);
    F.pxs(WINE[1], hx - 5, hy + 3, hx - 2, hy + 3, hx - 1, hy + 3);   // krigsmålning
    F.part(); F.clip = (x, y) => y <= hy - 2; F.ell(hx + 0.6, hy - 1.4, 6.8, 6.2, R); F.clip = null;
    for (let x = hx - 6; x <= hx + 7; x++) { F.add(x, hy - 2, -0.5); F.add(x, hy - 3, 0.25); } F.pxs(GOLD[1], hx - 4, hy - 3, hx, hy - 3, hx + 4, hy - 3);
    F.part({ shadow: false }); F.kedja([[hx - 5, hy - 4.5, 1.7], [hx - 8.5, hy - 6.5, 1.5], [hx - 9, hy - 10.5, 0.5]], BONE); F.kedja([[hx + 6, hy - 4.5, 1.7], [hx + 9.5, hy - 6.5, 1.5], [hx + 10, hy - 10.5, 0.5]], BONE, { dl: -0.2 });
  } else if (cls === 'alchemist') {
    lugg(0);
    F.part({ shadow: false }); lock([[3, -6, 1.6], [5, -8, 1], [6.5, -8.5, 0.4]], { dl: 0.1 });                                                                         // en rufsig tofs bak
    F.part({ shadow: false }); for (let x = hx - 6; x <= hx + 6; x++) if (F.has(x, hy - 5)) F.px(x, hy - 5, x < hx + 2 ? DARKL[2] : DARKL[3]);                          // remmen
    F.part({ shadow: false }); F.ell(hx - 1.5, hy - 5, 1.9, 1.9, BRASS, { flat: 0.3 }); F.ell(hx - 5, hy - 5, 1.2, 1.7, BRASS, { flat: 0.3, dl: -0.15 });               // glasögonen uppskjutna i pannan
    F.pxs(0x7ce0c8, hx - 1, hy - 5, hx - 5, hy - 5); F.pxs(0x3c9c8c, hx - 1, hy - 4); F.pxs(VIT, hx - 2, hy - 5);
    F.px(hx - 1, hy + 3, A.mul(sk[3], 0.8));                                                                                                                            // en sotfläck på kinden
  } else if (cls === 'harpooner') {
    lugg(1);
    F.part(); F.clip = (x, y) => y <= hy - 2; F.ell(hx + 0.8, hy - 2.4, 6.9, 5.6, cl); F.clip = null;                                                                   // sydvästens kulle
    F.part(); F.ell(hx + 2.4, hy - 2.2, 9.6, 2, cl, { rot: 0.24 });                                                                                                     // brättet: uppvikt fram, långt ner i nacken
    for (let x = hx - 5; x <= hx + 7; x++) if (F.has(x, hy - 4)) F.add(x, hy - 4, -0.35);
    F.addLine(hx - 1, hy - 8, hx + 4, hy - 7, 0.3); F.pxs(DARKL[2], hx + 4, hy + 2, hx + 3, hy + 4, hx + 2, hy + 6);                                                    // hakbandet
  } else if (cls === 'shadow') {
    F.part({ line: false }); F.clip = (x, y) => y >= hy + 2; F.ell(hx - 1.2, hy + 3, 5, 3.9, cl); F.clip = null;                                                        // masken över näsa och mun
    for (let x = hx - 6; x <= hx + 3; x++) if (F.has(x, hy + 2)) F.add(x, hy + 2, 0.4); F.addLine(hx - 4, hy + 4, hx - 1, hy + 5, -0.3);
    lugg(0);
    F.part({ shadow: false }); for (let x = hx - 6; x <= hx + 6; x++) if (F.has(x, hy - 3)) F.t(x, hy - 3, SCARF, x < hx - 2 ? 1 : x < hx + 3 ? 2 : 3);                 // pannbandet med stålplatta
    F.pxs(STEEL[0], hx - 4, hy - 3); F.pxs(STEEL[1], hx - 3, hy - 3, hx - 2, hy - 3);
  } else if (cls === 'tinker') {
    lugg(0);
    F.part(); F.ell(hx + 0.8, hy - 3.6, 8.4, 1.8, TOPHAT, { rot: -0.06 });                                                                                              // hattens brätte
    F.part({ shadow: false }); F.poly([[hx - 4.5, hy - 12], [hx + 6.5, hy - 13], [hx + 6, hy - 4], [hx - 4, hy - 3.6]], TOPHAT, { l: 0.3, bev: 0.3, f: (x) => (x > hx + 3 ? -0.3 : x < hx - 2 ? 0.15 : 0) });
    for (let x = hx - 4; x <= hx + 5; x++) { F.t(x, hy - 6, BRASS, x < hx - 1 ? 0 : x < hx + 3 ? 1 : 3); F.t(x, hy - 5, BRASS, x < hx + 2 ? 2 : 4); }                    // mässingsbandet
    F.part({ shadow: false }); F.ell(hx - 2, hy - 6.5, 2.2, 2.2, BRASS, { flat: 0.3 }); F.ell(hx + 3, hy - 6.5, 1.9, 2, BRASS, { flat: 0.3, dl: -0.15 });                // glasögonen på hattbandet
    F.pxs(0xffb060, hx - 2, hy - 7, hx - 1, hy - 6, hx + 3, hy - 7); F.pxs(0xe8703c, hx - 2, hy - 6, hx + 3, hy - 6); F.px(hx - 3, hy - 7, VIT);
    F.pxs(BRASS[1], hx + 1, hy - 14, hx + 3, hy - 14, hx + 2, hy - 15, hx + 2, hy - 13); F.px(hx + 2, hy - 14, DARKL[3]);                                              // ett litet kugghjul på kullen
  } else if (cls === 'bard') {
    lugg(0);
    F.part(); F.ell(hx + 1.6, hy - 5.2, 7.6, 3.4, cl, { rot: -0.22 }); for (let x = hx - 5; x <= hx + 7; x++) if (F.has(x, hy - 3) && !F.has(x, hy - 2 + 20)) F.add(x, hy - 3, -0.5);
    F.px(hx - 3, hy - 4, GOLD[0]);
    F.part({ shadow: false }); F.kedja([[hx + 4, hy - 6, 1.2], [hx + 8, hy - 10, 1.6], [hx + 12, hy - 11, 0.6]], r5(0xc8b89c, { mid: 1 })); F.addLine(hx + 5, hy - 7, hx + 11, hy - 11, -0.45);
  }
}

// --------------------------------------------------------------------- figuren
function drawHero(F, h, pose, blink) {
  const cls = h.cls, look = LOOK[cls] || LOOK.guardian, g = h.gear || {}, wpn = g.w && ITEM[g.w], arm = g.a && ITEM[g.a], charm = g.t && ITEM[g.t];
  const fam = arm ? arm.f : look.fam, J = skel(pose, cls, !!(wpn || look.w)), sk = r5(skinOf(h), { mid: 1, cool: 350, shift: 16, dark: 0.46 });
  const pv = pathLook(h), cl = r5(pv ? pv.cloth : look.cloth), M = arm ? (fam === 'heavy' ? r6 : r5)(pathMetal(h, TIER[arm.f][arm.t])) : fam === 'heavy' ? (pv ? r6(pathMetal(h, 0x8c96a6)) : STEEL) : cl;
  const heavy = fam === 'heavy', robe = fam === 'robe', bare = fam === 'bare';
  const trim = cls === 'cleric' && !arm ? r5(0xb84a40) : GOLD;
  const limb = (a, b, c, r0, r1, R, o) => F.cap(a[0], a[1], b[0], b[1], r0, (r0 + r1) / 2, R, o).cap(b[0], b[1], c[0], c[1], (r0 + r1) / 2, r1, R, o);
  const wlook = look.w ? (look.w === 'daggers' ? 'dagger' : look.w) : wpn ? wpn.look : null, farW = cls === 'guardian', wt = wpn ? wpn.t : 0, kast = pose === 16;
  const tom = pose === 14 && (wlook === 'flask' || wlook === 'harpoon');   // flaskan/harpunen är kastad: handen är tom
  const wdir = () => {   // vapnets riktning per pos
    const rod = ['staff', 'wand', 'coral', 'orb', 'star'].includes(wlook);
    if (kast) return rod ? [-0.06, -1] : [-0.55, 0.84];
    if (wlook === 'harpoon') return pose === 11 ? [-0.97, -0.24] : pose === 12 ? [-1, 0.04] : pose === 13 ? [-0.85, 0.52] : pose === 3 ? [-1, -0.08] : pose === 9 || pose === 10 ? [-0.9, -0.44] : pose === 7 ? [-0.75, -0.66] : pose === 5 ? [-0.8, -0.6] : pose === 4 || pose === 8 ? [-0.18, -1] : [-0.06, -1];
    if (wlook === 'dagger') return pose === 11 ? [0.45, -0.9] : pose === 12 ? [-0.72, -0.7] : pose === 13 ? [-0.9, 0.44] : pose === 3 ? [-1, 0.1] : pose === 4 || pose === 8 ? [-0.3, -0.95] : pose === 7 ? [-0.8, -0.6] : pose === 9 || pose === 10 ? [0.7, 0.7] : [-0.5, 0.87];
    if (wlook === 'crossbow') return pose === 3 || pose === 14 ? [-1, 0] : pose === 12 || pose === 13 ? [-1, 0.1] : pose === 5 ? [-0.6, -0.8] : pose === 8 || pose === 4 ? [-0.3, -0.95] : [-0.5, -0.87];
    if (pose === 3 || pose === 14) return rod ? [-1, -0.45] : [-1, 0.12];
    if (pose === 9 || pose === 10) return farW ? [0.6, -0.8] : rod ? [-0.5, -0.86] : [-0.82, -0.57];
    if (pose === 11) return farW ? [0.45, -0.9] : [0.5, -0.87];
    if (pose === 12) return [-0.72, -0.7];
    if (pose === 13) return [-0.85, 0.52];
    if (pose === 4 || pose === 8) return farW ? [0.15, -1] : [-0.18, -1];
    if (pose === 7) return farW ? [0.5, -1] : [-0.75, -0.7];
    if (pose === 5) return farW ? [0.9, -0.5] : [-0.8, -0.6];
    return rod ? [-0.06, -1] : farW ? [0.42, -1] : [-0.3, -1];
  };
  const scratch = pose === 15, restF = scratch ? skel(0, cls, !!wpn).hF : null;   // väktarens svärd hänger kvar vid sidan när handen kliar
  const drawW = (hand) => { if (scratch && farW) hand = restF; if (wlook && !tom) { const [dx, dy] = wdir(); weapon(F, wlook, Math.round(hand[0]), Math.round(hand[1]), dx, dy, pose, wt); } };
  const armR = heavy ? M : bare ? sk : robe ? M : cls === 'bard' || cls === 'ranger' || cls === 'rogue' || cls === 'harpooner' || cls === 'shadow' ? cl : LINNE;
  const cuffR = cls === 'harpooner' ? sk : cls === 'shadow' ? SCARF : cls === 'alchemist' ? LEATHER : robe || cls === 'rogue' ? GOLD : LEATHER;
  const arm1 = (s, e, hd, far) => {
    const o = far ? { dl: -0.2 } : undefined;
    F.part(); limb(s, e, hd, 1.9, robe ? 2.1 : 1.6, armR, o);
    if (bare) { const m = [(e[0] + hd[0]) / 2, (e[1] + hd[1]) / 2]; F.cap(m[0], m[1], hd[0], hd[1], 1.9, 1.8, LEATHER, o); }
    else if (heavy) { F.ell(e[0], e[1], 2, 2, M, { dl: 0.1 }); }
    else { const m = [e[0] + (hd[0] - e[0]) * 0.6, e[1] + (hd[1] - e[1]) * 0.6]; F.cap(m[0], m[1], hd[0], hd[1], robe ? 2.1 : 1.8, robe ? 2.2 : 1.8, cuffR, o); }
    F.ell(hd[0], hd[1] + 0.3, 1.5, 1.5, heavy ? M : cls === 'alchemist' || cls === 'tinker' ? LEATHER : sk, o);
    if (heavy) { F.part(); F.ell(s[0] + (far ? 0.6 : -0.6), s[1] - 0.6, 3, 2.6, M, far ? { dl: -0.15 } : undefined); F.add(s[0] - 1, s[1] + 1, -0.4); F.add(s[0], s[1] + 1, -0.4); }
    else if (bare && !far) { F.part(); F.ell(s[0] - 0.5, s[1] - 0.8, 3.2, 2.6, r5(0x6e5038), { f: strimma(0.6, 4, 2, true) }); }
  };

  // --- bakom allt: mantel/kappa, luta, koger
  const capeR = h.mantle ? r5(h.mantle) : cls === 'guardian' ? WINE : cls === 'berserker' ? r5(0x6e5038) : cls === 'rogue' || cls === 'ranger' || cls === 'mage' ? cl : cls === 'bard' ? r5(0xb08a3c) : null;
  const sway = ATK(pose) ? 3 : pose === 9 || pose === 10 ? 3 : pose === 11 ? -1 : pose === 5 ? -2 : pose === 1 ? 1 : 0, hemY = cls === 'bard' ? 27 : cls === 'berserker' ? 29 : 34;
  if (capeR) {
    F.part();
    F.poly([[J.sN[0] - 1, J.sN[1] - 2], [J.sF[0] + 2.5, J.sF[1] - 2], [J.sF[0] + 5 + sway, hemY - 4], [J.sF[0] + 4 + sway, hemY + 1], [J.sN[0] - 3 + sway, hemY], [J.sN[0] - 3.5, hemY - 6]], capeR, { l: -0.1, bev: 0.25, f: (x) => [0.18, -0.12, 0.1, -0.25, 0.05, -0.1][(x + 60) % 6] });
    if (h.mantle) {   // manteln: guldfåll längs nederkanten och ett spänne vid axeln
      for (let x = Math.round(J.sN[0] - 4 + sway); x <= Math.round(J.sF[0] + 6 + sway); x++) for (let y = hemY + 2; y >= hemY - 5; y--) if (F.has(x, y)) { F.px(x, y, GOLD[(x & 1) + 1]); break; }
      F.px(Math.round(J.sF[0] + 2), Math.round(J.sF[1] - 1), GOLD[0]);
    }
  }
  if (cls === 'bard') { F.part(); F.cap(J.ch[0] + 3, J.ch[1] - 1, J.ch[0] + 9, J.ch[1] - 9, 0.9, 0.9, DARKL); F.ell(J.ch[0] + 5, J.ch[1] + 3, 3.6, 4.2, WOOD, { rot: 0.5 }); F.px(Math.round(J.ch[0] + 5), Math.round(J.ch[1] + 3), DARKL[3]); F.px(Math.round(J.ch[0] + 10), Math.round(J.ch[1] - 10), BONE[1]); }
  if (cls === 'alchemist') {   // ryggsäcken: en stor glaskolv med bubblande brygd och två provrör
    const bx = J.ch[0] + 6.5, by = J.ch[1] - 0.5, G = r5(0xbfe4dc, { mid: 1 }), q = LIQ[(wt + 2) % 5];
    F.part(); F.cap(bx, by - 3, bx + 0.5, by - 8, 1.3, 1.1, G); F.ell(bx, by, 4, 4.4, G, { dl: 0.1 }); F.rect(Math.round(bx) - 1, Math.round(by) - 10, 3, 2, WOOD, { l: 0.3 });
    for (let yy = 0; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) if (xx * xx + yy * yy <= 11) F.px(Math.round(bx) + xx, Math.round(by) + yy, yy === 0 ? A.mix(q, 0xffffff, 0.4) : xx > 1 ? A.mul(q, 0.7) : q);
    F.px(Math.round(bx) - 2, Math.round(by) - 3, VIT); F.px(Math.round(bx) + 1, Math.round(by) - 2 - (pose % 2), A.mix(q, 0xffffff, 0.5));
    F.part(); F.rect(Math.round(J.ch[0]) + 2, Math.round(J.ch[1]) - 3, 3, 8, LEATHER, { l: 0.1 });
  }
  if (cls === 'tinker') {   // ryggsäcken: kugghjul, skorsten och ett koger med bultar
    const bx = Math.round(J.ch[0]) + 3, by = Math.round(J.ch[1]) - 5;
    F.part(); F.rect(bx, by, 6, 10, LEATHER, { l: 0.1 }); F.rect(bx + 4, by - 5, 2, 5, BRASS, { rund: 'x' }); F.px(bx + 4, by - 6, DARKL[3]); F.px(bx + 5, by - 6, DARKL[3]);
    for (const [dx, dy] of [[1, -3], [2, -4]]) { F.px(bx + dx, by + dy, STEEL[1]); F.px(bx + dx, by + dy + 1, WOOD[1]); F.px(bx + dx, by + dy + 2, WOOD[2]); }
    F.part(); F.ell(bx + 5.5, by + 5, 3.3, 3.3, BRASS, { flat: 0.5 }); F.px(bx + 5, by + 5, DARKL[3]); F.px(bx + 6, by + 5, DARKL[3]);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + (pose % 2) * 0.5; F.px(Math.round(bx + 5.5 + Math.cos(a) * 4.2), Math.round(by + 5 + Math.sin(a) * 4.2), BRASS[2]); }
  }
  if (cls === 'shadow') {   // den röda halsduken: två långa ändar som fladdrar bakåt
    const nx = J.hd[0] + 3, ny = J.hd[1] + 7, w2 = sway * 1.2 + (pose === 1 ? 1 : 0);
    F.part(); F.kedja([[nx, ny, 1.9], [nx + 5 + w2, ny + 1.5, 1.7], [nx + 9 + w2 * 1.6, ny + 5, 1.3], [nx + 11 + w2 * 2.2, ny + 10, 0.5]], SCARF, { f: strimma(0.4, 2, 3) });
    F.part(); F.kedja([[nx - 1, ny + 1, 1.6], [nx + 3 + w2, ny + 5, 1.4], [nx + 5 + w2 * 1.5, ny + 10, 1], [nx + 5 + w2 * 2, ny + 15, 0.4]], SCARF, { dl: -0.22 });
  }
  if (cls === 'harpooner') {   // en rulle lina över ryggen
    F.part(); F.ell(J.ch[0] + 4.5, J.ch[1] + 2, 3.4, 4.6, ROPE, { rot: -0.3, f: strimma(0.6, 3, 2) }); F.px(Math.round(J.ch[0] + 5), Math.round(J.ch[1] + 2), DARKL[3]); F.px(Math.round(J.ch[0] + 5), Math.round(J.ch[1] + 3), DARKL[3]);
  }
  if (cls === 'ranger' || (cls === 'rogue' && wpn?.f === 'bow')) { F.part(); F.cap(J.ch[0] + 3, J.ch[1] + 3, J.ch[0] + 7, J.ch[1] - 5, 2, 2, LEATHER); for (const [dx, dy] of [[6, -8], [8, -7], [9, -5]]) { F.px(Math.round(J.ch[0] + dx), Math.round(J.ch[1] + dy), 0xb84a40); F.px(Math.round(J.ch[0] + dx), Math.round(J.ch[1] + dy + 1), VIT); } }
  // --- bortre armen (och väktarens vapen när det inte hugger)
  const farFront = farW && ATK(pose), dual = look.w === 'daggers';
  const dolk2 = () => { const d = pose === 11 ? [0.8, -0.6] : pose === 12 || pose === 13 || pose === 3 ? [-0.9, 0.44] : pose === 8 || pose === 4 ? [0.3, -0.95] : pose === 9 || pose === 10 ? [0.7, 0.7] : [0.5, 0.87]; weapon(F, 'dagger', Math.round(J.hF[0]), Math.round(J.hF[1]), d[0], d[1], pose, wt); };
  if (!farFront && !(kast && !farW)) { if (farW) drawW(J.hF); if (dual && !scratch) dolk2(); arm1(J.sF, J.eF, J.hF, true); }
  // --- benen
  const legR = heavy ? M : bare ? LEATHER : cls === 'rogue' || cls === 'mage' ? LINNE : cls === 'bard' ? r5(0x6a4a5a) : cls === 'ranger' ? r5(0x6a5a44) : cls === 'harpooner' ? r5(0x4a5a72) : cls === 'shadow' ? r5(0x3a3654) : cls === 'tinker' ? r5(0x5e4c3c) : LINNE;
  const bootR = heavy ? M : cls === 'bard' || cls === 'harpooner' || cls === 'shadow' ? DARKL : LEATHER;
  const leg = (l, k, f, far) => {
    const o = far ? { dl: -0.22 } : undefined;
    F.part(); limb(l, k, f, 2.4, 1.8, legR, o);
    const m = [k[0] + (f[0] - k[0]) * 0.35, k[1] + (f[1] - k[1]) * 0.35];
    const ob = { dl: far ? -0.5 : -0.28 }; F.cap(m[0], m[1], f[0], f[1] - 0.6, 2.1, 2, bootR, heavy ? o : ob); F.ell(f[0] - 1.1, f[1] + 0.5, 2.7, 1.5, bootR, heavy ? o : ob);
    F.addLine(m[0] - 2, m[1], m[0] + 2, m[1], 0.3); if (heavy) F.ell(k[0], k[1], 1.9, 1.9, M, { dl: 0.12 });
  };
  leg(J.lF, J.kF, J.fF, true); leg(J.lN, J.kN, J.fN, false);
  // --- bålen
  const bodyR = heavy ? M : bare ? sk : robe ? M : arm ? M : cls === 'rogue' ? r5(0x6e6480) : cl;
  F.part();
  F.ell(J.hp[0], J.hp[1], 4.2, 3, bare ? LEATHER : heavy ? r5(0x4a4650) : bodyR);
  F.ell(J.ch[0], J.ch[1], 4.7, 4.2, bodyR);
  F.cap(J.ch[0] - 0.5, J.ch[1] - 4.5, J.hd[0], J.hd[1] + 6, 1.8, 1.8, sk, { dl: -0.3 });   // halsen
  const cx = Math.round(J.ch[0]), cy = Math.round(J.ch[1]), hy = Math.round(J.hp[1]);
  if (heavy) {
    F.addLine(cx - 4, cy + 2, cx + 3, cy + 2, -0.5); F.addLine(cx - 1, cy - 3, cx - 1, cy + 1, -0.3); F.adds(0.4, cx - 3, cy - 2, cx - 2, cy - 3, cx - 3, cy - 1);
    F.rect(cx - 4, hy - 1, 9, 2, LEATHER, { l: 0.1 }); F.px(cx - 1, hy - 1, GOLD[0]); F.px(cx - 1, hy, GOLD[2]);
    F.part(); F.poly([[cx - 5, hy + 1], [cx - 0.5, hy + 1], [cx - 1, hy + 5], [cx - 5.5, hy + 4]], M, { l: 0.35 }); F.poly([[cx + 0.5, hy + 1], [cx + 5, hy + 1], [cx + 5.5, hy + 4], [cx + 1, hy + 5]], M, { l: 0 });   // höftplåtar
    if (cls === 'guardian') { F.poly([[cx - 2, cy - 2], [cx + 2, cy - 2], [cx + 2, hy + 6], [cx, hy + 7.5], [cx - 2, hy + 6]], cl, { l: 0.3, bev: 0.25 }); F.pxs(GOLD[1], cx - 1, cy + 1, cx, cy + 1, cx - 1, cy + 2, cx, cy, cx - 1, cy); F.addLine(cx - 2, hy, cx + 1, hy, -0.5); }   // vapenrock
    else if (arm && arm.t >= 3) F.pxs(arm.t === 3 ? 0xe8703c : VIT, cx - 2, cy, cx - 1, cy - 1, cx - 1, cy + 1, cx, cy);
  } else if (bare) {
    F.adds(-0.35, cx - 3, cy + 1, cx - 2, cy + 1, cx, cy + 1, cx + 1, cy + 1, cx - 1, cy - 1, cx - 1, cy, cx - 1, cy + 3, cx - 3, cy + 3, cx + 1, cy + 3);   // bröst och mage
    F.addLine(cx + 3, cy - 4, cx - 4, cy + 3, 0); F.cap(cx + 3.5, cy - 4, cx - 4, cy + 3, 0.7, 0.7, DARKL);                                              // rem
    F.rect(cx - 4, hy - 1, 9, 2, DARKL, { l: 0.2 }); F.px(cx - 1, hy - 1, GOLD[0]); F.px(cx - 1, hy, GOLD[2]);
    F.part(); F.poly([[cx - 5, hy + 1], [cx + 5, hy + 1], [cx + 5.5, hy + 5], [cx + 2, hy + 6.5], [cx, hy + 5], [cx - 3, hy + 6.5], [cx - 5.5, hy + 4.5]], cl, { l: 0.2, f: (x) => [0.1, -0.2, 0.15, -0.1][(x + 40) % 4] });
  } else if (robe) {
    const sw = ATK(pose) || pose === 9 || pose === 10 ? -2 : pose === 5 || pose === 11 ? 1 : 0, hem = pose === 1 || pose === 2 || pose === 9 ? 37.5 : pose === 10 ? 36.5 : 38.5;
    F.part({ shadow: false, line: false });
    F.poly([[cx - 4.5, hy - 1], [cx + 5, hy - 1], [cx + 7.5, hem - 3], [cx + 7 + sw, hem], [cx - 6 + sw * 2, hem], [cx - 6.5 + sw, hem - 4]], M, { l: 0.22, bev: 0.3, f: (x, y) => [0.18, 0.1, 0, -0.12, -0.34][(x - cx + 40 + (y > 34 ? 1 : 0)) % 5] - (x > cx + 3 ? 0.25 : 0) });
    for (let x = cx - 9; x <= cx + 9; x++) { if (F.has(x, hem - 1) && !F.has(x, hem)) F.t(x, hem - 1, trim, x < cx - 2 ? 0 : x < cx + 3 ? 1 : 3); }
    F.rect(cx - 4, hy - 2, 9, 2, cls === 'cleric' ? r5(0xb84a40) : DARKL, { l: 0.25 }); F.px(cx - 2, hy - 2, GOLD[0]); F.px(cx - 2, hy - 1, GOLD[2]);
    F.cap(cx - 2, hy, cx - 2.5, hy + 5, 0.8, 0.6, cls === 'cleric' ? r5(0xb84a40) : GOLD);                     // skärpets ände
    if (cls === 'cleric') F.pxs(GOLD[1], cx - 1, cy - 2, cx - 1, cy - 1, cx - 1, cy, cx - 1, cy + 1, cx - 2, cy - 1, cx, cy - 1);   // lyktmärket
    F.addLine(cx - 1, cy - 4, cx - 3, cy - 1, -0.35); F.addLine(cx + 1, cy - 3, cx + 2, cy + 2, -0.3);
    F.pxs(trim[1], cx - 3, cy - 4, cx - 2, cy - 3, cx - 1, cy - 2 - (cls === 'cleric' ? 9 : 0));
  } else {
    // lätt: skjorta, väst, bälte med spänne och väska
    F.addLine(cx - 1, cy - 4, cx - 1, cy + 2, -0.4); F.adds(0.3, cx - 2, cy - 4, cx - 2, cy - 3); F.t(cx - 1, cy - 4, LINNE, 0); F.t(cx - 2, cy - 4, LINNE, 1); F.t(cx - 1, cy - 3, LINNE, 1);
    F.rect(cx - 4, hy - 2, 9, 2, DARKL, { l: 0.25 }); F.px(cx - 2, hy - 2, GOLD[0]); F.px(cx - 2, hy - 1, GOLD[2]);
    if (cls === 'bard') F.pxs(GOLD[1], cx - 3, cy - 1, cx - 3, cy + 1); else F.cap(cx + 2.5, hy, cx + 3, hy + 1.5, 1.4, 1.4, LEATHER);
    if (cls === 'rogue' || cls === 'ranger' || cls === 'harpooner' || arm) { F.part({ shadow: false }); F.poly([[cx - 4.5, hy], [cx + 5, hy], [cx + 5, hy + 3.5], [cx + 1, hy + 4.5], [cx - 1, hy + 3], [cx - 4.5, hy + 4]], bodyR, { l: 0.15, f: (x) => [0.1, -0.2, 0.15, -0.1][(x + 40) % 4] }); }
    if (cls === 'harpooner') {   // oljerocken: knappar, och en röd snusnäsduk i halsen
      F.pxs(GOLD[1], cx - 2, cy - 1, cx - 2, cy + 1); F.pxs(SCARF[1], cx - 3, cy - 4, cx - 2, cy - 4, cx - 1, cy - 4, cx - 2, cy - 3); F.px(cx - 3, cy - 4, SCARF[0]);
    } else if (cls === 'shadow') {   // röd gördel med ändar, lindad bröstkorg
      F.rect(cx - 4, hy - 2, 9, 2, SCARF, { l: 0.25 }); F.cap(cx + 2.5, hy, cx + 4, hy + 5, 0.9, 0.5, SCARF, { dl: -0.2 }); F.cap(cx + 1.5, hy, cx + 1.5, hy + 4, 0.8, 0.4, SCARF);
      F.addLine(cx - 3, cy - 1, cx + 3, cy - 3, -0.35); F.addLine(cx - 3, cy + 1, cx + 3, cy - 1, -0.35); F.pxs(STEEL[1], cx + 2, cy + 1, cx + 3, cy);
    } else if (cls === 'tinker') {   // läderförkläde med mässingsspännen och verktyg i bältet
      F.part({ shadow: false }); F.poly([[cx - 3.5, cy - 2], [cx + 2.5, cy - 2], [cx + 3.5, hy + 4.5], [cx - 4.5, hy + 4.5]], LEATHER, { l: 0.25, bev: 0.25 });
      F.pxs(BRASS[0], cx - 3, cy - 2, cx + 2, cy - 2); F.rect(cx - 4, hy - 2, 9, 2, DARKL, { l: 0.25 }); F.px(cx - 1, hy - 2, BRASS[0]); F.px(cx - 1, hy - 1, BRASS[2]);
      F.pxs(STEEL[0], cx + 2, hy + 1, cx + 2, hy + 2); F.pxs(WOOD[1], cx + 2, hy, cx - 3, hy + 1); F.pxs(STEEL[1], cx - 3, hy + 2, cx - 3, hy + 3);
    }
  }
  if (cls === 'alchemist') {   // rem över bröstet med tre små flaskor
    F.cap(cx + 3.5, cy - 4, cx - 4, cy + 3, 0.8, 0.8, LEATHER);
    for (const [dx, dy, q] of [[1, -3, 0xe8604c], [-1, -1, 0x5aa4ec], [-3, 1, 0xf4d860]]) { F.px(cx + dx, cy + dy, VIT); F.px(cx + dx, cy + dy + 1, q); F.px(cx + dx, cy + dy + 2, A.mul(q, 0.7)); }
  }
  if (cls === 'shadow') { F.part(); F.ell(J.ch[0] - 0.5, J.ch[1] - 4.6, 4.4, 2.1, SCARF, { f: strimma(0.4, 2, 3) }); }   // halsduken lindad om halsen
  if (charm) { F.px(cx - 1, cy - 3, GOLD[1]); F.px(cx - 1, cy - 2, GEM[charm.t] || GEM[0]); }
  // mantelns framkanter över axlarna, med guldkant (skissen)
  if (capeR && cls !== 'berserker' && cls !== 'bard') {
    F.part({ shadow: false });
    const sN = J.sN, sF = J.sF, len = cls === 'guardian' ? 3 : 9;
    F.poly([[sN[0] - 2.5, sN[1] - 2.5], [sN[0] + 2.5, sN[1] - 3], [sN[0] + 2, sN[1] + len * 0.5], [sN[0] + 0.5 + sway * 0.4, sN[1] + len], [sN[0] - 4 + sway * 0.5, sN[1] + len + 1], [sN[0] - 3.5, sN[1] + 2]], capeR, { l: 0.25, f: (x, y) => (x + y) % 5 === 0 ? -0.3 : 0 });
    F.poly([[sF[0] - 2, sF[1] - 3], [sF[0] + 3, sF[1] - 2], [sF[0] + 4.5, sF[1] + len], [sF[0] + 1, sF[1] + len + 0.5], [sF[0] - 0.5, sF[1] + len * 0.5]], capeR, { l: -0.15 });
    for (let k = 0; k <= len; k++) { const t = k / len, x = Math.round(sN[0] + 2 - 1.5 * t * t + sway * 0.4 * t), y = Math.round(sN[1] - 2 + (len + 2) * t); if (F.has(x, y)) F.t(x, y, GOLD, k < 3 ? 0 : 1); const x2 = Math.round(sF[0] - 1.5 + 1.5 * t), y2 = Math.round(sF[1] - 2 + (len + 2) * t); if (F.has(x2, y2)) F.t(x2, y2, GOLD, 2); }
    F.pxs(GOLD[0], cx - 2, cy - 4); F.pxs(GOLD[2], cx - 1, cy - 4);                                           // spännet
  }
  // --- huvudet
  head(F, h, Math.round(J.hd[0]), Math.round(J.hd[1]), pose, blink, M, !!arm && heavy);
  if (scratch) { F.part(); F.cap(J.hF[0] + 1.5, J.hF[1] + 3, J.hF[0], J.hF[1], 1.5, 1.5, heavy ? M : sk); F.ell(J.hF[0], J.hF[1], 1.7, 1.7, heavy ? M : sk); }   // handen framför håret
  // --- närmre armen, vapnet och skölden
  if (farFront) { arm1(J.sN, J.eN, J.hN, false); drawW(J.hF); arm1(J.sF, J.eF, J.hF, false); }
  else if (farW) arm1(J.sN, J.eN, J.hN, false);
  else if (kast) { drawW(J.hN); arm1(J.sN, J.eN, J.hN, false); arm1(J.sF, J.eF, J.hF, false); }   // bortre armen framför kroppen: kniven har just lämnat handen
  else { if (!ATK(pose) || !wlook) { drawW(J.hN); arm1(J.sN, J.eN, J.hN, false); } else { arm1(J.sN, J.eN, J.hN, false); drawW(J.hN); F.part({ line: false, shadow: false }); F.ell(J.hN[0], J.hN[1] + 0.3, 1.4, 1.4, heavy ? M : sk); } }
  if (cls === 'guardian') {
    const sx = Math.round(pose === 7 ? J.hN[0] - 3 : ATK(pose) ? J.hN[0] + 1 : J.hN[0] - 2), sy = Math.round(J.hN[1] - (pose === 7 ? 3 : 2)), R = arm ? M : STEEL;
    F.part();
    F.poly([[sx - 4, sy - 6], [sx + 4, sy - 6], [sx + 4.5, sy + 1], [sx + 0.5, sy + 7.5], [sx - 0.5, sy + 7.5], [sx - 4.5, sy + 1]], R, { l: 0.3, bev: 0.4 });
    F.poly([[sx - 2.5, sy - 4.5], [sx + 2.5, sy - 4.5], [sx + 3, sy + 0.5], [sx, sy + 5.5], [sx - 3, sy + 0.5]], cl, { l: 0.3, bev: 0.2, f: (x) => x > sx ? -0.3 : 0 });
    F.pxs(GOLD[0], sx - 1, sy - 2, sx - 1, sy - 1, sx - 1, sy, sx - 1, sy + 1, sx - 2, sy - 1); F.pxs(GOLD[2], sx, sy - 1, sx, sy - 2, sx, sy, sx, sy + 1, sx + 1, sy - 1);
  }
}

const cache = new Map();
export function hero(h, pose = 0, blink = false) {
  if (!LOOK[h.cls]) h = { ...h, cls: 'guardian' };   // okänd klass (en väns hjälte från en nyare version) får inte krascha
  const g = h.gear || {}, key = `${h.cls}:${h.skin}:${h.hair}:${g.w || ''}:${g.a || ''}:${g.t || ''}:${pose}:${blink ? 1 : 0}:${heroKey(h)}`;
  let c = cache.get(key);
  if (!c) {
    const big = pose >= 9, F = big ? Form(BW, BH) : Form(CW, CH); F.ox = big ? BOX : HERO_OX; F.oy = big ? BOY : HERO_OY;
    drawHero(F, h, pose, blink); c = F.bake().canvas(); c._ox = F.ox; c._oy = F.oy; cache.set(key, c);
  }
  return c;
}
// samma bild helt i en färg (vit blixt när någon träffas, efterbilder i genombrotten)
const tints = new WeakMap();
export function tinted(im, col = '#fff8ec') {
  let m = tints.get(im); if (!m) tints.set(im, m = new Map());
  let t = m.get(col);
  if (!t) { t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const x = t.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); t._ox = im._ox; t._oy = im._oy; m.set(col, t); }
  return t;
}
// skuggkopian (rapporten a207): samma figur i mörklila toner där ljuset finns kvar (ljusheten väljer tonen, så formen och
// ljuset uppifrån vänster syns), konturen nästan svart och två ljusa ögon. Inte en platt siluett.
const SKUGGA = ['#120a20', '#22143a', '#33205a', '#462c76', '#5a3c90', '#7454aa'], SK_OGA = ['#f4ecff', '#c4a4f4'];
const skuggor = new Map();
export function skuggfigur(h, pose = 0) {
  const im = hero(h, pose, false), key = im;
  let t = skuggor.get(key); if (t) return t;
  t = document.createElement('canvas'); t.width = im.width; t.height = im.height; t._ox = im._ox; t._oy = im._oy;
  const x = t.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, t.width, t.height), p = d.data, hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)], T = SKUGGA.map(hex);
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 8) continue;
    const L = (p[i] * 0.3 + p[i + 1] * 0.55 + p[i + 2] * 0.15) / 255, c = T[L < 0.13 ? 0 : L < 0.27 ? 1 : L < 0.42 ? 2 : L < 0.57 ? 3 : L < 0.72 ? 4 : 5];
    p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255;
  }
  // ögonen sitter där huvudet ritas (skel), en rad under ögonlinjen: ljus kärna och en ljuslila kant
  const cls = LOOK[h.cls] ? h.cls : 'guardian', J = skel(pose, cls, !!((h.gear?.w && ITEM[h.gear.w]) || LOOK[cls].w));
  const hx = Math.round(J.hd[0]) + (im._ox ?? HERO_OX), hy = Math.round(J.hd[1]) + (im._oy ?? HERO_OY), ey = hy + 1;
  const put = (px, py, s) => { if (px < 0 || py < 0 || px >= t.width || py >= t.height) return; const j = (py * t.width + px) * 4; if (p[j + 3] < 8) return; const c = hex(s); p[j] = c[0]; p[j + 1] = c[1]; p[j + 2] = c[2]; };
  if (pose !== 5) { put(hx - 5, ey, SK_OGA[1]); put(hx - 4, ey, SK_OGA[0]); put(hx - 2, ey, SK_OGA[1]); put(hx - 1, ey, SK_OGA[0]); put(hx, ey, SK_OGA[0]); }
  x.putImageData(d, 0, 0);
  if (skuggor.size > 120) skuggor.clear();
  skuggor.set(key, t);
  return t;
}
// rita figuren med fötterna mitt på (fx, fy). flip = tittar åt höger, ko = fallen (ligger), skugga = skuggkopian
export function drawHeroAt(c, h, fx, fy, o = {}) {
  let im = o.skugga ? skuggfigur(h, o.pose || 0) : hero(h, o.pose || 0, !!o.blink); if (o.tint) im = tinted(im, o.tint === true ? undefined : o.tint);
  const x = Math.round(fx - 14 - (im._ox ?? HERO_OX)), y = Math.round(fy - 39 - (im._oy ?? HERO_OY));
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  if (o.flip) { c.save(); c.translate(Math.round(fx) * 2, 0); c.scale(-1, 1); c.drawImage(im, x, y); c.restore(); }
  else if (o.ko) { c.save(); c.translate(Math.round(fx) - 20, Math.round(fy) + 2); c.rotate(-Math.PI / 2); c.drawImage(im, -(im._ox ?? HERO_OX) - 2, -(im._oy ?? HERO_OY)); c.restore(); }
  else c.drawImage(im, x, y);
  if (o.alpha != null) c.restore();
}
// porträtt för turordningen och hjältelistan: huvud och axlar, 20×18
export function portrait(c, h, x, y) { const im = hero(h, 0, false); c.drawImage(im, HERO_OX + 3, HERO_OY + 1, 20, 18, Math.round(x), Math.round(y), 20, 18); }

// --------------------------------------------------------------------- bysten (48×48), ritad för sig
// Huvud och axlar i samma språk som Carls skiss: hår i lockar, ögon med glans, huva/hjälm/hatt per klass.
function drawBust(F, h) {
  const cls = h.cls, look = LOOK[cls] || LOOK.guardian, g = h.gear || {}, arm = g.a && ITEM[g.a], fam = arm ? arm.f : look.fam, heavy = fam === 'heavy';
  const sk = r6(skinOf(h), { mid: 1, cool: 350, shift: 16, dark: 0.62 }), hr = ramp(hairOf(h), 6, { mid: 2 }), iris = EYES[(h.hair + h.skin) % EYES.length];
  const pv = pathLook(h), cl = r6(pv ? pv.cloth : look.cloth), M = arm ? r6(pathMetal(h, TIER[arm.f][arm.t])) : heavy ? (pv ? r6(pathMetal(h, 0x8c96a6)) : STEEL) : cl, CW2 = r6(0xd8ceb6, { mid: 1, cool: 280 });
  const hood = cls === 'rogue' ? cl : cls === 'cleric' ? CW2 : null, veck = strimma(0.22, 9, 5, true);
  const lock = (pts, o) => { F.part({ shadow: false }); F.kedja(pts, hr, o); const a = pts[0], b = pts[1]; F.addLine(a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, 0.35); };
  // bakom: nackhår eller huvans baksida
  F.part();
  if (hood) { F.ell(27, 23, 18, 18, hood, { f: veck }); F.cap(33, 34, 34, 46, 9, 9, hood, { f: veck }); if (cls === 'rogue') F.cap(40, 9, 46, 15, 4, 1, hood); }
  else if (cls === 'shadow') { F.kedja([[30, 16, 9], [35, 28, 6]], hr); F.kedja([[32, 11, 6], [41, 9, 5], [45, 19, 3.6], [44, 31, 1.5]], hr, { f: strimma(0.5, 3, 5, true) }); }
  else if (cls === 'mage' || cls === 'ranger' || cls === 'bard' || cls === 'berserker') F.kedja([[30, 16, 9], [36, 28, 8], [36, 42, 6], [38, 48, 4]], hr, { f: strimma(0.5, 3, 5, true) });
  else if (cls !== 'guardian') F.kedja([[30, 16, 9], [35, 28, 6]], hr);
  // hals och axlar
  F.part(); F.cap(25, 36, 27, 46, 5.5, 6, sk, { dl: -0.35 });
  F.part(); F.ell(27, 50, 21, 9, fam === 'bare' ? sk : heavy ? M : fam === 'robe' ? M : cls === 'rogue' || cls === 'ranger' || cls === 'mage' ? cl : M, { f: heavy || fam === 'bare' ? null : veck });
  if (heavy) { F.part(); F.ell(9, 47, 8, 6, M); F.ell(44, 48, 8, 6, M, { dl: -0.2 }); F.part(); F.ell(26, 44, 9, 3.5, M, { dl: 0.1 }); F.pxs(GOLD[0], 20, 44, 26, 45, 32, 44); }
  else if (fam === 'bare') { F.part(); F.ell(9, 46, 9, 6, r5(0x6e5038), { f: strimma(0.6, 4, 2, true) }); F.cap(40, 42, 14, 48, 1.4, 1.4, DARKL); }
  else { for (let x = 12; x <= 42; x++) { const y = Math.round(42.5 + Math.abs(x - 25) * 0.42); if (F.has(x, y)) { F.t(x, y, GOLD, x < 22 ? 0 : x < 32 ? 1 : 3); F.t(x, y + 1, GOLD, x < 30 ? 2 : 4); } } F.part({ shadow: false }); F.ell(24, 43, 2.6, 2.6, GOLD); F.px(23, 42, VIT); }
  // huvudet
  F.part({ line: !hood });
  F.ell(23, 23, 13, 13.5, sk, { flat: 0.32, dl: 0.1 }); F.ell(20.5, 30, 9.5, 8.5, sk, { flat: 0.4, dl: 0.06 });
  for (let k = 0; k < 9; k++) { F.add(29 - k * 0.6, 36 - k * 0.2 + (k > 5 ? k - 5 : 0), -0.3); F.add(33, 27 + k, -0.3); F.add(32, 29 + k * 0.8, -0.25); }   // käklinje och kindskugga
  F.part({ shadow: false }); F.ell(34.5, 26.5, 2.4, 3.6, sk, { dl: -0.1 }); F.pxs(sk[4], 34, 26, 34, 27, 35, 28);                                      // örat
  // ögonen
  F.pxs(K, 20, 25, 21, 24, 22, 24, 23, 24, 24, 24, 25, 25, 26, 26, 12, 25, 13, 24, 14, 24, 15, 25, 11, 26);
  F.pxs(VIT, 20, 26, 24, 25, 25, 26, 24, 26, 24, 27, 15, 26, 15, 27, 14, 25);
  F.pxs(iris, 21, 25, 22, 25, 23, 25, 21, 26, 23, 26, 21, 27, 22, 27, 23, 27, 12, 26, 13, 25, 13, 26, 12, 27, 13, 27, 14, 26, 14, 27);
  F.pxs(A.mul(iris, 0.45), 22, 26, 23, 27, 13, 27, 21, 28, 22, 28, 23, 28, 13, 28); F.pxs(VIT, 21, 25, 12, 26); F.pxs(A.mix(iris, 0xffffff, 0.45), 22, 27);
  F.pxs(sk[3], 20, 28, 24, 28, 25, 27, 12, 28, 14, 28, 19, 24, 16, 24);
  const bc = A.mul(hr[3], 0.8); F.pxs(bc, 19, 21, 20, 20, 21, 20, 22, 20, 23, 20, 24, 21, 25, 21, 26, 22, 11, 22, 12, 21, 13, 21, 14, 21, 15, 22);              // ögonbryn
  // näsa och mun
  F.pxs(sk[3], 17, 25, 17, 26, 16, 27, 16, 28, 15, 29, 15, 30, 16, 32, 17, 32); F.pxs(sk[4], 15, 31, 16, 31, 18, 31); F.pxs(sk[0], 17, 29, 17, 30);
  F.pxs(0x8a4a44, 15, 35, 16, 35, 17, 35, 18, 35, 19, 35, 20, 34); F.pxs(0x6a2e30, 16, 35, 17, 35); F.pxs(sk[3], 16, 37, 17, 37, 18, 37, 14, 34); F.pxs(sk[0], 16, 36, 17, 36);
  if (cls === 'berserker') F.pxs(WINE[1], 11, 30, 12, 30, 13, 30, 19, 30, 20, 30, 21, 30, 22, 30, 23, 30, 24, 30, 12, 31, 20, 31, 22, 31);
  // håret
  const lugg = () => {
    F.part({ shadow: false }); F.clip = (x, y) => y <= 18; F.ell(25, 16, 14.5, 9.5, hr, { f: strimma(0.4, 7, 4) }); F.clip = null;
    lock([[27, 9, 5], [15, 13, 4], [9, 21, 1.2]]); lock([[29, 9, 4.5], [20, 15, 3.4], [17, 22, 1]], { dl: -0.12 }); lock([[31, 10, 4.5], [26, 16, 3], [25, 21, 1]], { dl: 0.1 });
    lock([[35, 14, 4.5], [37, 24, 3.4], [34, 35, 1.2]], { dl: -0.12 });
  };
  if (cls === 'guardian') {
    const R = heavy && arm ? M : STEEL;
    F.part(); F.clip = (x, y) => y <= 21 || x >= 29; F.ell(24.5, 21, 15.5, 15.5, R); F.clip = null;
    for (let x = 9; x <= 28; x++) { F.add(x, 21, -0.6); F.add(x, 20, -0.2); F.add(x, 19, 0.3); } F.addLine(29, 22, 29, 34, 0.35); F.addLine(30, 22, 30, 34, -0.3); F.addLine(22, 6, 36, 10, -0.3);
    F.rect(15, 20, 3, 9, R, { l: 0.45 }); F.pxs(GOLD[0], 32, 19, 12, 19, 22, 19); F.pxs(GOLD[2], 33, 19, 23, 19);
    F.part({ shadow: false }); F.kedja([[21, 7, 3.5], [30, 1, 5.5], [41, 6, 4.5], [46, 17, 2]], WINE, { f: strimma(0.45, 2, 4) });
  } else if (cls === 'mage') {
    lugg(); const R = arm ? M : cl;
    F.part(); F.ell(24, 12.5, 24, 4.6, R, { rot: -0.08 });
    F.part({ shadow: false }); F.kedja([[24, 8, 12], [28, -1, 8.5], [34, -10, 5]], R, { f: strimma(0.22, 4, 5) });
    for (let x = 12; x <= 37; x++) { if (F.has(x, 7)) { F.t(x, 7, GOLD, x < 20 ? 0 : x < 30 ? 1 : 3); F.t(x, 8, GOLD, x < 28 ? 2 : 4); } }
    F.part({ shadow: false }); F.ell(19, 7, 2.6, 2.6, GOLD); F.px(18, 6, VIT);
    lock([[22, 16, 3], [13, 18.5, 2.4], [9, 23, 0.8]], { dl: 0.1 }); lock([[26, 16, 2.6], [20, 19, 2], [18, 23, 0.7]]); lock([[31, 16, 2.6], [29, 19, 1.8], [28, 22, 0.6]], { dl: -0.1 });
  } else if (hood) {
    lugg();
    F.part(); F.clip = (x, y) => { const u = (x - 19) / 12.6, v = (y - 26.5) / 14.5; return u * u + v * v > 1; };
    F.ell(26.5, 22.5, 17, 17, hood, { f: veck }); F.clip = null;
    for (let a = -2.45; a < 2.2; a += 0.04) { const x = Math.round(19 + Math.cos(a) * 13), y = Math.round(26.5 + Math.sin(a) * 15); if (F.has(x, y) && y < 40) { F.t(x, y, GOLD, a < -1.3 ? 0 : a < 0.3 ? 1 : 3); } }
    if (cls === 'rogue') { lock([[22, 12, 3.2], [12, 15, 2.8], [4, 19, 0.8]], { dl: 0.2 }); lock([[24, 13, 3], [15, 19, 2.2], [10, 25, 0.7]]); lock([[27, 13, 2.6], [24, 19, 1.8], [25, 23, 0.6]], { dl: -0.1 }); }
    else { F.part({ shadow: false }); F.ell(19, 11, 2.2, 2.2, r5(0xb84a40)); F.px(18, 10, VIT); }
  } else if (cls === 'ranger') {
    lugg();
    F.part(); F.clip = (x, y) => y <= 16; F.ell(25, 15, 16, 10.5, cl); F.clip = null; F.cap(33, 9, 46, 13, 5, 1.2, cl); F.cap(11, 15, 3, 17, 2.6, 1, cl, { dl: -0.2 });
    for (let x = 9; x <= 40; x++) { F.add(x, 16, -0.5); F.add(x, 15, -0.2); }
    F.part({ shadow: false }); F.kedja([[29, 9, 2.6], [40, -1, 1.2]], WINE); F.addLine(30, 8, 40, -1, 0.4);
    lock([[21, 17, 2.8], [13, 19.5, 2.2], [9, 24, 0.8]], { dl: 0.1 }); lock([[25, 17, 2.4], [20, 20, 1.8], [19, 23, 0.6]]); lock([[30, 17, 2.4], [28, 20, 1.7], [27, 22, 0.6]], { dl: -0.1 });
  } else if (cls === 'berserker') {
    F.part({ shadow: false }); F.cap(31, 29, 27, 38, 2.6, 4.2, hr, { dl: -0.12 }); F.ell(19.5, 38.5, 8, 5, hr); F.kedja([[18, 40, 5.5], [19, 44, 4], [20, 48, 1.5]], hr);
    F.part({ shadow: false, line: false }); F.cap(12, 33.5, 22, 33, 1.7, 1.5, hr, { dl: 0.2 }); F.pxs(0x6a2e30, 15, 36, 16, 36, 17, 36, 18, 36);
    F.addLine(14, 38, 16, 45, -0.35); F.addLine(20, 39, 21, 46, -0.35); F.addLine(24, 38, 24, 43, -0.3); F.addLine(12, 37, 14, 41, 0.3); F.addLine(17, 39, 18, 45, 0.3);
    const R = r6(0x5c6270);
    F.part(); F.clip = (x, y) => y <= 18; F.ell(24.5, 19, 15, 14, R); F.clip = null;
    for (let x = 9; x <= 40; x++) { F.add(x, 18, -0.55); F.add(x, 17, 0.25); } F.pxs(GOLD[1], 14, 17, 22, 17, 30, 17, 37, 17);
    F.part({ shadow: false }); F.kedja([[12, 13, 3.6], [4, 8, 3], [3, -1, 0.8]], BONE); F.kedja([[38, 13, 3.6], [45, 8, 3], [46, -1, 0.8]], BONE, { dl: -0.2 });
  } else if (cls === 'alchemist') {
    lugg(); lock([[33, 8, 3.4], [39, 3, 2.2], [43, 2, 0.8]], { dl: 0.1 });
    F.part({ shadow: false }); for (let x = 9; x <= 39; x++) for (let y = 12; y <= 13; y++) if (F.has(x, y)) F.px(x, y, x < 30 ? DARKL[2] : DARKL[3]);
    const gl = r5(0x5cc8b4, { mid: 1 });
    F.part({ shadow: false }); F.ell(26, 12.5, 5.6, 5.6, BRASS, { flat: 0.3 }); F.ell(13.5, 13, 4.2, 5.2, BRASS, { flat: 0.3, dl: -0.12 });
    F.part({ shadow: false, line: false }); F.ell(26, 12.5, 3.6, 3.6, gl, { flat: 0.6 }); F.ell(13.5, 13, 2.4, 3.4, gl, { flat: 0.6, dl: -0.1 }); F.pxs(VIT, 24, 10, 25, 10, 24, 11, 12, 11, 12, 12);
    F.pxs(A.mul(sk[4], 0.75), 27, 31, 28, 31, 28, 32, 29, 33);                                                     // sot på kinden
  } else if (cls === 'harpooner') {
    lugg();
    F.part(); F.clip = (x, y) => y <= 15; F.ell(25, 14, 16.5, 12, cl); F.clip = null;
    F.part(); F.ell(29, 15.5, 22.5, 4.4, cl, { rot: 0.16 }); for (let x = 8; x <= 44; x++) { const y = Math.round(15.5 + (x - 29) * 0.16) + 4; if (F.has(x, y)) F.add(x, y, -0.4); }
    F.addLine(20, 3, 34, 6, 0.3); F.addLine(25, 2, 26, 12, -0.25);
    F.cap(33, 20, 30, 38, 0.9, 0.9, DARKL);                                                                         // hakbandet
    F.part(); F.ell(23, 42.5, 9, 3.4, SCARF, { f: strimma(0.4, 3, 3) }); F.part({ shadow: false }); F.ell(19, 45, 2.6, 2.4, SCARF, { dl: -0.15 });
  } else if (cls === 'shadow') {
    F.part({ shadow: false, line: false }); F.clip = (x, y) => y >= 30; F.ell(20.5, 30, 9.7, 8.7, cl); F.ell(24, 27, 10.5, 9, cl); F.clip = null;                  // masken
    for (let x = 9; x <= 34; x++) if (F.has(x, 30)) F.add(x, 30, 0.35); F.addLine(13, 34, 20, 37, -0.3); F.addLine(22, 33, 30, 35, -0.3); F.pxs(cl[0], 15, 31, 15, 32);
    lugg();
    F.part({ shadow: false }); for (let x = 8; x <= 39; x++) for (let y = 14; y <= 17; y++) if (F.has(x, y)) F.t(x, y, SCARF, (y > 15 ? 1 : 0) + (x < 18 ? 0 : x < 30 ? 1 : 3));
    F.part({ shadow: false }); F.rect(14, 13, 10, 5, STEEL, { l: 0.3 }); F.pxs(DARKL[3], 16, 15, 21, 15);
    F.part(); F.ell(26, 42.5, 15, 4.6, SCARF, { f: strimma(0.4, 3, 3) }); F.part(); F.kedja([[36, 42, 4], [42, 44, 3.4], [47, 49, 2]], SCARF, { dl: -0.2 });
  } else if (cls === 'tinker') {
    lugg();
    F.part(); F.ell(25, 12.5, 22, 4.2, TOPHAT, { rot: -0.06 });
    F.part({ shadow: false }); F.poly([[12, -8], [38, -10], [37, 11], [13, 12.5]], TOPHAT, { l: 0.3, bev: 0.3, f: (x) => (x > 31 ? -0.3 : x < 18 ? 0.15 : 0) });
    for (let x = 13; x <= 37; x++) for (let y = 6; y <= 9; y++) if (F.has(x, y)) F.t(x, y, BRASS, (y > 7 ? 2 : 0) + (x < 20 ? 0 : x < 31 ? 1 : 2));
    const gl = r5(0xf09040, { mid: 1 });
    F.part({ shadow: false }); F.ell(19, 6, 5.4, 5.4, BRASS, { flat: 0.3 }); F.ell(31.5, 5.5, 4.8, 5.2, BRASS, { flat: 0.3, dl: -0.12 });
    F.part({ shadow: false, line: false }); F.ell(19, 6, 3.4, 3.4, gl, { flat: 0.6 }); F.ell(31.5, 5.5, 2.8, 3.2, gl, { flat: 0.6, dl: -0.1 }); F.pxs(VIT, 17, 4, 18, 4, 17, 5, 30, 4);
  } else if (cls === 'bard') {
    lugg();
    F.part(); F.ell(27, 11, 17.5, 7.5, cl, { rot: -0.22 }); F.px(17, 14, GOLD[0]); F.px(18, 14, GOLD[1]);
    F.part({ shadow: false }); F.kedja([[33, 9, 2.4], [41, 1, 3.4], [47, -2, 1]], r5(0xc8b89c, { mid: 1 })); F.addLine(34, 8, 46, -2, -0.45);
  }
}
const BS = 48;
// stor byst (48×48) för stridspanelen. size ≥ 96 ritar den i hel dubbel skala, annars 1:1
export function bust(c, h, x, y, size = BS) {
  const g = h.gear || {}, key = `B:${h.cls}:${h.skin}:${h.hair}:${g.a || ''}:${heroKey(h)}`;
  let im = cache.get(key);
  if (!im) { const F = Form(BS, BS); drawBust(F, h); im = F.bake().canvas(); cache.set(key, im); }
  const k = Math.max(1, Math.floor(size / BS)), sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
  c.drawImage(im, Math.round(x), Math.round(y), BS * k, BS * k); c.imageSmoothingEnabled = sm;
}

// liten kartfigur (9×13) i samma färger som stridsfiguren, två gångsteg
export function mini(cls, step) {
  const key = 'm:' + cls + ':' + step; let c = cache.get(key);
  if (!c) {
    const F = Form(9, 13), cl = r5((LOOK[cls] || LOOK.guardian).cloth), sk = r5(A.mix(C.hud[0][1], C.hud[0][0], 0.45), { mid: 1, cool: 350 }), s = step % 2;
    const hat = cls === 'guardian' ? STEEL : cls === 'berserker' ? r5(0x5c6270) : cls === 'cleric' ? CREAM : cls === 'tinker' ? TOPHAT : cls === 'alchemist' ? r5(0xc8a060) : cl, body = cls === 'guardian' ? STEEL : cls === 'berserker' ? LEATHER : cls === 'cleric' ? CREAM : cl;
    F.part(); F.rect(2 + s, 10, 2, 2, DARKL, { l: 0, bev: 0 }); F.rect(5 - s, 10, 2, 2, DARKL, { l: -0.3, bev: 0 });
    F.part(); F.rect(2, 7, 5, 3, body, { l: 0.3 }); if (cls === 'guardian') F.px(3, 8, r5(LOOK.guardian.cloth)[1]); else F.px(4, 7, GOLD[1]);
    F.part(); F.ell(4, 4, 2.6, 2.4, sk, { flat: 0.4, dl: 0.1 }); F.pxs(K, 3, 5, 5, 5);
    F.part({ shadow: false }); F.clip = (x, y) => y <= 3 || (x >= 6 && y <= 5 && cls !== 'berserker'); F.ell(4.3, 3.6, 2.9, 2.7, hat); F.clip = null;
    if (cls === 'mage') { F.rect(1, 3, 7, 1, cl, { l: 0, bev: 0 }); F.rect(3, 0, 3, 2, cl, { l: 0.3 }); F.px(5, 0, cl[3]); }
    else if (cls === 'guardian') F.pxs(WINE[1], 4, 0, 5, 0, 6, 1);
    else if (cls === 'berserker') F.pxs(BONE[1], 1, 1, 7, 1, 1, 2, 7, 2);
    else if (cls === 'bard' || cls === 'ranger') F.pxs(cls === 'bard' ? BONE[0] : WINE[1], 6, 0, 7, 0);
    else if (cls === 'tinker') { F.rect(1, 3, 7, 1, TOPHAT, { l: 0, bev: 0 }); F.rect(2, 0, 5, 3, TOPHAT, { l: 0.2 }); F.pxs(BRASS[1], 2, 2, 3, 2, 4, 2, 5, 2, 6, 2); }
    else if (cls === 'harpooner') F.rect(0, 3, 9, 1, cl, { l: 0.2, bev: 0 });
    else if (cls === 'shadow') { F.pxs(SCARF[1], 2, 3, 3, 3, 4, 3, 5, 3, 6, 3, 7, 7, 8, 8); F.pxs(cl[2], 3, 6, 4, 6, 5, 6); }
    else if (cls === 'alchemist') F.pxs(0x7ce0c8, 3, 2, 5, 2);
    c = F.bake().canvas(); cache.set(key, c);
  }
  return c;
}

// kartfiguren (13×17) som går på kartans stigar: fyra gångsteg, tittar åt vänster (flip = åt höger)
export function walker(cls, frame = 0, flip = false) {
  const f = frame % 4, key = 'w:' + cls + ':' + f + ':' + (flip ? 1 : 0); let c = cache.get(key);
  if (c) return c;
  if (flip) { const s = walker(cls, f, false); c = Object.assign(document.createElement('canvas'), { width: s.width, height: s.height }); const g = c.getContext('2d'); g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); cache.set(key, c); return c; }
  const F = Form(13, 17), L = LOOK[cls] || LOOK.guardian, cl = r5(L.cloth), sk = r5(A.mix(C.hud[0][1], C.hud[0][0], 0.45), { mid: 1, cool: 350 });
  const body = cls === 'guardian' ? STEEL : cls === 'berserker' ? LEATHER : cls === 'cleric' ? CREAM : cl, hat = cls === 'guardian' ? STEEL : cls === 'berserker' ? r5(0x5c6270) : cls === 'cleric' ? CREAM : cl;
  const dy = f % 2, sw = [0, -1, 0, 1][f];
  // benen: ett kliv fram, möts, ett kliv bak
  F.part(); F.rect(4 + sw, 12 + dy, 2, 3 - dy + (sw < 0 ? 0 : 0), DARKL, { l: 0.1, bev: 0 }); F.rect(7 - sw, 12 + dy, 2, 3 - dy, DARKL, { l: -0.3, bev: 0 });
  if (sw) { F.t(4 + sw + (sw < 0 ? -1 : 0), 15, DARKL, 2); F.t(7 - sw + (sw < 0 ? 1 : 2), 14, DARKL, 3); } else { F.t(4, 15, DARKL, 2); F.t(8, 15, DARKL, 3); F.t(5, 15, DARKL, 2); F.t(7, 15, DARKL, 3); }
  // kroppen och armarna
  F.part(); F.rect(3, 8 + dy, 7, 4, body, { l: 0.3, bev: 0.25 }); F.px(6, 11 + dy, GOLD[1]); F.px(5, 11 + dy, GOLD[2]);
  if (L.fam === 'robe') { F.rect(3, 11 + dy, 7, 2, body, { l: 0.1, bev: 0.2 }); F.px(6, 9 + dy, GOLD[1]); }
  if (cls === 'guardian') F.px(6, 9 + dy, r5(LOOK.guardian.cloth)[1]);
  F.part({ shadow: false }); F.rect(2 - (sw > 0 ? 1 : 0), 9 + dy, 2, 3, cls === 'berserker' ? sk : body, { l: 0.45, bev: 0.2 }); F.t(2 - (sw > 0 ? 1 : 0), 11 + dy, sk, 1);
  // huvudet
  F.part(); F.ell(6, 5 + dy, 3.2, 3, sk, { flat: 0.4, dl: 0.1 }); F.pxs(K, 4, 6 + dy, 6, 6 + dy);
  F.part({ shadow: false }); F.clip = (x, y) => y <= 4 + dy || (x >= 8 && y <= 6 + dy && cls !== 'berserker'); F.ell(6.4, 4.6 + dy, 3.6, 3.3, hat); F.clip = null;
  if (cls === 'mage') { F.rect(2, 4 + dy, 9, 1, cl, { l: 0, bev: 0 }); F.rect(4, 1 + dy, 4, 3, cl, { l: 0.3 }); F.rect(6, dy, 2, 1, cl, { l: 0.1, bev: 0 }); F.px(5, 3 + dy, GOLD[1]); }
  else if (cls === 'guardian') F.pxs(WINE[1], 6, dy, 7, dy, 8, 1 + dy, 7, 1 + dy);
  else if (cls === 'berserker') F.pxs(BONE[1], 2, 1 + dy, 10, 1 + dy, 2, 2 + dy, 10, 2 + dy, 3, 3 + dy, 9, 3 + dy);
  else if (cls === 'bard') F.pxs(BONE[0], 8, dy, 9, dy, 9, 1 + dy);
  else if (cls === 'ranger') F.pxs(WINE[1], 8, 1 + dy, 9, dy);
  else if (cls === 'rogue') F.pxs(cl[3], 9, 6 + dy, 9, 7 + dy);
  // det hjälten bär
  F.part({ shadow: false });
  if (cls === 'guardian') { F.rect(0, 9 + dy, 3, 4, STEEL, { l: 0.4, bev: 0.3 }); F.px(1, 10 + dy, WINE[1]); F.pxs(BLADE[1], 11, 4 + dy, 11, 5 + dy, 11, 6 + dy, 11, 7 + dy, 11, 8 + dy); F.px(11, 9 + dy, GOLD[1]); }
  else if (cls === 'mage') { for (let y = 4; y <= 14; y++) F.px(1, y + dy, WOOD[y % 3 ? 2 : 1]); F.px(1, 3 + dy, 0xc8a0f0); F.px(0, 3 + dy, 0x8a5cc8); F.px(1, 2 + dy, 0xe8d0ff); }
  else if (cls === 'cleric') { for (let y = 5; y <= 14; y++) F.px(1, y + dy, WOOD[2]); F.px(1, 4 + dy, GOLD[0]); F.px(0, 4 + dy, GOLD[1]); F.px(2, 4 + dy, GOLD[2]); F.px(1, 3 + dy, GOLD[1]); }
  else if (cls === 'ranger') { for (let y = 5; y <= 12; y++) F.px(11 - (y > 6 && y < 11 ? 0 : 1), y + dy, WOOD[1]); F.px(10, 8 + dy, BONE[1]); }
  else if (cls === 'berserker') { F.pxs(WOOD[2], 10, 9 + dy, 11, 8 + dy, 11, 7 + dy); F.rect(10, 4 + dy, 3, 3, STEEL, { l: 0.4, bev: 0.3 }); }
  else if (cls === 'bard') { F.pxs(WOOD[1], 10, 9 + dy, 11, 10 + dy, 10, 10 + dy, 11, 9 + dy); F.pxs(GOLD[1], 11, 8 + dy, 12, 7 + dy); }
  else if (cls === 'rogue') F.pxs(BLADE[1], 1, 12 + dy, 0, 13 + dy);
  c = F.bake().canvas(); cache.set(key, c);
  return c;
}

// --------------------------------------------------------------------- den som ligger (salens britsar och sjukstuga, a112)
// En egen liggande figur, 36×20: huvudet till vänster på kudden, ansiktet uppåt i profil med slutna ögon, hals och
// axlar i klassens tyg eller rustning. Resten ligger under täcket, som salen ritar. hurt = förband om pannan.
// Huvudets mitt ligger på (10, 10). Egen bild, inga av posen 0–16 ändras.
export const LIE_W = 36, LIE_H = 20;
export function lying(h, hurt = false) {
  if (!LOOK[h.cls]) h = { ...h, cls: 'guardian' };
  const g = h.gear || {}, key = `lig:${h.cls}:${h.skin}:${h.hair}:${g.a || ''}:${hurt ? 1 : 0}:${heroKey(h)}`;
  let c = cache.get(key);
  if (c) return c;
  const F = Form(LIE_W, LIE_H), cls = h.cls, look = LOOK[cls], arm = g.a && ITEM[g.a], fam = arm ? arm.f : look.fam;
  const sk = r5(skinOf(h), { mid: 1, cool: 350, shift: 16, dark: 0.46 }), hr = ramp(hairOf(h), 6, { mid: 2 }), pv = pathLook(h), cl = r5(pv ? pv.cloth : look.cloth);
  const M = arm ? (fam === 'heavy' ? r6 : r5)(pathMetal(h, TIER[arm.f][arm.t])) : fam === 'heavy' ? (pv ? r6(pathMetal(h, 0x8c96a6)) : STEEL) : cl, bald = cls === 'berserker';
  // kudden
  F.part(); F.cap(5, 15, 15, 15, 3, 3, CREAM, { f: (x) => (x % 6 === 0 ? 0.3 : 0) });
  // axeln och bröstet (täcket börjar vid x = 25)
  F.part(); F.ell(23, 11.5, 6.5, 4.8, M, { flat: 0.2 }); F.rect(18, 9, 2, 6, fam === 'bare' ? sk : cl, { l: 0.2, bev: 0.2 });
  F.part({ shadow: false }); F.pxs(GOLD[1], 20, 8, 20, 9, 20, 10, 21, 7); F.pxs(GOLD[2], 20, 11, 20, 12);
  // halsen
  F.part(); F.rect(15, 9, 4, 4, sk, { l: 0.1, bev: 0.2 });
  // håret: hjässan till vänster och nacken mot kudden
  F.part(); if (bald) F.ell(9.5, 10, 6.2, 5.4, sk, { flat: 0.3 }); else F.ell(9, 10.2, 6.6, 5.8, hr, { f: strimma(0.5, 3, 3, true) });
  // ansiktet: uppåt, hakan åt höger
  F.part({ shadow: false }); F.clip = (x, y) => bald || (x >= 6 && y <= 12 && x + (12 - y) >= 9); F.ell(10.5, 9.6, 5.4, 4.8, sk, { flat: 0.3, dl: 0.1 }); F.clip = null;
  F.part({ shadow: false }); F.pxs(sk[1], 11, 4, 12, 4); F.px(12, 3, sk[1]);                       // näsan
  F.pxs(K, 9, 7, 10, 7); F.px(8, 6, hr[4] ?? K);                                                   // slutet öga och ögonbryn
  F.px(14, 7, sk[3]); F.px(14, 8, sk[4] ?? sk[3]);                                                  // munnen
  if (cls === 'berserker') { F.pxs(hr[2], 14, 9, 15, 9, 15, 8, 16, 9, 14, 10, 15, 10); }             // skägget
  if (cls === 'shadow') F.pxs(SCARF[1], 16, 8, 17, 8, 16, 9, 17, 9, 17, 10);                         // halsduken
  if (hurt) { F.part({ shadow: false }); F.rect(6, 4, 2, 12, CREAM, { l: 0.6, bev: 0 }); F.pxs(CREAM[3], 8, 5, 8, 14); F.pxs(WINE[1], 6, 7, 7, 7); F.px(7, 8, WINE[2]); }
  c = F.bake().canvas(); cache.set(key, c);
  return c;
}
