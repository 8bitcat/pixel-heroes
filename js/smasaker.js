// Småsakerna i Pixel Heroes-stilen, skulpterade med Form: kuriosan (14×14), husdjuren vid elden (17×13), fanornas
// ikoner (14×16), lapparna på tavlan, festlyktorna under takbjälken och färdighetsrullarna (24×24).
import { Form, ramp } from './form.js';
const PI = Math.PI, K = window.ARK, r6 = (c, o) => ramp(c, 6, { mid: 2, ...o }), r5 = (c, o) => ramp(c, 5, { mid: 1, ...o });
const GOLD = r6(0xe0b040), STEEL = r6(0x8c96a6), IRON = r5(0x4a5068), WOOD = r5(0xa8743c), DARKW = r5(0x6a4630), NUT = r6(0xb87c40), RED = r5(0xc8463e), GREEN = r5(0x6aa84a), GLASS = r5(0xbcdce8), PAPER = r5(0xf2e0b8), CREAM = r5(0xf4ece0), PURP = r5(0x9a6cc8), ICE = r6(0x9cc8e8), PEARL = r6(0x5c5270, { warm: 300 }), SHELL = r5(0xe8b8a0), EMBER = r6(0xe8702c), STONE = r5(0x8a8078), TEALC = r5(0x5cb0a8);
const INK = 0x2a1c26, VIT = 0xfff8ec;

