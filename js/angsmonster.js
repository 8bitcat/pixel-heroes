// Ängsmarkens monster, skulpterade med form.js (Carl 17 dec: «onda monster», dämpade jordfärger, många toner).
// De tittar åt höger, mot hjältarna. Två bilder per monster (f = 0/1). draw(F, f) ritar i en Form med måtten w×h.
import { ramp, brus, strimma } from './form.js';

const A = window.ARK;
const K = 0x1a1016, VIT = 0xf2e8d0;
const r5 = (c, o) => ramp(c, 5, o), r6 = (c, o) => ramp(c, 6, o);
const BONE = r5(0xd8caa8, { mid: 1, cool: 300 }), WOOD = r5(0x86583a), DARKW = r5(0x4e3a2c), RUST = r5(0x8a5a44), STEEL = r6(0x8a909c), ROPE = r5(0x9a7c50);
const glow = (F, x, y, c1 = 0xffe060, c0 = 0xfff8c0) => { F.px(x, y, c1); F.px(x + 1, y, c0); };
const teeth = (F, x0, x1, y, up, step = 2) => { for (let x = x0; x <= x1; x += step) { F.px(x, y, VIT); F.px(x, y + (up ? -1 : 1), ((x - x0) / step) % 2 ? VIT : 0xc8b898); } };

