// Målade ikoner (16×16) i Pixel Heroes-stilen: skulpterade med Form (form.js), 5–6 toner per material, ljus uppifrån
// vänster och mörk kontur som följer formen. art.js icon() tar ikonen härifrån när den finns, annars den gamla platta.
// Lägg till en ikon: IKON.namn = (F) => { … } och rita inom 1…14 så att konturen får plats.
import { Form, ramp } from './form.js';

const r6 = (c, o) => ramp(c, 6, { mid: 2, ...o }), r5 = (c, o) => ramp(c, 5, { mid: 1, ...o });
const GOLD = r6(0xe0b040), STEEL = r6(0x8c96a6), BLADE = r5(0xc8d0dc), IRON = r5(0x4a5068), LEATHER = r6(0x8a5c3a), WOOD = r5(0x9a6a3c);
const RED = r6(0xc8463e), WINE = r6(0x9a3040), GREEN = r6(0x5c9a44), BLUE = r6(0x4a6cc0), TEAL = r6(0x4f9d9a), PURP = r6(0x7a4ca8);
const PARCH = r5(0xecd8a8), CREAM = r5(0xf0e4cc), STONE = r6(0x8a92a8), SKIN = r5(0xf0c098, { cool: 350 }), SKIN2 = r5(0xc88a5c, { cool: 350 }), GLOW = r5(0xffd860), EMBER = r6(0xf0843c);
const INK = 0x2a1c26, VIT = 0xfff8ec;
const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [cx + Math.cos(a) * q + 0.5, cy + Math.sin(a) * q + 0.5]; });