// ---------- kuriosa på hyllan ----------
export const CURIO = {
  acorn(F) { F.part(); F.ell(6.5, 8.6, 3.9, 4.2, NUT); F.px(6, 13, NUT[4]); F.addLine(4, 7, 4, 10, 0.25); F.part(); F.ell(6.5, 4.8, 4.9, 2.3, DARKW, { f: (x, y) => ((x + y) % 2 ? 0.3 : -0.05) }); F.part({ shadow: false }); F.cap(7, 2.4, 8.4, 0.8, 0.6, 0.4, DARKW); F.part(); F.ell(10.6, 2.4, 1.9, 1, GREEN, { rot: -0.4 }); },
  bell(F) { F.part(); F.ell(6.5, 11.4, 1.4, 1.3, IRON); F.part(); F.ell(6.5, 5.4, 3.4, 3.6, GOLD); F.rect(3, 5, 7, 4, GOLD, { rund: 'x' }); F.part({ shadow: false }); F.cap(2.4, 9.6, 10.6, 9.6, 1, 1, GOLD); F.part({ shadow: false }); F.ell(6.5, 1.3, 1.3, 1.1, RED); F.pxs(VIT, 4, 4, 4, 5); F.pxs(GOLD[4], 5, 7, 6, 7, 7, 7, 8, 7); },
  whistle(F) { F.part(); F.cap(7, 6, 12, 4.4, 1.7, 1.3, WOOD); F.part(); F.ell(5, 8.4, 4, 3.8, WOOD); F.part({ shadow: false }); F.poly([[2, 3], [4, 5.6], [1.6, 6]], WOOD, { l: 0.4 }); F.poly([[8, 3], [7.4, 6], [5, 5.4]], WOOD, { l: 0.2 }); F.pxs(INK, 4, 8, 7, 8); F.pxs(0xffe070, 3, 8, 6, 8); F.px(5, 10, 0xe89038); F.rect(8, 5, 2, 1, IRON, { l: -0.4, bev: 0 }); F.pxs(RED[1], 11, 7, 11, 8, 12, 9); },
  glowcap(F) { F.part(); F.cap(6.5, 7, 6.5, 12, 1.5, 1.9, CREAM); F.part(); F.cap(10.6, 9.6, 10.6, 12.4, 0.8, 0.9, CREAM); F.part(); F.ell(10.6, 9, 2, 1.4, TEALC); F.part(); F.ell(6.5, 5, 5.4, 3.6, TEALC, { f: (x, y) => (y > 6 ? -0.3 : 0) }); F.pxs(0xe8fff8, 4, 3, 5, 3, 8, 4, 6, 6, 3, 5, 10, 6); F.pxs(0xa8f0e0, 1, 9, 2, 11, 12, 6); },
  bottle(F) { F.part(); F.cap(3.4, 8.6, 9, 6.6, 3, 2.8, TEALC); F.part(); F.cap(9.6, 6.2, 11.4, 5.4, 1.3, 1.2, TEALC); F.part({ shadow: false }); F.cap(12.4, 5, 12.8, 4.8, 1, 0.9, WOOD); F.part({ shadow: false }); F.cap(3.8, 8.8, 7.4, 7.4, 1.3, 1.3, PAPER); F.pxs(RED[1], 5, 8, 6, 8); F.addLine(2, 7, 8, 4, 0.5); F.pxs(VIT, 3, 6, 4, 6); },
  pearl(F) { F.part(); F.ell(6.5, 10.4, 6, 2.6, SHELL, { f: (x) => (x % 2 ? -0.2 : 0.1) }); F.part({ line: false }); F.ell(6.5, 9.4, 4.8, 1.6, r5(0xf4d0d0), { flat: 0.7 }); F.part(); F.ell(6.5, 6, 3.7, 3.7, PEARL); F.pxs(0xf0d8ff, 5, 4, 5, 5); F.px(4, 5, 0xc0a0e0); F.px(9, 8, 0x8c80c0); },
  egg(F) { F.part(); F.cap(2.6, 12, 10.4, 12, 1.2, 1.2, DARKW, { f: (x) => (x % 2 ? 0.25 : -0.15) }); F.part(); F.ell(6.5, 7, 3.9, 5.2, EMBER); F.pxs(0xffe888, 6, 5, 7, 6, 6, 7, 5, 8, 6, 9, 8, 7, 9, 8); F.pxs(EMBER[4], 4, 4, 9, 4, 4, 10, 8, 11); F.pxs(VIT, 5, 3, 4, 5); F.part(); F.cap(3, 12.6, 10, 12.6, 0.7, 0.7, WOOD); },
  jar(F) { F.part(); F.ell(6.5, 8.4, 4.6, 4.4, GLASS); F.part({ line: false, shadow: false }); F.ell(6.5, 9.4, 3.2, 2.8, EMBER); F.ell(6.5, 9.8, 1.8, 1.6, r5(0xffd860)); F.pxs(0xffffff, 3, 6, 3, 7, 4, 5); F.part(); F.rect(4, 2, 5, 3, WOOD, { l: 0.35 }); F.part({ shadow: false }); F.rect(3, 4, 7, 1, GOLD, { l: 0.5, bev: 0 }); F.px(6, 9, 0xfffff0); },
  globe(F) { F.part(); F.rect(2, 11, 9, 2, DARKW, { l: 0.45, bev: 0.3 }); F.part(); F.ell(6.5, 5.8, 5.2, 5.2, ICE, { flat: 0.2 }); F.part({ line: false, shadow: false }); F.ell(6.5, 9, 4, 1.6, CREAM, { flat: 0.6 }); F.poly([[6.5, 3], [9, 8], [4, 8]], r5(0x4a8a6a), { l: 0.3, bev: 0.3 }); F.pxs(VIT, 3, 4, 9, 4, 5, 5, 10, 6, 8, 2, 6, 3); F.px(3, 3, 0xffffff); F.px(6, 8, DARKW[1]); },
  horn(F) { F.part(); F.kedja([[1.6, 1.6, 0.5], [2, 6, 1.2], [5, 9.4, 1.8], [9, 8.4, 2.5]], ICE); F.part(); F.ell(10.8, 7.4, 1.7, 3.3, ICE, { rot: 0.25, flat: 0.5 }); F.part({ shadow: false, line: false }); F.ell(11.2, 7.3, 0.8, 2.2, IRON, { rot: 0.25, flat: 1, dl: -0.5 }); F.part({ shadow: false }); F.cap(3, 9.6, 4.6, 7, 0.4, 0.4, GOLD); F.cap(7.4, 11, 7, 6.6, 0.4, 0.4, GOLD); F.pxs(RED[1], 5, 12, 6, 12, 5, 13); },
};

