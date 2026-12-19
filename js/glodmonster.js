// Glödgruvornas monster (rapporten s211), skulpterade med form.js i samma stil som Sotödemarkens: gruvsten i blågrått
// och violett, glödande bärnstenskristaller, gamla lyktor och mässing. De tittar åt höger, mot hjältarna. Två bilder per
// monster (f = 0/1). Registreras i monster.js.
import { brus, strimma } from './form.js';
import { K, VIT, r5, r6, BONE, MUN, STEEL, WOOD, teeth, klor, hudvinge, glod } from './odjur.js';

// bärnstenskristallen som lyser inifrån (ljus → mörk) och gruvans sten
export const KRIS = [0xfff6c8, 0xffe08a, 0xffc048, 0xe8902c, 0xb05a28];
const ROCK = r6(0x4e4a5c, { cool: 262, lite: 0.5 }), MASS = r5(0xc89a48, { mid: 1, cool: 20, shift: 18 }), RUSTJ = r5(0x8a5a44);
// glödande öga (5×3) som tittar åt höger
const gloga = (F, x, y, c = [0xfff4b0, 0xffc040, 0xe0782c]) => { F.pxs(K, x, y, x + 1, y, x + 2, y + 1, x + 3, y + 1, x + 4, y + 1, x, y + 1, x + 1, y + 2, x + 2, y + 2, x + 3, y + 2, x + 4, y + 2); F.px(x + 1, y + 1, c[0]); F.px(x + 2, y + 1, c[1]); F.px(x + 3, y + 1, c[2]); };
const gnistor = (F, c, ...p) => F.pxs(c, ...p);
// en kristall: spetsig pelare från foten (x, y) mot (x+dx, y+dy), ljus vänstersida, mörk högersida och en glimt
export function kristall(F, x, y, dx, dy, w, R = KRIS, o = {}) {
  const n = Math.hypot(dx, dy) || 1, px = -dy / n * w, py = dx / n * w;
  F.poly([[x - px, y - py], [x + dx * 0.78 - px * 0.7, y + dy * 0.78 - py * 0.7], [x + dx, y + dy], [x + dx * 0.78 + px * 0.7, y + dy * 0.78 + py * 0.7], [x + px, y + py]], R, { l: o.l ?? 0.35, bev: 0.45, f: (xx, yy) => (((xx - x) * dy - (yy - y) * dx) / n > 0 ? -0.45 : 0.15) });
  F.px(x + dx * 0.55 - px * 0.3, y + dy * 0.55 - py * 0.3, R[0]);
}
// en gammal lykta (mässingsram, glödande glas, låga), hänger i (x, y). r = 1 liten, 2 stor
export function lykta(F, x, y, r = 1, s = 0) {
  const w = 3 + r * 2, h = 4 + r * 3;
  F.part(); F.rect(x - w / 2 - 1, y + 2, w + 2, 2, MASS, { l: 0.4 }); F.poly([[x - 1, y], [x + 1, y], [x + w / 2 + 1, y + 2], [x - w / 2 - 1, y + 2]], MASS, { l: 0.5 });
  F.part(); F.rect(x - w / 2, y + 4, w, h, KRIS, { l: 0.6, bev: 0.3 });
  F.part({ shadow: false }); F.rect(x - w / 2 - 1, y + 4 + h, w + 2, 2, MASS, { l: 0.1 });
  for (let k = 0; k < h; k++) { F.px(x - w / 2, y + 4 + k, MASS[3]); F.px(x + w / 2 - 1, y + 4 + k, MASS[3]); }
  const fy = y + 4 + Math.round(h * 0.4); F.px(x - 0.5, fy, VIT); F.px(x - 0.5, fy + 1, 0xffd060); if (r > 1) { F.px(x + 0.5, fy + 1 - s, 0xfff4b0); F.px(x - 0.5, fy + 2, 0xf8943c); }
  F.px(x - 0.5, y - 1, MASS[2]);
}