export const IKON = {
  coin(F) { F.part(); F.ell(7.5, 7.5, 6, 6, GOLD, { flat: 0.3 }); F.part({ shadow: false }); F.ell(7.5, 7.5, 3.8, 3.8, GOLD, { flat: 0.8, dl: -0.18 }); F.pxs(GOLD[0], 7, 5, 7, 6, 7, 7, 7, 8, 7, 9, 6, 6); F.pxs(GOLD[4], 8, 6, 8, 7, 8, 8, 8, 9, 8, 10, 7, 10, 9, 9); },
  rep(F) {
    F.part({ shadow: false });
    for (const [x, y, r] of [[2.6, 5.5, 1.9], [2, 8.3, 1.5], [2.9, 11, 1], [5, 13, 0.4]]) { F.ell(x, y, 1.9, 1.2, GREEN, { rot: r }); F.ell(15 - x, y, 1.9, 1.2, GREEN, { rot: -r, dl: -0.25 }); }
    F.part(); F.poly(star(7, 7, 6.2, 2.7), GOLD, { l: 0.3, bev: 0.35 }); F.pxs(GOLD[0], 7, 4, 7, 5, 6, 7);
  },
  gear(F) {
    F.part(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; F.ell(7.5 + Math.cos(a) * 5.4, 7.5 + Math.sin(a) * 5.4, 1.6, 1.6, STEEL, { flat: 0.6, dl: a > 0.3 && a < 3 ? -0.25 : 0.1 }); }
    F.ell(7.5, 7.5, 4.9, 4.9, STEEL, { flat: 0.35 });
    F.part({ shadow: false }); F.ell(7.5, 7.5, 2, 2, IRON, { flat: 1, dl: -0.5 }); F.px(9, 9, STEEL[1]); F.px(8, 9, STEEL[2]); F.px(9, 8, STEEL[2]);
  },
  guild(F) {
    F.part(); F.rect(10, 2, 3, 5, STONE, { l: 0.1 });
    F.part(); F.rect(3, 8, 10, 6, STONE, { l: 0.3, bev: 0.3 });
    F.part(); F.poly([[8, 1], [15, 8.6], [1, 8.6]], RED, { l: 0.25, bev: 0.35 });
    F.part({ shadow: false }); F.rect(6, 10, 4, 4, WOOD, { l: 0, bev: 0.3 }); F.px(8, 12, GOLD[0]); F.px(11, 10, GLOW[0]); F.px(11, 11, GLOW[1]); F.px(4, 10, GLOW[0]); F.px(4, 11, GLOW[1]);
  },
  heroes(F) {
    F.part(); F.kedja([[7.5, 2.4, 1.3], [11.5, 2.2, 1.6], [13.5, 5, 0.9]], RED);
    F.part(); F.ell(7.5, 7.5, 5, 5, STEEL); F.rect(3, 8, 10, 6, STEEL, { rund: 'x' });
    F.part({ shadow: false }); F.rect(4, 8, 8, 1, IRON, { l: -0.6, bev: 0 }); F.rect(7, 9, 1, 4, IRON, { l: -0.6, bev: 0 }); F.pxs(GOLD[1], 3, 7, 12, 7, 7, 4); F.px(5, 8, 0x8ec2ee);
  },
  map(F) {
    F.part(); F.poly([[1.5, 3.5], [5.5, 2], [10.5, 3.5], [14.5, 2], [14.5, 12.5], [10.5, 14], [5.5, 12.5], [1.5, 14]], PARCH, { l: 0.4, bev: 0.25, f: (x) => (x >= 6 && x <= 10 ? -0.28 : 0) });
    F.pxs(RED[2], 3, 11, 4, 10, 6, 9, 7, 9, 9, 10, 10, 9); F.pxs(RED[1], 11, 5, 13, 5, 12, 6, 11, 7, 13, 7); F.pxs(GREEN[2], 3, 5, 4, 5, 3, 6, 4, 6); F.pxs(BLUE[2], 7, 5, 8, 5, 8, 6);
  },
  bag(F) {
    F.part(); F.ell(7.5, 9.6, 5.6, 4.6, LEATHER); F.part(); F.cap(5.5, 2.4, 9.5, 2.4, 1.3, 1.3, LEATHER, { dl: 0.1 }); F.rect(6, 3, 4, 3, LEATHER, { l: 0.2, bev: 0 });
    F.part({ shadow: false }); F.rect(5, 5, 6, 1, GOLD, { l: 0.6, bev: 0 }); F.ell(7.5, 10, 2, 2, GOLD, { flat: 0.4 }); F.px(7, 9, GOLD[0]);
  },
  friends(F) {
    F.part(); F.rect(8, 9, 6, 5, WINE, { rund: 'x' }); F.ell(11, 6, 2.5, 2.6, SKIN2); F.part({ shadow: false }); F.ell(11.3, 4.4, 2.6, 1.6, IRON); F.px(10, 6, INK); F.px(12, 6, INK);
    F.part(); F.rect(1, 10, 7, 4, TEAL, { rund: 'x' }); F.ell(4.5, 6.6, 2.7, 2.8, SKIN); F.part({ shadow: false }); F.ell(4.2, 4.8, 2.9, 1.7, GOLD); F.px(3, 7, INK); F.px(5, 7, INK);
  },
  sword(F) {
    F.part(); F.cap(5, 11, 12.6, 3.4, 1.3, 0.5, BLADE); F.addLine(6, 11, 12, 5, -0.3);
    F.part(); F.cap(3.2, 8.6, 7.4, 12.8, 0.9, 0.9, GOLD);
    F.part(); F.cap(2.2, 13.8, 4.4, 11.6, 0.9, 0.9, LEATHER); F.px(1, 14, GOLD[1]); F.px(2, 14, GOLD[3]);
  },
  armor(F) {
    F.part(); F.poly([[3, 2], [6, 3], [10, 3], [13, 2], [14.5, 6], [12, 7.5], [12, 12.5], [8, 14.6], [4, 12.5], [4, 7.5], [1.5, 6]], STEEL, { l: 0.3, bev: 0.35, f: (x) => (x > 8 ? -0.22 : 0.05) });
    F.pxs(GOLD[1], 6, 3, 7, 4, 8, 4, 9, 3); F.pxs(WINE[1], 7, 7, 8, 7, 7, 8, 8, 8, 7, 9); F.pxs(WINE[3], 8, 9, 8, 10, 7, 10);
  },
  charm(F) {
    F.part({ shadow: false }); F.kedja([[3, 1.5, 0.5], [5, 5, 0.5], [7.5, 7, 0.5]], GOLD); F.kedja([[12, 1.5, 0.5], [10, 5, 0.5], [7.5, 7, 0.5]], GOLD, { dl: -0.2 });
    F.part(); F.ell(7.5, 10.3, 4, 4, GOLD, { flat: 0.5 }); F.part({ shadow: false }); F.ell(7.5, 10.3, 2.5, 2.5, TEAL); F.px(6, 9, VIT); F.px(7, 9, TEAL[0]);
  },
  chest(F) {
    F.part(); F.rect(2, 7, 12, 7, WOOD, { l: 0.2, bev: 0.3 });
    F.part(); F.rect(2, 3, 12, 5, WOOD, { rund: 'y', dl: 0.05 });
    F.part({ shadow: false }); F.rect(4, 3, 2, 11, STEEL, { l: 0.35, bev: 0.2 }); F.rect(10, 3, 2, 11, STEEL, { l: 0.2, bev: 0.2 });
    F.part(); F.rect(6, 6, 4, 4, GOLD, { l: 0.45, bev: 0.35 }); F.px(7, 8, INK); F.px(8, 8, INK);
  },
  potion(F) {
    F.part(); F.rect(6, 3, 3, 4, r5(0xc8dcea), { rund: 'x' }); F.part(); F.rect(5, 1, 5, 2, WOOD, { l: 0.3 });
    F.part(); F.ell(7.5, 10, 4.4, 4.2, RED); F.pxs(VIT, 5, 8, 6, 7); F.px(5, 9, RED[0]); for (let x = 5; x <= 10; x++) F.add(x, 8, 0.25);
  },
  lock(F) {
    F.part(); F.kedja([[5, 7.5, 1], [5, 4.5, 1], [7.5, 2.3, 1], [10, 4.5, 1], [10, 7.5, 1]], STEEL);
    F.part(); F.rect(3, 7, 10, 7, GOLD, { l: 0.3, bev: 0.35 }); F.pxs(INK, 7, 9, 8, 9, 7, 10, 8, 10, 7, 11); F.px(8, 11, GOLD[4]);
  },
  book(F) {
    F.part(); F.rect(1, 4, 14, 10, LEATHER, { l: 0.1, bev: 0.3 });
    F.part(); F.rect(2, 3, 6, 10, PARCH, { l: 0.45, bev: 0.2 }); F.rect(8, 3, 6, 10, PARCH, { l: 0.2, bev: 0.2 });
    for (let y = 5; y < 11; y += 2) { F.px(4, y, PARCH[3]); F.px(5, y, PARCH[3]); F.px(6, y, PARCH[3]); F.px(10, y, PARCH[4]); F.px(11, y, PARCH[4]); F.px(12, y, PARCH[4]); }
    for (let y = 3; y < 13; y++) F.add(8, y, -0.5);
    F.part({ shadow: false }); F.rect(10, 11, 2, 4, RED, { l: 0.3, bev: 0.2 });
  },
  hammer(F) {
    F.part(); F.cap(3, 13, 9, 7, 1, 1, WOOD);
    F.part(); F.poly([[7, 3], [10, 0.6], [15, 5.6], [12, 8.4]], STEEL, { l: 0.3, bev: 0.4 }); F.px(9, 3, STEEL[0]);
  },
  scroll(F) {
    F.part(); F.rect(3, 3, 10, 10, PARCH, { l: 0.35, bev: 0.15 }); for (let y = 6; y < 12; y += 2) F.pxs(PARCH[4], 5, y, 6, y, 9, y, 10, y);
    F.part(); F.cap(2.5, 2.6, 12.5, 2.6, 1.5, 1.5, PARCH, { dl: 0.15 }); F.cap(2.5, 13.2, 12.5, 13.2, 1.5, 1.5, PARCH, { dl: -0.15 });
    F.part({ shadow: false }); F.ell(7.5, 8, 2, 2, TEAL); F.px(7, 7, TEAL[0]);
  },
  note(F) {
    F.part(); F.rect(3, 3, 10, 12, PARCH, { l: 0.35, bev: 0.25 }); for (let y = 6; y < 13; y += 2) F.pxs(PARCH[4], 5, y, 6, y, 7, y, 8, y, 9, y, 10, y);
    F.part(); F.ell(7.5, 2.6, 1.7, 1.7, RED); F.px(7, 2, RED[0]);
  },
  tasks(F) {
    F.part(); F.rect(2, 2, 12, 13, WOOD, { l: 0.15, bev: 0.3 });
    F.part({ shadow: false }); F.rect(3, 4, 10, 10, PARCH, { l: 0.4, bev: 0.15 });
    for (let i = 0; i < 3; i++) { const y = 5 + i * 3; F.pxs(i < 2 ? GREEN[2] : PARCH[3], 4, y, 5, y, 4, y + 1, 5, y + 1); if (i < 2) F.px(4, y, GREEN[0]); F.pxs(PARCH[4], 7, y + 1, 8, y + 1, 9, y + 1, 10, y + 1, 11, y + 1); }
    F.part(); F.rect(5, 1, 6, 3, GOLD, { l: 0.4, bev: 0.3 });
  },
  curio(F) {
    F.part(); F.rect(1, 12, 14, 3, WOOD, { l: 0.3, bev: 0.3 });
    F.part(); F.ell(4.5, 8.5, 2.6, 3.2, TEAL); F.rect(3, 4, 3, 2, TEAL, { l: 0.4 }); F.px(4, 7, VIT);
    F.part(); F.poly([[10.5, 3], [14, 7], [10.5, 12], [7, 7]], PURP, { l: 0.3, bev: 0.45 }); F.px(10, 5, PURP[0]); F.px(9, 6, VIT);
  },
  banner(F) {
    F.part(); F.cap(2, 1.6, 13, 1.6, 0.9, 0.9, WOOD); F.px(1, 1, GOLD[1]); F.px(14, 1, GOLD[2]);
    F.part(); F.poly([[3, 2.5], [13, 2.5], [13, 14.6], [8, 11.5], [3, 14.6]], RED, { l: 0.3, bev: 0.3, f: (x) => (x < 6 ? 0.2 : x > 10 ? -0.25 : 0) });
    F.pxs(GOLD[1], 7, 5, 8, 5, 7, 6, 8, 6, 7, 7, 8, 7, 6, 6, 9, 6); F.px(7, 5, GOLD[0]);
  },
  medal(F) {
    F.part(); F.poly([[4, 1], [7.5, 1], [8.5, 7], [5.5, 7]], RED, { l: 0.3, bev: 0.2 }); F.poly([[8.5, 1], [12, 1], [10.5, 7], [7.5, 7]], BLUE, { l: 0.15, bev: 0.2 });
    F.part(); F.ell(7.5, 10.2, 4.3, 4.3, GOLD, { flat: 0.3 }); F.part({ shadow: false }); F.poly(star(7, 10, 2.6, 1.1), GOLD, { l: 0.75, bev: 0 });
  },
  lantern(F) {
    F.part(); F.rect(6, 1, 4, 2, IRON, { l: 0.3 });
    F.part(); F.rect(4, 5, 8, 7, GLOW, { rund: 'x', dl: 0.15 }); F.pxs(VIT, 7, 7, 7, 8, 8, 8, 7, 9); F.pxs(EMBER[1], 7, 10, 8, 10, 8, 9);
    F.part(); F.rect(3, 3, 10, 2, WINE, { l: 0.3, bev: 0.3 }); F.rect(3, 12, 10, 2, WINE, { l: 0.1, bev: 0.3 }); F.px(7, 14, GOLD[2]); F.px(8, 14, GOLD[3]);
  },
  gift(F) {
    F.part(); F.rect(2, 7, 12, 7, RED, { l: 0.25, bev: 0.3 });
    F.part(); F.rect(1, 4, 14, 4, RED, { l: 0.4, bev: 0.3 });
    F.part({ shadow: false }); F.rect(7, 4, 2, 10, GOLD, { l: 0.5, bev: 0 }); F.rect(1, 9, 0, 0, GOLD);
    F.part(); F.ell(5.2, 2.8, 2.2, 1.6, GOLD, { rot: 0.4 }); F.ell(9.8, 2.8, 2.2, 1.6, GOLD, { rot: -0.4, dl: -0.15 });
  },
  bell(F) {
    F.part(); F.ell(7.5, 13, 1.5, 1.4, GOLD, { dl: -0.3 });
    F.part(); F.ell(7.5, 6.5, 4.3, 4.6, GOLD); F.poly([[3.4, 6.5], [11.6, 6.5], [14, 12], [1, 12]], GOLD, { l: 0.2, bev: 0.3, f: (x) => (x < 6 ? 0.25 : x > 9 ? -0.3 : 0) });
    F.part(); F.rect(6, 1, 3, 2, GOLD, { l: 0.2 });
  },
  star(F) { F.part(); F.poly(star(7, 7.4, 7, 3), GOLD, { l: 0.3, bev: 0.4 }); F.pxs(GOLD[0], 7, 4, 7, 5, 6, 7, 5, 7); },
  heart(F) {
    F.part(); F.poly([[2, 7], [13, 7], [7.5, 14.4]], RED, { l: 0, bev: 0, f: (x, y) => (x < 7 ? 0.2 : -0.2) - (y - 7) * 0.05 });
    F.ell(4.7, 5.6, 3.1, 3.1, RED); F.ell(10.3, 5.6, 3.1, 3.1, RED, { dl: -0.15 }); F.pxs(VIT, 4, 4); F.px(3, 5, RED[0]);
  },
  clock(F) {
    F.part(); F.ell(7.5, 7.5, 6.2, 6.2, GOLD, { flat: 0.4 });
    F.part({ shadow: false }); F.ell(7.5, 7.5, 4.5, 4.5, CREAM, { flat: 0.85, dl: 0.25 }); F.pxs(INK, 7, 4, 7, 5, 7, 6, 7, 7, 8, 7, 9, 7, 10, 8); F.px(7, 7, WINE[2]);
  },
  // Mästarens timglas (köpet hastar, rapporten p102)
  hourglass(F) {
    F.part(); F.rect(3, 1, 10, 2, GOLD, { l: 0.3, bev: 0.3 }); F.rect(3, 13, 10, 2, GOLD, { l: 0.05, bev: 0.3 });
    F.part(); F.poly([[4, 3], [12, 3], [8, 8.6]], CREAM, { l: 0.3 }); F.poly([[8, 7.4], [12, 13], [4, 13]], CREAM, { l: 0.1 });
    F.part({ shadow: false }); F.pxs(GLOW[1], 7, 4, 8, 4, 9, 4, 8, 5, 8, 9, 7, 11, 8, 11, 9, 11, 6, 12, 7, 12, 8, 12, 9, 12, 10, 12); F.pxs(GLOW[0], 6, 4, 8, 10, 8, 7);
  },
  check(F) { F.part(); F.cap(3, 8, 6, 11.4, 1.4, 1.4, GREEN); F.cap(6, 11.4, 12.4, 3.6, 1.4, 1.2, GREEN); },
  plus(F) { F.part(); F.poly([[6, 2], [10, 2], [10, 6], [14, 6], [14, 10], [10, 10], [10, 14], [6, 14], [6, 10], [2, 10], [2, 6], [6, 6]], GREEN, { l: 0.3, bev: 0.4 }); },
  up(F) { F.part(); F.poly([[8, 1.4], [14, 7.6], [10, 7.6], [10, 14], [6, 14], [6, 7.6], [2, 7.6]], GREEN, { l: 0.3, bev: 0.4 }); },
  close(F) { F.part(); F.cap(3.5, 3.5, 11.5, 11.5, 1.4, 1.4, RED); F.cap(11.5, 3.5, 3.5, 11.5, 1.4, 1.4, RED); },
  crown(F) {
    F.part(); F.poly([[1.6, 4], [5, 8], [8, 2.4], [11, 8], [14.4, 4], [13.4, 12.6], [2.6, 12.6]], GOLD, { l: 0.3, bev: 0.35 });
    F.part({ shadow: false }); F.rect(3, 10, 10, 3, GOLD, { l: 0.1, bev: 0.3 }); F.px(8, 11, RED[1]); F.px(7, 11, RED[0]); F.px(5, 11, TEAL[1]); F.px(10, 11, TEAL[1]); F.pxs(GOLD[0], 1, 3, 8, 2, 14, 3);
  },
  key(F) {
    F.part(); F.cap(7, 7.5, 13.5, 7.5, 1, 1, GOLD); F.rect(11, 8, 1, 3, GOLD, { l: 0.2, bev: 0 }); F.rect(13, 8, 1, 2, GOLD, { l: 0, bev: 0 });
    F.part(); F.ell(4.5, 7.5, 3.4, 3.4, GOLD, { flat: 0.3 }); F.part({ shadow: false }); F.ell(4.5, 7.5, 1.2, 1.2, IRON, { flat: 1, dl: -0.6 });
  },
  bed(F) {
    F.part(); F.rect(1, 3, 2, 11, WOOD, { l: 0.3 }); F.rect(13, 7, 2, 7, WOOD, { l: 0.1 });
    F.part(); F.rect(2, 8, 12, 4, WINE, { rund: 'y', dl: 0.1 }); F.part(); F.rect(3, 5, 4, 4, CREAM, { rund: 'y', dl: 0.1 });
    F.part({ shadow: false }); F.rect(2, 12, 12, 1, WOOD, { l: 0, bev: 0 });
  },
  share(F) {
    F.part(); F.rect(2, 8, 12, 6, STEEL, { l: 0.25, bev: 0.3 }); F.part({ shadow: false }); F.rect(4, 8, 8, 2, IRON, { l: -0.5, bev: 0 });
    F.part(); F.poly([[8, 0.6], [12.6, 5.4], [9.4, 5.4], [9.4, 11], [6.6, 11], [6.6, 5.4], [3.4, 5.4]], GOLD, { l: 0.35, bev: 0.35 });
  },
  back(F) { F.part(); F.poly([[1.4, 8], [7.6, 2], [7.6, 6], [14, 6], [14, 10], [7.6, 10], [7.6, 14]], GOLD, { l: 0.3, bev: 0.4 }); },
  globe(F) { F.part(); F.ell(7.5, 7.5, 6.2, 6.2, BLUE); F.pxs(GREEN[1], 4, 4, 5, 4, 6, 4, 4, 5, 5, 5, 6, 5, 7, 5, 5, 6, 6, 6); F.pxs(GREEN[3], 9, 9, 10, 9, 11, 9, 9, 10, 10, 10, 10, 11, 5, 10, 4, 9); F.px(4, 3, VIT); },
  music(F) { F.part(); F.rect(6, 2, 7, 3, GOLD, { l: 0.4, bev: 0.2 }); F.rect(6, 4, 1, 8, GOLD, { l: 0.2, bev: 0 }); F.rect(12, 4, 1, 6, GOLD, { l: 0, bev: 0 }); F.part(); F.ell(4.6, 11.6, 2.4, 2, GOLD); F.ell(10.6, 10, 2.4, 2, GOLD, { dl: -0.1 }); },
  sound(F) { F.part(); F.poly([[2, 6], [5, 6], [9, 2], [9, 14], [5, 10], [2, 10]], STEEL, { l: 0.3, bev: 0.4 }); F.part({ shadow: false }); F.pxs(GOLD[1], 11, 6, 11, 7, 11, 8, 11, 9, 13, 4, 13, 5, 14, 6, 14, 7, 14, 8, 14, 9, 13, 10, 13, 11); },
  trophy(F) {
    F.part({ shadow: false }); F.kedja([[3.5, 3, 0.7], [1.6, 4.5, 0.7], [3.6, 7, 0.7]], GOLD); F.kedja([[11.5, 3, 0.7], [13.4, 4.5, 0.7], [11.4, 7, 0.7]], GOLD, { dl: -0.2 });
    F.part(); F.poly([[3.6, 2], [11.6, 2], [10.6, 8], [8.6, 10], [6.6, 10], [4.6, 8]], GOLD, { l: 0.3, bev: 0.35, f: (x) => (x < 6 ? 0.25 : x > 9 ? -0.25 : 0) }); F.rect(7, 10, 2, 2, GOLD, { l: 0, bev: 0 });
    F.part(); F.rect(4, 12, 8, 2, WOOD, { l: 0.3, bev: 0.3 });
  },
  horse(F) { IKON.scroll(F); },
  star2(F) { IKON.star(F); },
};