// ---------- husdjuren (f = 1 när de blinkar eller rör svansen) ----------
const CAT = r6(0xd08a48), HOG = r6(0x7a5640), FACE = r5(0xe0b888), HUSKY = r6(0x7c8cac), WHITE = r6(0xe8eef4, { cool: 230 }), OWLC = r6(0xe4e0ec, { cool: 250 });
export const PET = {
  cat(F, f) { F.part(); F.kedja([[12, 10, 1.2], [15, 9 - f, 1], [15, 5 - f, 0.8], [13.6, 3.6 - f, 0.6]], CAT); F.part(); F.ell(9, 9, 4.6, 3.2, CAT, { f: (x) => (x % 3 === 0 ? -0.34 : 0.04) }); F.part({ shadow: false }); F.cap(5, 11.4, 6, 11.4, 0.8, 0.8, CREAM); F.part(); F.poly([[1.6, 0.6], [4.4, 3], [1.4, 4.6]], CAT, { l: 0.4 }); F.poly([[8, 0.6], [8.2, 4.6], [5.4, 3]], CAT, { l: 0.15 }); F.ell(4.8, 5.4, 3.4, 2.8, CAT); F.part({ shadow: false, line: false }); F.ell(4.4, 7, 1.7, 1, CREAM, { flat: 0.6 }); F.pxs(CAT[3], 4, 3, 6, 3); F.pxs(f ? CAT[4] : INK, 3, 5, 6, 5); if (!f) F.pxs(0x8cd060, 3, 4, 6, 4); F.px(4, 6, 0xe07888); },
  hedgehog(F, f) { F.part(); F.ell(9, 7.4, 6.2, 4.4, HOG, { f: (x, y) => ((x * 2 + y) % 3 === 0 ? 0.42 : (x * 2 + y) % 3 === 1 ? -0.3 : 0) }); F.pxs(HOG[1], 6, 2, 9, 1, 12, 2, 15, 4); F.part(); F.ell(4, 8.8, 3, 2.4, FACE); F.cap(3, 9.2, 1, 9.6, 1.2, 0.6, FACE); F.px(0, 9, INK); F.px(3, 8, f ? FACE[3] : INK); F.part({ shadow: false }); F.ell(6, 6.2, 1.2, 1.2, FACE, { dl: -0.2 }); F.pxs(FACE[2], 5, 12, 6, 12, 11, 12, 12, 12); },
  pup(F, f) { F.part(); F.kedja([[13, 8, 1.4], [15.4, 5 - f, 1.4], [13.6, 3 - f, 1]], WHITE); F.part(); F.ell(9.4, 8.6, 4.8, 3, HUSKY); F.part({ line: false, shadow: false }); F.ell(9, 10.4, 3.6, 1.3, WHITE, { flat: 0.4 }); F.part(); F.rect(5, 10, 2, 3, WHITE, { l: 0.4, bev: 0.2 }); F.rect(11, 10, 2, 3, WHITE, { l: 0.2, bev: 0.2 }); F.part(); F.poly([[1.4, 0.4], [4, 3], [1, 4.4]], HUSKY, { l: 0.3 }); F.poly([[8, 0.4], [8.2, 4.4], [5, 3]], HUSKY, { l: 0.1 }); F.ell(4.6, 5.2, 3.5, 2.9, HUSKY); F.part({ line: false, shadow: false }); F.ell(4, 6.8, 2.6, 1.7, WHITE, { flat: 0.5 }); F.pxs(WHITE[1], 3, 4, 6, 4); F.pxs(f ? HUSKY[4] : 0x3c78d0, 3, 5, 6, 5); F.px(4, 6, INK); if (f) F.px(4, 8, 0xe07888); F.pxs(RED[1], 6, 8, 7, 7); },
  fox(F, f) { F.part(); F.kedja([[11.4, 10, 1.4], [15, 7.4 - f, 2.1], [14.4, 3.4 - f, 1.5], [12.6, 1.4 - f * 0.5, 0.5]], WHITE); F.pxs(ICE[1], 13, 2 - f, 14, 3 - f, 13, 1); F.part(); F.ell(8.6, 9, 4.2, 2.9, WHITE); F.part(); F.rect(5, 10, 2, 3, ICE, { l: 0.3, bev: 0.2 }); F.rect(10, 10, 2, 3, ICE, { l: 0.1, bev: 0.2 }); F.part(); F.poly([[1.6, 0], [4.4, 3.4], [1, 4.6]], WHITE, { l: 0.4 }); F.poly([[8.4, 0], [8.4, 4.6], [5.2, 3.4]], WHITE, { l: 0.1 }); F.ell(4.8, 5.4, 3.3, 2.5, WHITE); F.cap(3.4, 6.6, 1.4, 7.6, 1.3, 0.6, WHITE); F.px(1, 7, INK); F.pxs(ICE[2], 2, 2, 7, 2, 7, 3); F.pxs(f ? ICE[3] : INK, 3, 5, 6, 5); },
  owl(F, f) { F.part(); F.cap(3, 12, 13, 12, 0.7, 0.7, DARKW); F.part(); F.ell(8, 7.4, 4.8, 5, OWLC); F.poly([[3.4, 0.4], [7, 3], [3.8, 5]], OWLC, { l: 0.4 }); F.poly([[13, 0.4], [12.6, 5], [9.4, 3]], OWLC, { l: 0.1 }); F.part({ shadow: false }); F.ell(4, 8.6, 1.3, 3, OWLC, { dl: -0.2, rot: 0.15 }); F.ell(12.2, 8.6, 1.3, 3, OWLC, { dl: -0.35, rot: -0.15 }); F.part({ shadow: false }); F.ell(6.1, 5, 1.9, 1.9, f ? OWLC : r5(0xf4c030), { flat: 0.7 }); F.ell(10.1, 5, 1.9, 1.9, f ? OWLC : r5(0xf4c030), { flat: 0.7 }); F.pxs(f ? OWLC[4] : INK, 6, 5, 10, 5, 6, 4, 10, 4); F.pxs(OWLC[3], 8, 3, 8, 4, 8, 5); if (f) F.pxs(OWLC[4], 5, 5, 7, 5, 9, 5, 11, 5); F.pxs(0xe08a30, 8, 6, 8, 7); F.pxs(OWLC[3], 7, 9, 9, 9, 6, 10, 8, 10, 10, 10, 7, 11, 9, 11); F.pxs(0xe08a30, 6, 12, 10, 12); },
};
export const petBake = (fn, P, f) => { const F = Form(17, 13); fn(F, f); F.bake({ into: P }); };