export const GLODM = {
  // ---------------------------------------------------------------- Gnistfladdermusen: läderfladdermus med glödande kristallflisor på ryggen och gnistor ur gapet
  sparkbat: { w: 58, h: 50, face: [38, 21], draw(F, f) {
    const fur = r6(0x4c3c4e, { cool: 270, warm: 30 }), hin = r5(0x82403a, { cool: 290 }), s = f ? 1 : 0, mem = (x, y) => brus(0.2, 5, 2, 3)(x, y);
    // bortre vingen
    F.part({ shadow: false });
    if (s) hudvinge(F, [28, 26], [18, 32], [8, 36], [[0, 46], [8, 48], [17, 44]], [26, 33], fur, hin, { f: mem, r: 1.8, l: -0.2, dl: -0.3 });
    else hudvinge(F, [28, 24], [22, 13], [16, 3], [[6, 2], [5, 12], [12, 20]], [26, 31], fur, hin, { f: mem, r: 1.8, l: -0.2, dl: -0.3 });
    // bakbenen hänger med klor
    for (const [x, d] of [[26, -0.3], [31, 0]]) { F.part(); F.kedja([[x, 33, 2], [x - 1, 38, 1.3], [x + 1, 42 - s, 1]], fur, { dl: d }); klor(F, x + 1, 42 - s, [[-2, 2], [0, 3], [2, 2]], BONE, 0.6, { dl: d }); }
    // kroppen: lurvig, med kristallflisor längs ryggen
    F.part(); F.ell(29, 28, 7.5, 7.8, fur, { f: strimma(0.3, 4, 2, true) }); F.ell(32, 30, 4.5, 5, r5(0x7a5a5a, { cool: 280 }), { dl: 0.05, f: strimma(0.25, 6, 2, true) });
    F.part({ shadow: false }); kristall(F, 24, 23, -4, -6, 1.6); kristall(F, 27, 21, -2, -8, 1.8); kristall(F, 30, 21, 1, -6, 1.4);
    glod(F, [[24, 28], [26, 31], [25, 34]]);
    // närmre vingen (bakom huvudet)
    F.part({ shadow: false });
    if (s) hudvinge(F, [32, 25], [22, 34], [12, 40], [[2, 49], [12, 50], [21, 46]], [30, 34], fur, hin, { f: mem, r: 2.2 });
    else hudvinge(F, [32, 23], [27, 10], [22, 0], [[11, -1], [9, 9], [15, 18]], [29, 31], fur, hin, { f: mem, r: 2.2 });
    // huvudet: stora öron, platt nos och ett gap fullt av huggtänder
    const hx = 38, hy = 21 + s;
    F.part(); F.poly([[hx - 6, hy - 3], [hx - 9, hy - 15], [hx - 2, hy - 6]], fur, { l: 0.25, bev: 0.4 }); F.pxs(hin[2], hx - 7, hy - 10, hx - 6, hy - 8, hx - 6, hy - 6);
    F.part(); F.ell(hx, hy, 7.4, 6.6, fur, { f: strimma(0.25, 8, 2, true) }); F.ell(hx + 5, hy + 2, 3.6, 3, fur, { dl: 0.05 });
    F.poly([[hx + 1, hy + 2], [hx + 9, hy + 3], [hx + 8, hy + 7 + s], [hx + 2, hy + 7 + s]], MUN, { l: -0.5, bev: 0 }); teeth(F, hx + 1, hx + 8, hy + 2, false); F.pxs(VIT, hx + 2, hy + 6 + s, hx + 7, hy + 6 + s); F.pxs(0xffd060, hx + 4, hy + 5, hx + 5, hy + 5);
    F.pxs(K, hx + 8, hy, hx + 9, hy + 1); F.px(hx + 9, hy, fur[1]);
    gloga(F, hx - 1, hy - 3); F.addLine(hx - 3, hy - 4, hx + 4, hy - 3, -0.6);
    F.part({ shadow: false }); F.poly([[hx - 1, hy - 4], [hx + 1, hy - 17], [hx + 5, hy - 5]], fur, { l: 0.2, bev: 0.4 }); F.pxs(hin[1], hx + 1, hy - 12, hx + 2, hy - 10, hx + 2, hy - 8, hx + 3, hy - 6);
    // gnistor
    gnistor(F, 0xffd060, hx + 11, hy + 4 - s, hx + 13, hy + 7, 50, 34 + s * 2, 6, 24 - s); gnistor(F, 0xf8943c, hx + 12, hy + 9 + s, 52, 40, 4, 30 + s);
  } },
  // ---------------------------------------------------------------- Gruvkobolden: fjällig gruvtjuv med hjälm och ljusstump, hacka och en säck stulet guld
  kobold: { w: 54, h: 58, face: [33, 20], draw(F, f) {
    const sk = r6(0x9a5a3a, { cool: 300, warm: 40 }), bel = r5(0xc89a6a, { cool: 330 }), tyg = r5(0x5a4a3a), s = f ? 1 : 0, fj = (x, y) => (((x + (Math.floor(y / 2) % 2) * 2) % 4 === 0 && y % 2 === 0) ? -0.35 : 0);
    // säcken på ryggen
    F.part(); F.ell(14, 33 + s, 9, 10, r5(0x8a7048, { cool: 290 }), { f: strimma(0.3, 3, 3, true) }); F.addLine(9, 26 + s, 16, 40 + s, -0.4); F.kedja([[19, 24 + s, 1.4], [14, 23 + s, 1.6], [10, 25 + s, 1.2]], r5(0x6a5034), { dl: 0.1 });
    F.part({ shadow: false }); F.ell(12, 25 + s, 3.2, 1.8, MASS, { dl: 0.2 }); F.pxs(0xfff0a0, 11, 24 + s, 14, 25 + s); F.pxs(MASS[3], 9, 26 + s, 15, 26 + s);
    // svansen
    F.part(); F.kedja([[22, 44, 2.6], [14, 50, 2], [6, 49 - s, 1.3], [2, 44 - s, 0.6]], sk, { f: fj, dl: -0.15 });
    // benen: korta, krökta, med klor
    for (const [x, d, k] of [[23, -0.3, s], [30, 0, -s]]) { F.part(); F.kedja([[x, 44, 3.2], [x + 2 + k, 49, 2.3], [x - 1 + k, 54, 1.8]], sk, { f: fj, dl: d }); klor(F, x - 1 + k, 55, [[3, 1], [1, 2], [-2, 1]], BONE, 0.8, { dl: d }); }
    // bakre armen
    F.part(); F.kedja([[22, 33, 2.4], [18, 39, 1.9], [20, 44, 1.6]], sk, { dl: -0.3, f: fj }); klor(F, 20, 45, [[-2, 2], [0, 3], [2, 2]], BONE, 0.6, { dl: -0.3 });
    // kroppen med ett trasigt höftskynke och ett bälte
    F.part(); F.ell(27, 37, 7.5, 9, sk, { f: fj }); F.ell(29, 39, 4.6, 6.4, bel, { f: (x, y) => (y % 3 === 0 ? -0.35 : 0) });
    F.part(); F.poly([[19, 42], [35, 42], [34, 49], [31, 46], [28, 50], [25, 46], [21, 49]], tyg, { l: 0.15, bev: 0.3, f: strimma(0.3, 2, 2, true) }); F.rect(19, 41, 16, 2, r5(0x6a4428), { l: 0.3 }); F.px(27, 41, MASS[1]); F.px(28, 41, MASS[2]);
    // huvudet: spetsiga öron bakåt, lång nos, röda ögon
    const hx = 32, hy = 20 + s;
    F.part(); F.kedja([[hx - 6, hy - 1, 3], [hx - 13, hy - 4, 1.8], [hx - 18, hy - 5, 0.5]], sk, { dl: -0.15 }); F.addLine(hx - 15, hy - 4, hx - 8, hy - 2, -0.4);
    F.part(); F.ell(hx, hy, 7.6, 7, sk, { f: fj }); F.kedja([[hx + 4, hy + 2, 4.2], [hx + 10, hy + 3, 3], [hx + 14, hy + 4, 2]], sk, { f: fj });
    F.poly([[hx + 1, hy + 4], [hx + 15, hy + 5], [hx + 13, hy + 8 + s], [hx + 3, hy + 8 + s]], MUN, { l: -0.5, bev: 0 }); teeth(F, hx + 2, hx + 14, hy + 4, false); F.pxs(VIT, hx + 4, hy + 7 + s, hx + 8, hy + 7 + s, hx + 12, hy + 7 + s);
    F.pxs(K, hx + 14, hy + 2); gloga(F, hx - 1, hy - 1, [0xffd0a0, 0xe84a30, 0x9a2420]); F.addLine(hx - 3, hy - 2, hx + 5, hy - 1, -0.6);
    F.part(); F.kedja([[hx + 4, hy - 4, 2.4], [hx + 9, hy - 10, 1.4], [hx + 10, hy - 14, 0.4]], sk, { dl: 0.05 });
    // hjälmen med ljusstumpen
    F.part(); F.clip = (x, y) => y <= hy - 2; F.ell(hx - 1, hy - 1, 8.6, 7, STEEL, { f: brus(0.2, 4, 2, 2) }); F.clip = null; F.rect(hx - 10, hy - 3, 19, 2, STEEL, { l: 0.2 });
    F.pxs(RUSTJ[2], hx - 5, hy - 6, hx + 3, hy - 4, hx - 7, hy - 3); F.pxs(STEEL[0], hx - 5, hy - 8, hx - 4, hy - 8);
    F.part(); F.rect(hx - 2, hy - 11, 3, 4, r5(0xe8dcc0, { mid: 1 }), { l: 0.4 }); F.pxs(0xe8dcc0, hx - 1, hy - 12); F.px(hx - 1, hy - 13 + s, 0xffd060); F.px(hx - 1, hy - 14, 0xfff4b0); F.px(hx, hy - 13 - s, 0xf8943c);
    // främre armen och hackan
    const ax = 40, ay = 35 - s;
    F.part(); F.cap(ax + 4, ay + 4, ax + 6, ay - 22, 1, 1, WOOD); F.part(); F.kedja([[ax - 4, ay - 22 - s, 1.2], [ax + 6, ay - 25, 1.8], [ax + 15, ay - 21 + s, 0.6]], STEEL); F.px(ax + 6, ay - 25, STEEL[0]);
    F.part(); F.kedja([[30, 32, 2.6], [36, 37, 2.1], [ax + 4, ay, 1.8]], sk, { f: fj }); F.ell(ax + 4, ay, 2.2, 2.2, sk);
    // stulna mynt och gnistor
    F.pxs(0xffd060, 8, 46, 9, 46); F.pxs(MASS[2], 8, 47, 9, 47); gnistor(F, 0xffd060, hx + 3, hy - 16 - s, hx - 4, hy - 15);
  } },
  // ---------------------------------------------------------------- Kristallkryparen: bepansrad gråsugga med glödande kristaller ur ryggen och sågande käkar
  crawler: { w: 80, h: 58, face: [64, 37], draw(F, f) {
    const sh = r6(0x4a4660, { cool: 262, warm: 30, lite: 0.4 }), s = f ? 1 : 0, pl = (x, y) => brus(0.22, 7, 2, 2)(x, y);
    // bortre benen
    F.part(); for (const [x, k] of [[20, -1], [28, -0.6], [36, -0.2], [44, 0.3], [52, 0.7]]) F.kedja([[x, 42, 1.8], [x + k * 5 - 1, 45 - (s && x === 36 ? 1 : 0), 1.4], [x + k * 8 - 2, 55, 0.5]], sh, { dl: -0.45 });
    // ryggplåtarna i rad
    const seg = [[16, 40, 6.5, 6.5], [24, 38, 7.5, 8.5], [33, 37, 8.5, 9.5], [43, 37, 8.5, 9.5], [52, 38, 7.5, 8.5]];
    for (const [x, y, rx, ry] of seg) { F.part(); F.ell(x, y, rx, ry, sh, { f: pl }); F.addLine(x - rx + 2, y - ry + 2, x + rx - 2, y - ry + 2, 0.25); F.addLine(x + rx - 1, y - ry + 3, x + rx - 1, y + ry - 3, -0.4); }
    F.ell(36, 45, 21, 3, r5(0x3a3448), { dl: -0.2 });
    // kristallerna: växer snett upp ur plåtarna och lyser
    F.part({ shadow: false });
    kristall(F, 22, 31, -5, -11, 2.4); kristall(F, 30, 29, -1, -17, 3); kristall(F, 36, 29, 3, -11, 2.2); kristall(F, 42, 29, 0, -20, 3.4); kristall(F, 48, 30, 5, -13, 2.6); kristall(F, 54, 31, 6, -8, 1.8);
    F.part({ shadow: false }); kristall(F, 27, 31, -3, -7, 1.6, KRIS, { l: 0.1 }); kristall(F, 46, 31, -3, -7, 1.6, KRIS, { l: 0.1 });
    glod(F, [[19, 42], [21, 45]]); glod(F, [[29, 43], [31, 46]]); glod(F, [[39, 43], [41, 46]]);
    // närmre benen
    for (const [x, k, l] of [[18, -1.2, s], [26, -0.7, 1 - s], [35, -0.2, s], [44, 0.3, 1 - s], [52, 0.8, s]]) { F.part(); F.kedja([[x, 45, 2.3], [x + k * 5, 48 - l, 1.8], [x + k * 7 + 1, 57, 0.5]], sh); F.add(x + k * 5, 47 - l, 0.35); }
    // huvudet med antenner, ögonklunga och käkar
    F.part(); F.kedja([[62, 33, 1], [68, 24 - s, 0.8], [76, 20 - s, 0.4]], sh, { dl: -0.2 }); F.kedja([[60, 33, 1], [62, 22, 0.8], [66, 16 + s, 0.4]], sh, { dl: -0.35 });
    F.part(); F.ell(61, 39, 7.4, 7, sh, { f: pl }); F.addLine(56, 34, 66, 35, -0.5);
    gloga(F, 59, 35); F.pxs(0xffc040, 64, 38, 56, 37); F.px(65, 37, K); F.px(55, 36, K);
    F.part(); F.poly([[62, 41], [70, 41], [69, 46 + s], [63, 46]], MUN, { l: -0.5, bev: 0 });
    F.part(); F.kedja([[64, 41, 1.4], [71, 39 - s, 1.1], [75, 42 - s, 0.4]], BONE); F.kedja([[64, 45, 1.4], [71, 47 + s, 1.1], [75, 44 + s, 0.4]], BONE, { dl: -0.2 });
    for (const x of [67, 70]) { F.px(x, 40 - s, VIT); F.px(x, 46 + s, VIT); }
    gnistor(F, 0xffe08a, 44, 6 + s * 2, 30, 10 - s, 24, 18 + s); gnistor(F, 0xffc048, 50, 14 - s, 38, 4);
  } },
  // ---------------------------------------------------------------- Lyktvålnaden: huvklädd vålnad i trasor som håller fram en gammal lykta
  wraith: { w: 62, h: 78, face: [38, 22], draw(F, f) {
    const rb = r6(0x3e3a56, { cool: 262, warm: 40 }), rb2 = r5(0x5a4a6a, { cool: 265 }), s = f ? 1 : 0, vk = strimma(0.35, 3, 4, true);
    // dimman under trasorna
    F.part({ line: false, shadow: false }); for (const [x, y, r] of [[22, 72, 5], [30, 74, 4], [38, 73, 4.5], [16, 69, 3.5]]) F.ell(x + s, y, r, r * 0.6, r5(0x6a6a88, { cool: 260 }), { dl: 0.1 });
    // bortre armen, utan hand som syns
    F.part(); F.kedja([[24, 28, 3], [19, 38, 2.6], [17, 46, 2.2]], rb, { dl: -0.3, f: vk }); F.kedja([[17, 46, 1], [16, 51, 0.6]], BONE, { dl: -0.3 }); F.kedja([[17, 46, 0.9], [19, 51, 0.5]], BONE, { dl: -0.3 });
    // kåpan: vid nedåt, i trasor
    F.part(); F.poly([[27, 22], [40, 22], [46, 38], [50, 58], [48, 70], [44, 64], [41, 72], [37, 64], [33, 74], [29, 64], [25, 72], [22, 63], [16, 70], [16, 54], [21, 36]], rb, { l: 0.15, bev: 0.35, f: (x, y) => vk(x, y) + (x > 38 ? -0.25 : 0) });
    for (const x of [24, 30, 36, 42]) F.addLine(x - 2, 40, x - 3 + (x % 3), 66, -0.45);
    F.part({ shadow: false }); F.poly([[24, 46], [44, 46], [44, 49], [24, 49]], rb2, { l: 0.3, bev: 0.3 }); F.pxs(MASS[1], 33, 47, 34, 47); F.pxs(MASS[3], 33, 48, 34, 48);
    // huvan och mörkret under den, två glödande ögon och en benkäke
    const hx = 35, hy = 20 + s;
    F.part(); F.poly([[hx - 6, hy - 8], [hx - 19, hy - 1], [hx - 14, hy + 2], [hx - 5, hy + 6]], rb, { l: 0.1, bev: 0.35, f: vk });
    F.part(); F.ell(hx - 1, hy, 9.4, 10, rb, { f: vk }); F.addLine(hx - 7, hy - 6, hx - 2, hy - 9, 0.3);
    F.part({ shadow: false }); F.ell(hx + 3, hy + 1.5, 5.2, 7, r5(0x1e1a2a, { lite: 0.2 }), { dl: -0.6 });
    F.pxs(K, hx + 1, hy - 1, hx + 2, hy - 1, hx + 5, hy - 1, hx + 6, hy - 1); F.pxs(0xfff4c0, hx + 1, hy, hx + 5, hy); F.pxs(0xffc040, hx + 2, hy, hx + 6, hy); F.pxs(0xe0782c, hx + 2, hy + 1, hx + 6, hy + 1);
    F.part({ shadow: false }); F.poly([[hx + 1, hy + 4], [hx + 7, hy + 4], [hx + 6, hy + 7 + s], [hx + 2, hy + 7 + s]], BONE, { l: 0.1, bev: 0.3 }); F.pxs(K, hx + 2, hy + 5, hx + 4, hy + 5, hx + 6, hy + 5);
    F.part({ shadow: false }); F.kedja([[hx + 4, hy - 9, 1.8], [hx + 8, hy - 3, 1.6], [hx + 8, hy + 8, 1.4]], rb, { f: vk, dl: 0.2 });
    // främre armen, en knotig benhand och lyktan på en kedja
    const lx = 52, ly = 30 - s * 2;
    F.part(); F.kedja([[38, 30, 3.2], [45, 32, 2.6], [lx - 2, ly - 2, 2.2]], rb, { f: vk }); klor(F, lx - 1, ly - 2, [[2, -3], [3, -1], [3, 1]], BONE, 0.8);
    F.part({ shadow: false }); for (let k = 0; k < 4; k++) F.px(lx + 1, ly - 1 + k, k % 2 ? STEEL[2] : STEEL[1]);
    lykta(F, lx + 1, ly + 3, 2, s);
    gnistor(F, 0xffe08a, lx + 8, ly + 4 + s * 2, lx - 6, ly + 18 - s, 58, 24 + s); gnistor(F, 0xf8943c, lx + 7, ly + 14, 8, 20 - s);
  } },
  // ---------------------------------------------------------------- Borrmullvaden: väldig mullvad i skyddsglasögon, med en grävklo och en järnborr fastspänd på andra armen
  mole: { w: 78, h: 66, face: [58, 34], draw(F, f) {
    const fur = r6(0x4e4040, { cool: 268, warm: 30, lite: 0.45 }), nos = r5(0xe0907a, { cool: 330 }), s = f ? 1 : 0, ls = strimma(0.35, 5, 2, true);
    // bakre armen med grävklon
    F.part(); F.kedja([[30, 36, 5], [22, 44, 4.4], [16, 50, 3.8]], fur, { f: ls, dl: -0.3 }); F.ell(13, 53, 6, 4.6, nos, { dl: -0.35, rot: 0.3 }); klor(F, 10, 55, [[-6, 1], [-5, 4], [-3, 6], [0, 7]], BONE, 1.3, { dl: -0.3 });
    // benen: korta och kraftiga
    for (const [x, d] of [[30, -0.3], [44, 0]]) { F.part(); F.ell(x, 56, 6, 6, fur, { f: ls, dl: d }); F.ell(x + 2, 62, 6.5, 3, nos, { dl: d - 0.1 }); klor(F, x + 6, 63, [[3, 0], [3, 2], [1, 3]], BONE, 0.9, { dl: d }); }
    // kroppen: en tung tunna av päls
    F.part(); F.ell(38, 43, 19, 16, fur, { f: ls }); F.ell(44, 46, 11, 11, r5(0x7a6a64, { cool: 270 }), { dl: 0.05, f: ls });
    F.part(); F.rect(22, 47, 34, 3, r5(0x6a4428), { l: 0.3 }); F.rect(36, 46, 4, 5, MASS, { l: 0.4 }); F.part({ shadow: false }); for (const x of [26, 30, 48]) F.rect(x, 50, 2, 4, MASS, { l: 0.2 });
    // huvudet: spetsig nos med stjärna, glasögon uppskjutna
    const hx = 56, hy = 32 + s;
    F.part(); F.ell(hx - 2, hy, 10, 9, fur, { f: ls }); F.kedja([[hx + 4, hy + 2, 6], [hx + 11, hy + 4, 3.6], [hx + 15, hy + 5, 2.4]], fur, { f: ls });
    F.part(); F.ell(hx + 17, hy + 5, 3, 3, nos); for (const [dx, dy] of [[3, -3], [4, 0], [3, 3], [0, 4], [-1, -4]]) F.cap(hx + 17, hy + 5, hx + 17 + dx, hy + 5 + dy, 1, 0.6, nos, { dl: 0.1 });
    F.poly([[hx + 5, hy + 6], [hx + 15, hy + 7], [hx + 14, hy + 10 + s], [hx + 7, hy + 10 + s]], MUN, { l: -0.5, bev: 0 }); teeth(F, hx + 6, hx + 14, hy + 6, false);
    F.px(hx + 7, hy - 1, K); F.px(hx + 8, hy - 1, 0xe84a30);
    F.part({ shadow: false }); F.rect(hx - 10, hy - 7, 16, 2, r5(0x4a3428), { l: 0.2 }); F.ell(hx - 5, hy - 8, 3.4, 3.4, MASS, { flat: 0.3 }); F.ell(hx + 2, hy - 8, 3.2, 3.2, MASS, { flat: 0.3, dl: -0.12 });
    F.part({ shadow: false, line: false }); F.ell(hx - 5, hy - 8, 2, 2, KRIS, { flat: 0.6 }); F.ell(hx + 2, hy - 8, 1.8, 1.8, KRIS, { flat: 0.6, dl: -0.1 }); F.pxs(VIT, hx - 6, hy - 9, hx + 1, hy - 9);
    // främre armen med borren
    const bx = 58, by = 48 - s;
    F.part(); F.kedja([[46, 38, 5.2], [52, 44, 4.4], [bx, by, 4]], fur, { f: ls });
    F.part(); F.rect(bx - 3, by - 4, 6, 8, STEEL, { rund: 'y' }); F.pxs(MASS[1], bx - 3, by - 2, bx + 2, by - 2); F.pxs(MASS[3], bx - 3, by + 1, bx + 2, by + 1);
    F.part(); F.cap(bx + 3, by, bx + 19, by + 2 - s, 4.2, 0.6, STEEL, { f: (x) => ((x + s * 2) % 4 < 2 ? 0.35 : -0.35) }); F.addLine(bx + 4, by - 1, bx + 18, by + 1 - s, 0.2);
    gnistor(F, 0xffd060, bx + 21, by + 1 + s, bx + 22, by - 2, bx + 20, by + 5 - s); gnistor(F, 0xf8943c, bx + 23, by + 3, 70, 60 - s);
    F.pxs(0x8a7a70, 4, 62, 6, 63, 66, 64, 70, 62);   // grus
  } },
  // ---------------------------------------------------------------- Lyktormen (boss): jättemask med kristallfjäll som bär en uråldrig lykta som bete framför gapet
  lyktorm: { w: 140, h: 136, boss: true, face: [104, 44], draw(F, f) {
    const sk = r6(0x463a4e, { cool: 262, warm: 34, lite: 0.38 }), bel = r6(0xa0684a, { cool: 320, warm: 40, mid: 2 }), s = f ? 1 : 0, sp = r5(0x3a3046);
    const ring = (x, y, r, i) => { F.ell(x, y, r, r * 0.95, sk, { f: (px, py) => brus(0.18, i, 2, 2)(px, py) + (((px - x) * 0.6 + (py - y) * 0.8) > r * 0.55 ? -0.25 : 0) }); F.add(x - r * 0.4, y - r * 0.6, 0.4); };
    // hålet i marken som den kommer upp ur, med sten runt
    F.part({ shadow: false }); F.ell(46, 128, 34, 7, r5(0x2a2232, { lite: 0.3 }), { flat: 0.8, dl: -0.4 });
    for (const [x, y, r] of [[14, 129, 6], [24, 132, 5], [70, 131, 6], [80, 127, 4], [36, 133, 4]]) { F.part(); F.ell(x, y, r, r * 0.7, ROCK, { f: brus(0.25, x, 2, 2) }); }
    // kroppen i en S-båge av ringar, bakifrån och fram
    const sv = [[30, 124, 15], [24, 110, 15.5], [24, 96, 15], [32, 84, 14.5], [46, 78, 14], [60, 76, 13.5], [72, 70, 13], [80, 60, 12.5], [86, 50, 12], [94, 44 + s, 11.5]];
    sv.forEach(([x, y, r], i) => {
      F.part(); ring(x, y, r, i);
      // en rad bukplåtar på framsidan och kristaller längs ryggen
      F.part({ shadow: false }); F.ell(x + r * 0.45, y + r * 0.2, r * 0.5, r * 0.62, bel, { dl: -0.05, f: (px, py) => (py % 3 === 0 ? -0.4 : 0) });
    });
    sv.forEach(([x, y, r], i) => { if (i % 2 || i > 8) return; F.part({ shadow: false }); kristall(F, x - r * 0.55, y - r * 0.6, -6 + i * 0.6, -10 - (i % 4) * 2, 2.6); kristall(F, x - r * 0.1, y - r * 0.85, -1, -8 - (i % 3) * 2, 2); });
    for (const [x0, y0] of [[18, 112], [28, 86], [56, 72], [78, 58]]) glod(F, [[x0, y0], [x0 + 3, y0 + 4], [x0 + 1, y0 + 8]]);
    // en gammal lykta på en kedja som fastnat runt kroppen
    F.part({ shadow: false }); for (let k = 0; k < 10; k++) { const t = k / 9; F.px(Math.round(38 + t * 16), Math.round(90 + Math.sin(t * Math.PI) * 6), k % 2 ? STEEL[1] : STEEL[3]); }
    lykta(F, 46, 96, 1, s);
    // huvudet: tungt, med många ögon och ett runt gap med ringar av tänder
    const hx = 104, hy = 42 + s;
    F.part(); F.ell(hx, hy, 15, 13, sk, { f: brus(0.2, 9, 2, 2) }); F.ell(hx + 4, hy - 3, 11, 8, sk, { dl: 0.06 });
    for (const [dx, dy] of [[-8, -8], [-2, -11], [5, -10], [-11, -2]]) { F.part({ shadow: false }); kristall(F, hx + dx, hy + dy, dx * 0.3 - 2, -7, 1.8); }
    F.part({ shadow: false }); F.ell(hx + 10, hy + 5, 8, 9, MUN, { dl: -0.3 });
    F.ell(hx + 11, hy + 5, 4.6, 5.6, r5(0x2a0e14), { dl: -0.6 }); F.pxs(0xf8943c, hx + 11, hy + 4, hx + 12, hy + 6); F.px(hx + 11, hy + 5, 0xffd060);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, x = hx + 10 + Math.cos(a) * 7.4, y = hy + 5 + Math.sin(a) * 8.2, x2 = hx + 10 + Math.cos(a) * 5, y2 = hy + 5 + Math.sin(a) * 5.8; F.px(x, y, VIT); F.px(x2, y2, k % 2 ? VIT : 0xc8b898); }
    for (const [dx, dy] of [[-5, -4], [0, -6], [-9, 1], [3, -3]]) gloga(F, hx + dx, hy + dy);
    F.part(); F.kedja([[hx + 6, hy - 3, 1.8], [hx + 15, hy - 6 - s, 1.2], [hx + 20, hy - 2 - s, 0.4]], BONE); F.kedja([[hx + 6, hy + 13, 1.8], [hx + 15, hy + 17 + s, 1.2], [hx + 20, hy + 13 + s, 0.4]], BONE, { dl: -0.2 });
    // betet: ett böjt spröt ur pannan med en uråldrig lykta som lyser framför gapet
    F.part(); F.kedja([[hx + 2, hy - 12, 2.2], [hx + 8, hy - 24, 1.8], [hx + 18, hy - 30 + s, 1.4], [hx + 26, hy - 26 + s, 1]], sp, { dl: 0.1 });
    F.part({ shadow: false }); for (let k = 0; k < 4; k++) F.px(hx + 26, hy - 26 + s + k, STEEL[k % 2 ? 2 : 1]);
    lykta(F, hx + 26, hy - 22 + s, 2, s);
    // glöd och gnistor
    gnistor(F, 0xffe08a, hx + 33, hy - 16, hx + 20, hy - 34 - s, 132, 70 + s * 2, 8, 70 - s); gnistor(F, 0xffc048, hx + 35, hy - 10 + s, 120, 96, 60, 40 + s);
  } },
};
void r5;