export const ANG = {
  // ---------------------------------------------------------------- Rovtrollet: krokigt troll med rovblast på hjässan och rostig köttyxa
  goblin: { w: 56, h: 54, face: [31, 19], draw(F, f) {
    const sk = r6(0x7a9648, { cool: 200 }), sack = r5(0x8a7450), tur = r5(0xb88aa0, { mid: 1 }), leaf = r5(0x4c7a38), b = f ? 1 : 0;
    const hx = 29, hy = 18 + b;
    // bakre armen med klor
    F.part(); F.kedja([[17, 27 + b, 3], [12, 33 + b, 2.4], [13, 40 + b, 2]], sk, { dl: -0.25 }); for (const dx of [-2, 0, 2]) F.cap(13, 41 + b, 13 + dx, 44 + b, 0.9, 0.4, BONE, { dl: -0.2 });
    // benen, krokiga, med stora fötter
    F.part(); F.kedja([[18, 38, 3.2], [15, 44, 2.4], [16, 50, 2.2]], sk, { dl: -0.25 }); F.ell(18, 51, 4, 1.8, sk, { dl: -0.3 });
    F.part(); F.kedja([[25, 38, 3.4], [28, 44, 2.6], [27, 50, 2.3]], sk); F.ell(30, 51, 4.6, 2, sk); F.pxs(BONE[1], 33, 51, 35, 52, 31, 52); F.pxs(BONE[2], 21, 52, 19, 52);
    // kroppen: puckelrygg i lappad säck
    F.part(); F.ell(21, 33, 8, 7.5, sack, { f: strimma(0.3, 3, 3, true) }); F.ell(20, 27 + b, 8.5, 6.5, sack, { f: strimma(0.3, 3, 3, true) });
    for (let x = 14; x <= 28; x += 2) F.px(x + (x % 4 ? 0 : 1), 40, sack[4]); F.addLine(14, 36, 28, 37, -0.5); F.rect(13, 35, 16, 2, ROPE, { l: 0.15, bev: 0.3 }); F.rect(22, 34, 3, 4, STEEL, { l: 0.3 });
    F.rect(15, 28 + b, 5, 4, r5(0x7a3a34), { l: 0.1, bev: 0.3 }); F.pxs(VIT, 15, 28 + b, 19, 31 + b, 17, 27 + b); F.addLine(24, 25 + b, 27, 33, -0.4);
    // öronen, långa och trasiga
    F.part(); F.kedja([[hx - 6, hy - 1, 2.6], [hx - 13, hy - 5, 1.6], [hx - 17, hy - 9, 0.5]], sk, { dl: -0.15 }); F.px(hx - 11, hy - 3, sk[5]); F.px(hx - 12, hy - 3, sk[5]);
    // huvudet: bred skalle, lång krokig näsa, grinande käft
    F.part(); F.ell(hx, hy, 9, 8, sk); F.ell(hx + 3, hy + 5, 7.5, 4.5, sk, { dl: -0.05 });
    F.kedja([[hx + 6, hy + 0.5, 2.6], [hx + 12, hy + 3, 1.7], [hx + 14, hy + 6, 0.8]], sk, { dl: 0.1 }); F.px(hx + 12, hy + 5, sk[5]);   // näsan
    F.addLine(hx - 2, hy - 3, hx + 6, hy - 1, -0.7); F.addLine(hx - 3, hy - 4, hx + 5, hy - 2, 0.25);                                   // ögonbrynets ås
    F.pxs(K, hx, hy - 1, hx + 1, hy - 1, hx + 2, hy, hx + 3, hy, hx + 4, hy, hx, hy, hx + 1, hy + 1, hx + 2, hy + 1, hx + 3, hy + 1); glow(F, hx + 1, hy); F.px(hx + 3, hy, 0xe8a030); F.px(hx + 2, hy, K);
    F.pxs(sk[4], hx - 4, hy + 2, hx - 3, hy + 3, hx - 5, hy - 2, hx - 6, hy + 3); F.px(hx - 4, hy + 1, 0xc8d890);                           // vårtor och ärr
    F.poly([[hx - 2, hy + 5], [hx + 10, hy + 6], [hx + 9, hy + 9], [hx + 2, hy + 9.5], [hx - 2, hy + 7.5]], r5(0x4a1e24), { l: -0.4, bev: 0 });   // käften
    teeth(F, hx - 1, hx + 9, hy + 5, false); teeth(F, hx, hx + 8, hy + 8, true, 3); F.px(hx + 4, hy + 7, 0x9a3a3a);
    F.addLine(hx - 3, hy + 9, hx + 8, hy + 10, -0.5);
    F.kedja([[hx + 7, hy - 1, 2.2], [hx + 14, hy - 6, 1.4], [hx + 17, hy - 11, 0.5]], sk);                                              // främre örat
    // rovan på hjässan med blast
    F.part(); F.clip = (x, y) => y <= hy - 4; F.ell(hx - 1, hy - 4, 7.5, 5.5, tur); F.clip = null;
    for (let x = hx - 8; x <= hx + 6; x++) F.add(x, hy - 4, -0.6); F.addLine(hx - 4, hy - 9, hx - 5, hy - 5, -0.3); F.pxs(tur[4], hx + 2, hy - 7, hx + 3, hy - 6);
    F.part({ shadow: false }); F.kedja([[hx - 1, hy - 9, 1.4], [hx - 5, hy - 14, 2], [hx - 10, hy - 15, 0.6]], leaf); F.kedja([[hx - 1, hy - 9, 1.4], [hx, hy - 15, 2], [hx + 3, hy - 18, 0.6]], leaf, { dl: 0.15 }); F.kedja([[hx, hy - 9, 1.2], [hx + 5, hy - 12, 1.8], [hx + 9, hy - 12, 0.5]], leaf, { dl: -0.2 });
    F.addLine(hx - 2, hy - 10, hx - 8, hy - 15, 0.4); F.addLine(hx, hy - 10, hx + 2, hy - 17, 0.4);
    // främre armen med köttyxan
    const ax = 45 + b, ay = 36 - b * 2;
    F.part({ shadow: false }); F.cap(ax, ay + 3, ax + 2, ay - 9, 1, 1, DARKW);
    F.poly([[ax + 1.5, ay - 18], [ax + 8, ay - 17], [ax + 9, ay - 8], [ax + 3, ay - 6.5], [ax + 2, ay - 9]], RUST, { l: 0.25, bev: 0.3, f: (x) => x > ax + 6 ? 0.45 : brus(0.5, 5, 2, 2)(x, 0) });
    F.pxs(K, ax + 4, ay - 15); F.pxs(0x8a2a2a, ax + 8, ay - 11, ax + 8, ay - 10, ax + 7, ay - 9); F.pxs(VIT, ax + 8, ay - 15);
    F.part(); F.kedja([[25, 27 + b, 3], [34, 35, 2.5], [ax, ay, 2.2]], sk); F.ell(ax, ay, 2.6, 2.6, sk, { dl: 0.1 }); F.pxs(sk[4], ax - 1, ay + 1, ax + 1, ay + 1);
    F.part(); F.ell(24, 26 + b, 4, 3.4, r5(0x5a4a40), { f: brus(0.5, 2) }); F.pxs(BONE[1], 22, 23 + b, 26, 23 + b); F.pxs(BONE[0], 22, 22 + b, 26, 22 + b);   // axelskydd med piggar
  } },
  // ---------------------------------------------------------------- Taggsvinet: puckelryggig galt med törntaggar, betar och ärr
  boar: { w: 72, h: 50, face: [57, 27], draw(F, f) {
    const fur = r6(0x5e3e2e, { cool: 280, lite: 0.38 }), dark = r5(0x3e2a26), sn = r5(0x9a6258, { cool: 330 }), th = r5(0x3a2c2c, { lite: 0.45 }), s = f ? 1 : 0;
    const pals = (x, y) => strimma(0.45, 7, 3)(x, y);
    // bortre benen
    for (const [x, l] of [[18, s], [44, 1 - s]]) { F.part(); F.kedja([[x, 32, 3.6], [x - 1 + l, 40, 2.4], [x + l * 2, 46, 1.9]], fur, { dl: -0.4 }); F.rect(x - 2 + l * 2, 46, 5, 3, dark, { l: -0.2 }); }
    // svansen
    F.part(); F.kedja([[9, 24, 1.3], [4, 21, 1], [3, 26, 0.7]], fur, { dl: -0.2 }); F.pxs(dark[2], 2, 27, 3, 28, 4, 28);
    // kroppen och puckeln
    F.part(); F.ell(28, 28, 20, 12.5, fur, { f: pals }); F.ell(41, 23, 13, 13, fur, { f: pals, dl: 0.05 });
    F.ell(30, 37, 15, 4, fur, { dl: -0.45, f: pals });
    for (const [x0, y0, x1, y1] of [[20, 24, 26, 30], [23, 23, 28, 28], [34, 30, 37, 36]]) { F.addLine(x0, y0, x1, y1, -0.6); F.addLine(x0 + 1, y0, x1 + 1, y1, 0.35); }   // ärr
    // närmre benen
    for (const [x, l] of [[24, 1 - s], [49, s]]) { F.part(); F.kedja([[x, 33, 4.2], [x + 1 - l, 41, 2.8], [x + 1 + l * 2, 46, 2.2]], fur, { f: pals }); F.rect(x - 2 + l * 2, 46, 6, 3, dark, { l: 0.2 }); F.px(x + 1 + l * 2, 47, dark[4]); F.add(x - 1, 41, 0.3); }
    // törntaggarna längs ryggen
    F.part({ shadow: false });
    for (let i = 0; i < 9; i++) { const x = 11 + i * 5.2, top = i < 6 ? 28 - 12.5 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 20) ** 2)) : 23 - 13 * Math.sqrt(Math.max(0, 1 - ((x - 41) / 13) ** 2)), len = 6 + (i % 3) * 2 + (i > 5 ? 2 : 0); F.cap(x, top + 3, x - 3 - (i % 2), top - len + s * (i % 2), 1.7, 0.3, th, { dl: i % 2 ? 0 : 0.25 }); }
    // örat (bortre) och huvudet
    F.part(); F.kedja([[52, 19, 2.4], [50, 13, 1.4], [51, 10, 0.5]], fur, { dl: -0.3 });
    F.part(); F.ell(56, 28, 9, 9, fur, { f: pals }); F.kedja([[60, 31, 6], [66, 34, 4.4]], fur, { f: pals }); F.ell(57, 36, 6, 3, fur, { dl: -0.35 });
    F.ell(68.5, 34.5, 2.6, 3.6, sn); F.pxs(K, 69, 33, 69, 36); F.px(68, 32, sn[0]);                                                   // trynet
    F.addLine(53, 22, 61, 25, -0.75); F.addLine(53, 21, 60, 23, 0.3);                                                                // ögonbrynets ås
    F.pxs(K, 56, 25, 57, 25, 58, 26, 59, 26, 56, 26, 57, 27, 58, 27); F.px(57, 26, 0xff5030); F.px(58, 26, 0xffc060);                  // glödande öga
    F.addLine(50, 27, 54, 33, -0.6); F.addLine(51, 27, 55, 33, 0.3); F.addLine(62, 28, 65, 30, -0.4);                                 // ärr över kinden
    F.poly([[58, 37], [67, 38], [66, 39.5], [59, 39.5]], dark, { l: -0.5, bev: 0 }); F.pxs(VIT, 60, 38, 62, 38, 64, 38);              // käften
    for (const x of [52, 54, 56]) F.addLine(x, 37, x - 1, 41, -0.5);                                                                  // skägg
    F.part(); F.kedja([[54, 20, 2.6], [53, 13, 1.6], [55, 9, 0.5]], fur); F.px(54, 15, sn[2]); F.px(54, 16, sn[2]);                   // närmre örat
    // betarna
    F.part({ shadow: false }); F.kedja([[62, 38, 1.6], [66, 37, 1.5], [67.5, 32, 1], [66, 28, 0.4]], BONE); F.kedja([[58, 39, 1.3], [61, 40, 1.1], [62, 36, 0.4]], BONE, { dl: -0.25 });
    F.pxs(BONE[3], 66, 31, 67, 34);
  } },
  // ---------------------------------------------------------------- Pölgelén: grumlig klump med skalle inuti, glödande ögon och dreglande gap
  jelly: { w: 44, h: 34, face: [27, 18], draw(F, f) {
    const g = r6(0x4a8a6a, { cool: 250, warm: 90 }), q = f ? 1 : 0, cy = 19 + q;
    F.part(); F.ell(22, 28, 20 + q, 4.5, g, { dl: -0.2 });
    F.clip = (x, y) => y <= 29; F.ell(22, cy, 17 + q, 13 - q, g); F.clip = null;
    for (const [x, y] of [[4, 29], [9, 31], [38, 30], [41, 28]]) F.ell(x, y, 1.6, 1.2, g);                                           // droppar
    // skallen och benen inuti
    F.ell(13, cy + 3, 4.2, 3.8, r5(0x8aa890, { mid: 1 }), { dl: -0.1 }); F.pxs(g[5], 11, cy + 3, 14, cy + 3, 12, cy + 5, 13, cy + 6, 14, cy + 5); F.pxs(g[4], 12, cy + 6);
    F.cap(8, cy + 8, 17, cy + 9, 0.8, 0.8, r5(0x8aa890, { mid: 1 }), { dl: -0.2 });
    for (const [x, y] of [[30, cy + 7], [34, cy + 3], [9, cy - 2], [20, cy + 8]]) { F.add(x, y, 0.5); F.add(x + 1, y, 0.3); }      // bubblor
    // glansen
    F.pxs(VIT, 10, cy - 8, 11, cy - 9, 12, cy - 9, 13, cy - 10, 9, cy - 6); F.pxs(g[0], 14, cy - 10, 15, cy - 11, 9, cy - 5, 8, cy - 4);
    // ögonen: sneda, glödande
    for (const [x, y] of [[22, cy - 4], [30, cy - 3]]) { F.pxs(K, x, y, x + 1, y, x + 2, y + 1, x + 3, y + 1, x + 4, y + 1, x, y + 1, x + 1, y + 2, x + 2, y + 2, x + 3, y + 2, x + 4, y + 2); F.px(x + 1, y + 1, 0xfff0a0); F.px(x + 2, y + 1, 0xffb030); F.px(x + 3, y + 1, 0xe86020); }
    F.addLine(21, cy - 6, 26, cy - 4, -0.6); F.addLine(29, cy - 5, 35, cy - 3, -0.6);
    // gapet med tänder och dregel
    F.poly([[20, cy + 2], [36, cy + 2.5], [35, cy + 7 + q], [29, cy + 8.5 + q], [22, cy + 6.5 + q]], r5(0x1e3a34), { l: -0.6, bev: 0 });
    teeth(F, 21, 35, cy + 2, false); teeth(F, 24, 33, cy + 6 + q, true, 3); F.pxs(g[1], 26, cy + 4, 26, cy + 5, 31, cy + 4, 31, cy + 5, 31, cy + 6);
    F.addLine(19, cy + 1, 37, cy + 1, 0.3);
  } },
  // ---------------------------------------------------------------- Humlebusen: jättehumla med käkar, röda fasettögon och gadd
  bee: { w: 54, h: 50, face: [42, 27], draw(F, f) {
    const yel = r6(0xc89a34, { cool: 20, shift: 20 }), blk = r5(0x3a2e32), fuzz = r6(0xa8742c, { cool: 10 }), wing = r5(0xb8c4c8, { mid: 2, cool: 230 }), eye = r5(0xb83a30, { mid: 2, cool: 330 }), u = f ? 1 : 0;
    const vinge = (cx, cy, rot, dl) => { F.part({ shadow: false, line: false }); F.ell(cx, cy, 13, 5, wing, { rot, dl, flat: 0.5 }); const c = Math.cos(rot), s = Math.sin(rot); for (const k of [-0.25, 0.1, 0.4]) F.addLine(cx - c * 11, cy - s * 11, cx + c * 10 - s * k * 6, cy + s * 10 + c * k * 6, -0.5); F.px(Math.round(cx - c * 4 + s * 2), Math.round(cy - s * 4 - c * 2), VIT); };
    vinge(22 - u * 3, 10 + u * 8, u ? 0.25 : -0.75, -0.25);
    // bakkroppen med ränder och gadd
    F.part({ shadow: false }); F.kedja([[7, 38, 1.6], [2, 42, 0.4]], STEEL);
    F.part(); F.ell(16, 31, 12.5, 9.5, yel, { rot: 0.35 });
    const c = Math.cos(0.35), s = Math.sin(0.35); F.clip = (x, y) => { const a = (x - 16) * c + (y - 31) * s; return ((a + 40) % 7) < 3.2; }; F.ell(16, 31, 12.5, 9.5, blk, { rot: 0.35, dl: 0.1 }); F.clip = null;
    for (let i = 0; i < 12; i++) F.add(8 + i * 1.6, 23 + (i % 3), 0.3);
    // benen med klor
    F.part(); for (const [x0, x1, x2] of [[26, 22, 25], [30, 29, 33], [34, 37, 41]]) { F.kedja([[x0, 31, 1.3], [x1, 38, 1], [x2, 43 + (u && x0 === 30 ? -1 : 0), 0.5]], blk); F.px(x2 + 1, 44, BONE[2]); }
    // mellankroppen, luden
    F.part(); F.ell(30, 26, 8.5, 8, fuzz, { f: brus(0.7, 3) }); F.ell(26, 21, 4, 3, fuzz, { f: brus(0.7, 4), dl: 0.1 });
    vinge(26 - u * 3, 8 + u * 9, u ? 0.15 : -0.95, 0.1);
    // huvudet
    F.part(); F.ell(41, 27, 6.8, 6.8, blk, { dl: 0.12 }); F.ell(40, 22, 4, 2.4, fuzz, { f: brus(0.6, 5) });
    F.part(); F.ell(44, 25, 3.4, 4.2, eye, { rot: 0.3 }); F.pxs(0xffb0a0, 43, 23, 44, 22); F.pxs(eye[4], 45, 27, 46, 26, 44, 28); F.addLine(41, 20, 47, 22, -0.3);
    F.part({ shadow: false }); F.kedja([[43, 32, 1.4], [47, 35, 1.1], [46, 38, 0.4]], BONE); F.kedja([[39, 33, 1.3], [42, 37, 1], [44, 38, 0.4]], BONE, { dl: -0.3 });   // käkarna
    F.kedja([[40, 21, 0.7], [43, 14, 0.6], [48, 12, 0.5]], blk); F.kedja([[38, 21, 0.7], [39, 13, 0.6], [43, 10, 0.5]], blk, { dl: -0.2 });                                  // antennerna
  } },
  // ---------------------------------------------------------------- Högolemen: fågelskrämma av halm och rep, säckhuvud med glödande ögon, högaffel
  haygolem: { w: 64, h: 82, face: [33, 22], draw(F, f) {
    const hay = r6(0xb08c3c, { cool: 15, shift: 22 }), sack = r5(0x9a8660, { cool: 290 }), hat = r5(0x4a3a34), s = f ? 1 : 0;
    const stra = (x, y) => strimma(0.55, 9, 4, true)(x, y) + brus(0.2, 1)(x, y);
    const tofs = (x, y, n, dx, dy, R = hay) => { for (let i = 0; i < n; i++) F.cap(x, y, x + dx + (i - (n - 1) / 2) * 2.2, y + dy + (i % 2), 0.9, 0.3, R, { dl: i % 2 ? -0.2 : 0.15 }); };
    // bakre armen med halmklor
    F.part(); F.kedja([[14, 38 + s, 5], [7, 50 + s, 4.2], [8, 60 + s, 3.4]], hay, { f: stra, dl: -0.25 }); F.rect(4, 56 + s, 9, 2, ROPE, { l: 0 }); tofs(8, 62 + s, 4, 0, 7);
    // benen
    for (const [x, x1, d] of [[23, 21, -0.25], [38, 41, 0]]) { F.part(); F.kedja([[x, 60, 6.5], [x1, 76, 5]], hay, { f: stra, dl: d }); F.rect(x1 - 6, 70, 12, 2, ROPE, { l: 0.1 + d }); tofs(x1, 77, 5, 0, 4); }
    // bålen: en bunden kärve
    F.part(); F.ell(31, 48, 17, 16, hay, { f: stra }); F.ell(31, 36, 20, 9, hay, { f: stra, dl: 0.05 });
    for (const y of [42, 55]) { const hw = Math.round(17 * Math.sqrt(1 - ((y - 48) / 16) ** 2)); F.rect(31 - hw, y, hw * 2, 2, ROPE, { rund: 'x', dl: -0.1 }); F.addLine(31 - hw, y + 2, 31 + hw, y + 2, -0.5); }
    F.rect(27, 41, 4, 4, ROPE, { l: 0.4 }); tofs(29, 45, 2, -1, 6, ROPE);
    for (const [x, y] of [[20, 47], [38, 50], [26, 60], [41, 38], [18, 34]]) F.addLine(x, y, x + 1, y + 5, -0.5);
    F.poly([[36, 46], [42, 46], [43, 53], [37, 52]], r5(0x6a4a5a), { l: 0.1 }); F.pxs(VIT, 36, 47, 42, 51, 39, 46);                                       // lapp
    tofs(13, 31, 4, -4, -4); tofs(49, 31, 4, 4, -4);
    // säckhuvudet
    const hy = 22 + s;
    F.part(); F.ell(32, hy, 10.5, 10, sack, { f: brus(0.25, 6, 2, 1) }); F.ell(32, hy + 8, 7, 3.5, sack, { dl: -0.2 });
    F.rect(24, hy + 9, 17, 2, ROPE, { rund: 'x' }); tofs(32, hy + 11, 5, 0, 4);
    F.addLine(26, hy - 6, 30, hy + 2, -0.35); F.addLine(38, hy + 3, 40, hy + 8, -0.35);                                                                   // veck
    for (const [x, d] of [[29, 1], [37, -1]]) { F.poly([[x - 2.5, hy - 3 - d], [x + 3.5, hy - 3 + d], [x + 2.5, hy + 1.5], [x - 1.5, hy + 1.5]], r5(0x2a1a1a), { l: -0.7, bev: 0 }); F.px(x, hy - 1, 0xff7030); F.px(x + 1, hy - 1, 0xffd060); F.px(x, hy, 0xc83a20); F.px(x + 1, hy - 2, s ? 0xff9040 : 0xc83a20); }
    F.poly([[27, hy + 4], [39, hy + 4], [38, hy + 7], [33, hy + 6], [28, hy + 7.5]], r5(0x2a1a1a), { l: -0.7, bev: 0 });                                  // sydd, uppsprättad mun
    for (let x = 28; x <= 38; x += 2) { F.px(x, hy + 3, K); F.px(x, hy + 4, x % 4 ? sack[0] : K); } F.pxs(0xff7030, 32, hy + 5, 34, hy + 5);
    // trasig hatt
    F.part(); F.ell(32, hy - 8, 16, 3.2, hat, { rot: -0.08 }); F.kedja([[32, hy - 10, 7], [34, hy - 17, 4.5], [38, hy - 19, 1.5]], hat, { f: brus(0.3, 8, 2, 2) });
    F.rect(26, hy - 11, 13, 2, r5(0x7a3a34), { rund: 'x' }); F.pxs(sack[1], 29, hy - 15, 30, hy - 15, 29, hy - 14); F.pxs(K, 45, hy - 8, 46, hy - 8, 19, hy - 9);
    tofs(22, hy - 6, 3, -4, 3); tofs(42, hy - 6, 3, 4, 3);
    // högaffeln och främre armen
    F.part({ shadow: false }); F.rect(54, 14 - s, 2, 66, WOOD, { rund: 'x' }); F.rect(49, 13 - s, 12, 2, STEEL, { l: 0.2 });
    for (const x of [49, 54, 59]) { F.cap(x + 0.5, 13 - s, x + 0.5, 3 - s, 1, 0.4, STEEL); } F.pxs(0x8a2a2a, 59, 5 - s, 59, 6 - s, 54, 4 - s);
    F.part(); F.kedja([[48, 38 + s, 5.2], [56, 47 + s, 4.4], [55, 56 + s, 3.6]], hay, { f: stra }); F.rect(51, 51 + s, 9, 2, ROPE, { l: 0.2 }); tofs(55, 58 + s, 4, 0, 5); F.ell(55, 57 + s, 3.4, 2.4, hay, { f: stra, dl: 0.1 });
  } },
  // ---------------------------------------------------------------- Muttereken (boss): urgammal ek med ihåligt ansikte, klogrenar och mörk krona
  oak: { w: 128, h: 136, boss: true, face: [66, 74], draw(F, f) {
    const bark = r6(0x6a5038, { cool: 275 }), leaf = r6(0x3e6a34, { cool: 215, warm: 70 }), leaf2 = r6(0x55783a, { cool: 215, warm: 70 }), moss = r5(0x5c7a3c), hol = r5(0x1e1418), s = f ? 1 : 0;
    const nar = (x, y) => strimma(0.5, 11, 6, true)(x, y) + brus(0.18, 2)(x, y);
    const lov = (seed) => (x, y) => brus(0.55, seed, 2, 2)(x, y) + brus(0.25, seed + 1)(x, y);
    const klo = (pts, d = 0) => { F.kedja(pts, bark, { f: nar, dl: d }); };
    // bakre kronan
    F.part({ line: false }); for (const [x, y, rx, ry] of [[64, 34, 50, 22], [30, 44, 20, 14], [100, 44, 20, 14]]) F.ell(x, y, rx, ry, leaf, { f: lov(3), dl: -0.5 });
    // rötterna
    for (const [pts, d] of [[[[46, 118, 8], [28, 128, 5], [10, 132, 2]], -0.1], [[[54, 124, 7], [46, 132, 3]], 0], [[[74, 124, 7], [82, 132, 3]], -0.1], [[[82, 118, 8], [100, 127, 5], [118, 132, 2]], -0.25]]) { F.part(); klo(pts, d); }
    // armarna: tjocka grenar som slutar i klor
    const armL = [[42, 82, 9], [22, 74 - s, 7], [10, 60 - s * 2, 5]], armR = [[86, 82, 9], [106, 78 + s, 7], [118, 66 + s * 2, 5]];
    F.part(); klo(armL, -0.2); for (const [dx, dy] of [[-8, -8], [-2, -12], [5, -9], [-9, 1]]) klo([[10, 60 - s * 2, 3], [10 + dx * 0.6, 60 + dy * 0.6 - s * 2, 2], [10 + dx, 60 + dy - s * 3, 0.5]], -0.2);
    F.part(); klo(armR, -0.1); for (const [dx, dy] of [[8, -9], [2, -13], [-5, -9], [10, 0]]) klo([[118, 66 + s * 2, 3], [118 + dx * 0.6, 66 + dy * 0.6 + s * 2, 2], [118 + dx, 66 + dy + s * 3, 0.5]], -0.1);
    // stammen
    F.part(); F.kedja([[64, 122, 25], [64, 96, 20], [64, 64, 23]], bark, { f: nar });
    for (const [x, y0, y1] of [[46, 70, 118], [52, 100, 124], [80, 66, 120], [85, 96, 122], [58, 58, 68], [72, 104, 124]]) for (let y = y0; y < y1; y++) { const xx = x + Math.round(Math.sin(y / 6 + x) * 1.4); F.add(xx, y, -0.5); F.add(xx - 1, y, 0.22); }   // barkens fåror
    for (const [x, y, r] of [[48, 106, 3], [83, 92, 2.5], [50, 62, 2.5]]) { F.ell(x, y, r, r + 1, bark, { dl: -0.3 }); F.ell(x, y, r - 1.5, r - 0.5, hol, { dl: -0.5 }); }   // kvisthål
    for (const [x, y, rx] of [[44, 94, 5], [82, 110, 6], [56, 120, 7], [78, 60, 5]]) F.ell(x, y, rx, 2.2, moss, { f: brus(0.6, 4), dl: 0.05 });                               // mossa
    // ansiktet: ihåliga ögon under tunga bryn, knotig näsa, gap med träbetar
    F.part({ shadow: false });
    F.poly([[48, 70], [61, 75], [60, 81], [51, 80], [47, 75]], hol, { l: -0.7, bev: 0 }); F.poly([[69, 75], [82, 70], [83, 75], [79, 80], [70, 81]], hol, { l: -0.7, bev: 0 });
    for (const x of [54, 73]) { F.pxs(0xffb030, x, 76, x + 1, 77, x + 2, 76, x, 77, x + 2, 77); F.pxs(0xfff0a0, x + 1, 76); F.pxs(s ? 0xff7020 : 0xc85a20, x - 1, 77, x + 3, 77, x + 1, 78, x + 1, 75); }
    F.part(); F.kedja([[44, 66, 3.5], [54, 69, 3.5], [63, 74, 2.5]], bark, { dl: 0.15, f: nar }); F.kedja([[86, 66, 3.5], [76, 69, 3.5], [67, 74, 2.5]], bark, { dl: 0.05, f: nar });   // brynen
    F.kedja([[65, 76, 2.5], [65, 86, 3.6]], bark, { dl: 0.1 }); F.pxs(hol[2], 63, 89, 67, 89);                                                                                         // näsan
    F.part({ shadow: false });
    F.poly([[46, 94], [56, 92], [65, 94], [74, 92], [84, 94], [81, 104 + s], [70, 109 + s], [58, 109 + s], [48, 104 + s]], hol, { l: -0.7, bev: 0 });
    for (const [x, l] of [[49, 4], [54, 6], [60, 4], [68, 5], [74, 6], [79, 4]]) F.cap(x, 93, x + 0.5, 93 + l, 1.6, 0.4, r5(0xb09868, { mid: 1 }));
    for (const [x, l] of [[53, 4], [59, 5], [66, 4], [72, 5], [77, 3]]) F.cap(x, 107 + s, x, 107 + s - l, 1.5, 0.4, r5(0xb09868, { mid: 1 }), { dl: -0.2 });
    F.pxs(0x6a2a20, 62, 101, 63, 102, 64, 101, 65, 102, 66, 101);
    // svampar på stammen
    for (const [x, y] of [[88, 104], [91, 99], [40, 108]]) { F.part(); F.ell(x, y, 4, 2, r5(0x9a4a3a)); F.px(x - 1, y - 1, VIT); F.px(x + 2, y, VIT); }
    // kronan: klungor av löv, de främre ljusare
    const kl = [[18, 48, 14, 11, 0], [110, 48, 14, 11, 0], [36, 40, 17, 13, 1], [92, 40, 17, 13, 0], [64, 44, 19, 12, 1], [24, 26, 16, 13, 0], [104, 26, 16, 13, 0], [46, 26, 18, 14, 1], [82, 26, 18, 14, 0], [64, 14, 19, 12, 1], [40, 12, 13, 9, 0], [88, 12, 13, 9, 0]];
    kl.forEach(([x, y, rx, ry, lite], i) => { F.part(); F.ell(x + (y < 30 ? s : 0), y, rx, ry, lite ? leaf2 : leaf, { f: lov(i * 3 + 7), dl: lite ? 0.05 : -0.08 }); });
    // döda grenar som horn ur kronan, och hängande rankor
    F.part({ shadow: false }); klo([[30, 16, 2.5], [20, 6, 1.6], [12, 4, 0.5]], -0.1); klo([[22, 8, 1.4], [22, 1, 0.5]], -0.1); klo([[98, 16, 2.5], [108, 6, 1.6], [117, 3, 0.5]], -0.25); klo([[106, 8, 1.4], [105, 1, 0.5]], -0.25);
    for (const [x, y, l] of [[14, 56, 12], [30, 52, 9], [100, 52, 10], [114, 56, 13], [50, 55, 5], [80, 55, 6]]) { for (let k = 0; k < l; k++) { const xx = x + Math.round(Math.sin(k / 2 + x) * 1) + (k > l / 2 ? s : 0); F.t(xx, y + k, k % 3 ? leaf : leaf2, k % 3 ? 4 : 1); } F.t(x, y + l, leaf2, 0); }
  } },
};
void A;