// ---------- fanornas ikoner: duken i fanans färg, guldstång och emblemet (mitten i 6.5, 6.5) ----------
const L5 = (F, C, ...p) => F.pxs(C, ...p);
export const FANA = {
  teal: [0x3d6a74, (F) => { F.rect(5, 5, 4, 5, GOLD, { l: 0.6, bev: 0.3 }); F.rect(6, 3, 2, 2, GOLD, { l: 0.3 }); L5(F, VIT, 6, 6, 6, 7); }],
  crimson: [0x8c3038, (F) => { F.ell(5, 6, 1.6, 1.6, PURP); F.ell(8.2, 6, 1.6, 1.6, PURP); F.ell(6.6, 8.6, 1.6, 1.6, PURP); L5(F, GREEN[1], 6, 3, 7, 3, 8, 4); }],
  frost: [0x6c9cc8, (F) => { for (let i = -3; i <= 3; i++) F.pxs(VIT, 6, 6 + i, 6 + i, 6); L5(F, VIT, 4, 4, 8, 4, 4, 8, 8, 8); }],
  lantern: [0x54405a, (F) => { F.rect(4, 5, 5, 4, GOLD, { l: 0.7, bev: 0.2 }); F.rect(5, 3, 3, 1, RED, { l: 0.3, bev: 0 }); F.rect(5, 9, 3, 1, RED, { l: 0, bev: 0 }); L5(F, VIT, 6, 6, 6, 7); }],
  star: [0x284a88, (F) => { F.ell(6.4, 6.4, 3, 3, GOLD, { flat: 0.5 }); F.ell(7.8, 5.6, 2.4, 2.4, ramp(0x284a88, 5), { flat: 1, dl: -0.1 }); L5(F, 0xfff0a0, 9, 5, 9, 9, 3, 3); }],
  scroll: [0x7a52a8, (F) => { F.rect(4, 4, 5, 6, PAPER, { l: 0.5, bev: 0.2 }); F.rect(3, 3, 7, 1, GOLD, { l: 0.5, bev: 0 }); F.rect(3, 9, 7, 1, GOLD, { l: 0.1, bev: 0 }); L5(F, 0x5e3a8a, 5, 5, 6, 5, 7, 5, 5, 7, 6, 7); }],
  gold: [0xcda448, (F) => { F.poly([[3, 3], [10, 3], [10, 7], [6.5, 11], [3, 7]], RED, { l: 0.3, bev: 0.3 }); L5(F, 0xfff0a0, 6, 4, 6, 5, 6, 6, 6, 7, 6, 8, 5, 6, 7, 6); }],
  blossom: [0x4f8a5a, (F) => { for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * PI * 0.4; F.ell(6.5 + Math.cos(a) * 2.3, 6.5 + Math.sin(a) * 2.3, 1.4, 1.4, r5(0xf0a0c0), { flat: 0.4 }); } F.ell(6.5, 6.5, 0.9, 0.9, GOLD, { flat: 0.6 }); }],
  sun: [0x2e4a88, (F) => { F.ell(6.5, 6.5, 2.2, 2.2, r5(0xf8c840), { flat: 0.4 }); L5(F, 0xffd860, 6, 2, 6, 10, 2, 6, 10, 6, 3, 3, 9, 3, 3, 9, 9, 9); }],
  wheat: [0x9a4a2a, (F) => { F.ell(4, 5, 0.9, 2.2, GOLD, { rot: -0.4 }); F.ell(6.5, 4.4, 0.9, 2.4, GOLD); F.ell(9, 5, 0.9, 2.2, GOLD, { rot: 0.4 }); L5(F, GOLD[2], 5, 8, 8, 8, 6, 7, 6, 8, 6, 9, 6, 10); F.pxs(RED[1], 5, 9, 7, 9); }],
  smith: [0x5a2e2a, (F) => { F.poly([[3, 6], [10, 6], [10, 7.6], [8, 8], [5, 8]], GOLD, { l: 0.5, bev: 0.3 }); F.rect(5, 8, 3, 1, GOLD, { l: 0.1, bev: 0 }); F.rect(4, 9, 5, 1, GOLD, { l: 0.3, bev: 0 }); L5(F, 0xfff0a0, 6, 3, 5, 4, 7, 4, 8, 3); }],
  best0: [null, (F) => { F.ell(6.5, 6, 3.2, 2, GREEN, { rot: -0.7 }); F.pxs(GREEN[4], 5, 7, 6, 6, 7, 5, 4, 8, 4, 9); }],
  best1: [null, (F) => { F.ell(6.5, 7, 3, 2.4, GREEN); F.ell(4.6, 4.8, 1.2, 1.2, GREEN); F.ell(8.4, 4.8, 1.2, 1.2, GREEN); L5(F, INK, 5, 5, 8, 5); L5(F, RED[1], 6, 8, 7, 8); }],
  best2: [null, (F) => { F.kedja([[4, 9, 1.8], [5.6, 6.4, 1.1], [8, 3.6, 1]], PURP); F.kedja([[5.6, 9.6, 1.2], [9.6, 7.4, 0.6]], PURP, { dl: -0.2 }); L5(F, VIT, 4, 8, 7, 5); }],
  best3: [null, (F) => { F.ell(6.5, 7, 2.6, 2.8, EMBER); F.poly([[4, 6], [6.5, 1.6], [9, 6]], EMBER, { l: 0.4, bev: 0.2 }); L5(F, 0xfff0a0, 6, 6, 6, 7, 6, 8, 5, 8); }],
  best4: [null, (F) => { F.poly([[2, 6.5], [4.6, 4], [8.4, 4], [11, 6.5], [8.4, 9], [4.6, 9]], ICE, { l: 0.5, bev: 0.2 }); F.ell(6.5, 6.5, 1.5, 1.5, GOLD, { flat: 0.4 }); F.px(6, 6, INK); }],
  best5: [null, (F) => { F.poly([[4, 10], [4, 6], [6.5, 2], [9, 6], [9, 10]], r5(0xffc048), { l: 0.4, bev: 0.35 }); F.rect(3, 9, 7, 2, STONE, { l: 0.2, bev: 0.2 }); F.px(6, 4, VIT); }],
};
export function fanikon(P, id, col) {
  const [c0, em] = FANA[id] || FANA.gold, C = ramp(c0 ?? col ?? 0x54405a, 5), F = Form(14, 16);
  F.part(); F.poly([[2, 1], [12, 1], [12, 11], [7, 15], [2, 11]], C, { l: 0.3, bev: 0.3, f: (x) => [0.14, 0, -0.16, 0.04][x % 4] });
  F.part({ line: false, shadow: false }); em(F);
  F.part({ shadow: false }); F.rect(1, 1, 12, 1, GOLD, { l: 0.4, bev: 0.1 });
  F.bake({ into: P });
}