// ---------- föremål: en bild per sort (vapnets look, rustningens familj) och en färg per område (t = 0…4) ----------
// namnet är «it:<look eller familj>:<t>», t.ex. it:sword:0, it:robe:3, it:t:2. Okänd sort faller tillbaka på platsens ikon.
const TIER = [
  { m: 0xc8d0dc, a: 0x9a6a3c, g: 0x4f9d9a, c: 0xc8b89c },   // Ängsmarken: stål, trä, kricka, ylle
  { m: 0x9ab07c, a: 0x6a7a44, g: 0x8ad060, c: 0x5a8a6a },   // Dystermyren: mossig brons
  { m: 0x8ec8d8, a: 0xe8806a, g: 0xf0d8e8, c: 0x4a80b0 },   // Vrakkusten: havsstål och korall
  { m: 0x5a5068, a: 0xf0843c, g: 0xf0843c, c: 0x8a5a5a },   // Sotödemarken: obsidian och glöd
  { m: 0xf0e4b8, a: 0x8ec2ee, g: 0xb8d8ff, c: 0xb8a8e0 },   // Himlaruinerna: himmelsguld
  { m: 0x7a88a4, a: 0xd89a40, g: 0xffc040, c: 0x6a3e7a },   // Glödgruvorna: lyktstål, bärnsten och glödkristall
];
const FOREMAL = {
  sword(F, T) { const B = r5(T.m); F.part(); F.cap(5, 11, 12.6, 3.4, 1.3, 0.5, B); F.addLine(6, 11, 12, 5, -0.3); F.part(); F.cap(3.2, 8.6, 7.4, 12.8, 0.9, 0.9, GOLD); F.part(); F.cap(2.2, 13.8, 4.4, 11.6, 0.9, 0.9, LEATHER); F.px(1, 14, GOLD[1]); },
  cutlass(F, T) { const B = r5(T.m); F.part(); F.kedja([[5, 11, 1.2], [9, 8.5, 1.5], [12, 5, 1.3], [13, 2, 0.4]], B); F.addLine(6, 12, 12, 7, -0.3); F.part(); F.kedja([[3, 9, 0.8], [5, 12.4, 0.8], [7.6, 12.6, 0.8]], GOLD); F.part(); F.cap(2.2, 13.8, 4.2, 11.8, 0.9, 0.9, LEATHER); },
  greatsword(F, T) { const B = r5(T.m); F.part(); F.cap(5.5, 10.5, 13.2, 2.8, 1.9, 0.7, B); F.addLine(6, 11, 13, 4, -0.35); F.addLine(5, 10, 12, 3, 0.25); F.part(); F.cap(2.6, 7.8, 8.2, 13.4, 1, 1, GOLD); F.part(); F.cap(1.8, 14.2, 4.2, 11.8, 0.9, 0.9, r5(T.a)); F.px(5, 10, T.g); },
  axe(F, T) { F.part(); F.cap(3, 13.6, 11, 3.6, 0.9, 0.9, WOOD); F.part(); F.poly([[7, 2], [11, 0.6], [14.6, 5], [14, 9], [10.6, 7]], r5(T.m), { l: 0.3, bev: 0.4 }); F.px(13, 8, r5(T.m)[0]); },
  hammer(F, T) { F.part(); F.cap(3, 13.6, 9.4, 6.6, 1, 1, WOOD); F.part(); F.poly([[6.4, 3.6], [10.4, 0.6], [15, 5.6], [11, 9]], r5(T.m), { l: 0.3, bev: 0.4 }); F.px(10, 4, T.g); F.px(11, 5, T.g); },
  staff(F, T) { F.part(); F.cap(3, 14, 10.4, 5, 0.9, 0.8, WOOD); F.part(); F.kedja([[10, 5.6, 1], [12.6, 4.6, 1], [12.4, 2, 0.9], [10, 1.6, 0.8]], WOOD, { dl: 0.1 }); F.part({ shadow: false }); F.ell(10.8, 3.6, 1.3, 1.3, r5(T.g)); F.px(10, 3, VIT); },
  wand(F, T) { F.part(); F.cap(3.6, 13.4, 9.6, 6.4, 0.8, 0.6, WOOD); F.part(); F.poly(star(10.6, 4.4, 3.8, 1.6), r5(T.g), { l: 0.4, bev: 0.4 }); F.px(10, 4, VIT); },
  coral(F, T) { F.part(); F.cap(3, 14, 9.6, 6.4, 0.9, 0.8, WOOD); F.part(); F.kedja([[9.4, 6.6, 1], [11.6, 4, 0.9], [11, 1.4, 0.6]], r5(T.a)); F.kedja([[10.6, 5.4, 0.8], [13.6, 5, 0.6]], r5(T.a), { dl: -0.15 }); F.kedja([[9.6, 6, 0.8], [8, 3, 0.6]], r5(T.a), { dl: 0.15 }); },
  orb(F, T) { F.part(); F.cap(3, 14, 9, 7.4, 0.9, 0.9, r5(T.m)); F.part(); F.ell(10.6, 4.8, 3.6, 3.6, r6(T.g)); F.px(9, 3, VIT); F.px(10, 3, 0xffe0a0); F.pxs(0x8c2636, 11, 6, 12, 5); },
  star(F, T) { F.part(); F.cap(3, 14, 9, 7.4, 0.8, 0.8, GOLD); F.part(); F.poly(star(10.4, 4.6, 4.4, 1.9), r5(T.g), { l: 0.45, bev: 0.4 }); F.px(10, 4, VIT); F.px(4, 4, VIT); F.px(13, 11, T.g); },
  bow(F, T) { F.part({ shadow: false }); F.line(4, 2, 4, 13, CREAM, 0.2); F.part(); F.kedja([[4, 1.6, 0.6], [8.6, 3.6, 1], [10.4, 7.5, 1.2], [8.6, 11.4, 1], [4, 13.4, 0.6]], r5(T.a === 0x9a6a3c ? 0x9a6a3c : T.m)); F.part(); F.cap(2, 7.5, 13.6, 7.5, 0.5, 0.5, WOOD); F.px(14, 7, r5(T.m)[0]); F.px(13, 6, r5(T.m)[1]); F.px(13, 8, r5(T.m)[2]); F.px(2, 6, RED[1]); F.px(2, 8, RED[2]); },
  heavy(F, T) { const M = r6(T.m); F.part(); F.poly([[3, 2], [6, 3], [10, 3], [13, 2], [14.5, 6], [12, 7.5], [12, 12.5], [8, 14.6], [4, 12.5], [4, 7.5], [1.5, 6]], M, { l: 0.3, bev: 0.35, f: (x) => (x > 8 ? -0.22 : 0.05) }); F.pxs(GOLD[1], 6, 3, 7, 4, 8, 4, 9, 3); F.pxs(T.g, 7, 7, 8, 7, 7, 8); F.pxs(mörk(T.g), 8, 8, 7, 9, 8, 9); },
  light(F, T) { const Lr = r6(T.t === 0 ? 0x8a5c3a : T.m); F.part(); F.poly([[3, 2], [6, 3.4], [10, 3.4], [13, 2], [13.6, 6], [12, 7], [12.4, 13.6], [3.6, 13.6], [4, 7], [2.4, 6]], Lr, { l: 0.3, bev: 0.3, f: (x) => (x > 8 ? -0.2 : 0.05) }); for (let y = 5; y < 13; y++) F.add(8, y, -0.5); F.pxs(GOLD[1], 7, 6, 7, 9, 7, 12); F.pxs(Lr[0], 5, 5, 5, 8); },
  robe(F, T) { const C = r6(T.c); F.part(); F.poly([[5, 1.6], [11, 1.6], [14.6, 6], [12.4, 8], [13.6, 14.6], [2.4, 14.6], [3.6, 8], [1.4, 6]], C, { l: 0.3, bev: 0.3, f: (x) => (x > 9 ? -0.25 : x < 6 ? 0.15 : 0) }); for (let y = 2; y < 14; y++) { F.px(7, y, GOLD[y % 3 ? 2 : 1]); F.px(8, y, GOLD[3]); } F.pxs(GOLD[1], 3, 13, 5, 13, 10, 13, 12, 13); F.px(7, 5, T.g); },
  t(F, T) { F.part({ shadow: false }); F.kedja([[3, 1.5, 0.5], [5, 5, 0.5], [7.5, 7, 0.5]], GOLD); F.kedja([[12, 1.5, 0.5], [10, 5, 0.5], [7.5, 7, 0.5]], GOLD, { dl: -0.2 }); F.part(); F.ell(7.5, 10.3, 4, 4, GOLD, { flat: 0.5 }); F.part({ shadow: false }); F.ell(7.5, 10.3, 2.5, 2.5, r6(T.g)); F.px(6, 9, VIT); },
};
const mörk = (c) => (((c >> 16) & 255) * 0.6 << 16) | (((c >> 8) & 255) * 0.6 << 8) | ((c & 255) * 0.6 | 0);
const ALIAS = { longbow: 'bow', skybow: 'bow', harpoon: 'bow', blade: 'sword', w: 'sword', a: 'heavy' };
// namnet på ett föremåls ikon (för art.js icon())
export const itemName = (it) => 'it:' + (it.s === 't' ? 't' : it.look || it.f || it.s) + ':' + (it.t | 0);