// ---------- lapparna på uppdragstavlan (14×14), guld = kedjor och festens uppdrag ----------
export function lapp(P, seed, gold) {
  const F = Form(14, 14), C = gold ? r5(0xf6d060) : PAPER, t = seed % 3 - 1, b = 11.4 + (seed % 2) * 0.6;
  F.part(); F.poly([[2 + (t > 0 ? 0.6 : 0), 2.6], [12, 2.6 + t * 0.4], [12 - (t < 0 ? 0.6 : 0), b], [9.6, b + 0.8], [2, b]], C, { l: 0.42, bev: 0.3 });
  F.pxs(C[3], 11, 11, 10, 11, 11, 10); const n = gold ? 0xa06820 : 0x8c7050;
  for (let y = 5; y < 10; y += 2) for (let x = 4; x < 8 + ((seed >> y) & 1) + (y === 5 ? 1 : 0); x++) F.px(x, y, n);
  F.part(); F.ell(6.6, 2.4, 1.4, 1.4, gold ? RED : [RED, TEALC, RED, GREEN, RED][seed % 5]); F.px(6, 2, VIT);
  F.bake({ into: P });
}

// ---------- festlyktorna i en girlang (w×14, f = vilka som lyser starkast) ----------
export function girlang(P, w, f) {
  const Y = (x) => 1 + Math.round(Math.sin((x % 32) / 32 * PI) * 3), C = [r5(0xd0483e), r5(0xf0b438), r5(0x4fa8a0), r5(0xa870c8)];
  for (let x = 0; x < w; x++) { P.px(x, Y(x), x % 3 ? 0x6a4c38 : 0xa07850); P.px(x, Y(x) + 1, 0x33222a); }
  for (let i = 0, x = 8; x < w - 6; x += 16, i++) {
    const F = Form(7, 9), T = C[i % 4], on = (i + f) % 2;
    F.part(); F.ell(3, 4.2, 2.6, 2.7, T, { dl: on ? 0.3 : 0, f: (xx) => (xx === 3 ? 0.2 : 0) }); F.part({ shadow: false }); F.rect(2, 1, 3, 1, GOLD, { l: 0.4, bev: 0 }); F.rect(2, 7, 3, 1, GOLD, { l: 0, bev: 0 });
    if (on) F.pxs(0xfff4b0, 3, 4, 2, 4, 3, 5); F.bake({ into: P, dx: x - 3, dy: Y(x) + 1 });
  }
}

// ---------- färdighetsrullen (24×24): pergament mellan två stavar, sigill och tecken i sällsynthetens färg ----------
// lv 1–4, c = [ljus, mitt, mörk]
export function rulle(P, lv, [c0, c1, c2], dim) {
  const T = r5(c1), S = [c0, c0, c1, c2, K.mix(c2, 0x1c1430, 0.45)];
  if (lv >= 3 && !dim) for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const d = Math.hypot(x - 11.5, y - 11.5); if (d < 12 && K.bayer(x, y) < (1 - d / 12) * (lv === 4 ? 0.9 : 0.6)) P.px(x, y, K.mix(0x1c2240, c1, 0.6)); }
  const F = Form(24, 24);
  F.part(); F.rect(5, 4, 14, 15, PAPER, { l: 0.45, bev: 0.2, f: (x, y) => (y < 7 ? -0.3 : y > 16 ? -0.2 : (K.hash(x, y, 5) - 0.5) * 0.16) });
  F.pxs(PAPER[3], 5, 10, 18, 13, 5, 14);
  const ink = lv === 1 ? 0x8c7050 : c2;
  F.part({ line: false, shadow: false });
  if (lv === 1) for (let i = 0; i < 4; i++) for (let x = 7; x < 16 - (i % 2) * 3; x++) F.px(x, 8 + i * 2, ink);
  else {
    for (let i = 0; i < 4; i++) for (let x = 7; x < 10 - (i % 2); x++) F.px(x, 8 + i * 2, ink);
    const n = lv + 2; if (lv >= 3) for (let i = 0; i < 2 * n; i++) { const a = -PI / 2 + i * PI / n; F.cap(14, 11, 14 + Math.cos(a) * (i % 2 ? 2.4 : 3.6), 11 + Math.sin(a) * (i % 2 ? 2.4 : 3.6), 0.6, 0.3, lv === 4 ? GOLD : T); }
    F.part({ shadow: false }); F.ell(14, 11, 2, 2, T); F.px(13, 10, c0); if (lv === 4) F.px(14, 11, 0xffffff);
  }
  for (const y of [3.6, 19.4]) { F.part(); F.cap(4, y, 19.4, y, 1.7, 1.7, PAPER, { dl: y > 9 ? 0.05 : 0.1 }); F.part({ shadow: false }); F.cap(1.8, y, 2.8, y, 1.2, 1.2, lv === 4 ? GOLD : S); F.cap(20.6, y, 21.6, y, 1.2, 1.2, lv === 4 ? GOLD : S); F.px(4, Math.round(y), PAPER[4]); F.px(19, Math.round(y), PAPER[4]); }
  F.part(); F.poly([[10, 17], [12, 17], [11, 23], [9, 22]], S, { l: 0.1 }); F.poly([[12, 17], [14, 17], [15, 22], [13, 23]], S, { l: 0 });
  F.part(); F.ell(12, 17, 2.7, 2.6, S); F.part({ line: false, shadow: false }); F.ell(12, 17, 1.2, 1.2, S, { dl: -0.3 }); F.px(11, 15, VIT);
  F.bake({ into: P });
  if (dim) { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const v = P.get(x, y); if (v < 0) continue; const g = Math.round((((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) * 0.5); P.px(x, y, K.mix((g << 16) | (g << 8) | g, 0x2a3358, 0.45)); } return; }
  if (lv === 4) for (const [dx, dy] of [[2, 1], [21, 8], [2, 14], [21, 14]]) { P.px(dx, dy, 0xfff0a0); P.px(dx - 1, dy, 0xf6d050); P.px(dx + 1, dy, 0xf6d050); P.px(dx, dy - 1, 0xf6d050); P.px(dx, dy + 1, 0xf6d050); }
  if (lv === 3) for (const [dx, dy] of [[2, 8], [21, 15]]) P.px(dx, dy, 0xe0b8f0);
}