// kistan (22×18) när en grupp kommit hem och efter en bosstrid: järnbeslaget trä, guldlås, öppen med guldet synligt
const kistor = [];
export function kista(open) {
  const i = open ? 1 : 0;
  if (!kistor[i]) {
    const F = Form(22, 18), DARK = r5(0x5a3a2a);
    if (open) {
      F.part(); F.rect(2, 1, 18, 7, DARK, { l: -0.15, bev: 0.2 });                       // lockets insida, uppfällt
      F.part({ shadow: false }); F.rect(4, 1, 2, 7, IRON, { l: 0.1, bev: 0 }); F.rect(16, 1, 2, 7, IRON, { l: 0, bev: 0 });
      F.part(); F.ell(10.5, 8, 7.5, 2.6, GOLD, { flat: 0.5, dl: 0.1 });                   // guldet
      F.part({ shadow: false }); F.ell(7, 6.6, 2, 1.4, GOLD, { dl: 0.2 }); F.ell(13.5, 6.4, 2.4, 1.5, GOLD, { dl: 0.1 });
      F.pxs(VIT, 6, 6, 12, 5, 15, 7, 9, 7); F.pxs(RED[1], 10, 6, 11, 6); F.px(10, 5, RED[0]); F.pxs(TEAL[1], 16, 6);
    } else {
      F.part(); F.rect(2, 2, 18, 8, WOOD, { rund: 'y', dl: -0.16 });                       // välvt lock
      F.part({ shadow: false }); for (const x of [8, 13]) for (let y = 3; y < 9; y++) F.add(x, y, -0.35);
    }
    F.part(); F.rect(2, 9, 18, 8, WOOD, { l: 0.15, bev: 0.3 });                           // lådan
    F.part({ shadow: false }); for (let x = 3; x < 19; x++) F.add(x, 13, -0.3);
    F.rect(4, open ? 9 : 2, 2, open ? 8 : 15, STEEL, { l: 0.35, bev: 0.2 }); F.rect(16, open ? 9 : 2, 2, open ? 8 : 15, STEEL, { l: 0.15, bev: 0.2 });
    F.pxs(STEEL[0], 4, 11, 16, 11); F.pxs(IRON[3], 5, 15, 17, 15);
    F.part(); F.rect(9, open ? 10 : 7, 4, 5, GOLD, { l: 0.45, bev: 0.35 }); F.px(10, open ? 12 : 9, INK); F.px(11, open ? 12 : 9, INK); F.px(10, open ? 13 : 10, INK);
    kistor[i] = F.bake().canvas();
  }
  return kistor[i];
}

const cache = new Map();
// → canvas 16×16, eller null om ikonen inte finns här
export function ikon(name) {
  let c = cache.get(name);
  if (c === undefined) { let f = IKON[name]; if (!f && name.startsWith('it:')) { const [, k, t] = name.split(':'), fn = FOREMAL[k] || FOREMAL[ALIAS[k]], T = { ...TIER[+t] || TIER[0], t: +t }; if (fn) f = (F) => fn(F, T); } if (f) { const F = Form(16, 16); f(F); c = F.bake().canvas(); } else c = null; cache.set(name, c); }
  return c;
}
