// Dystermyrens monster, skulpterade med form.js i samma stil som Ängsmarkens (angsmonster.js): grumliga gröna toner,
// sjukligt sken, mossa och röta. De tittar åt höger, mot hjältarna. Två bilder per monster (f = 0/1).
import { brus, strimma } from './form.js';
import { K, VIT, r5, r6, BONE, DARKW, MUN, teeth, oga, fjall, klor } from './odjur.js';

export const MYR = {
  // ---------------------------------------------------------------- Mossapaddan: vårtig jättepadda med mossa och svampar på ryggen, tänder och strupsäck
  toad: { w: 66, h: 48, face: [45, 22], draw(F, f) {
    const sk = r6(0x65743c, { cool: 215 }), bel = r5(0xb4a878, { cool: 300 }), mo = r5(0x5c7a3c), sv = r5(0x9a5a48), gul = r5(0xd8b040, { mid: 1, cool: 20 }), s = f ? 1 : 0;
    const hud = (x, y) => brus(0.3, 4, 2, 2)(x, y) + brus(0.15, 5)(x, y);
    // bortre frambenet och bortre ögat
    F.part(); F.kedja([[45, 33, 3.6], [51, 40, 2.8], [54, 44, 2.2]], sk, { dl: -0.35 }); klor(F, 54, 44, [[4, 1], [3, 2.5], [1, 3]], sk, 1.1, { dl: -0.35 });
    F.part(); F.ell(53, 13, 4.6, 4.6, sk, { dl: -0.15 }); F.ell(54, 13, 2.8, 2.8, gul, { dl: -0.1 }); F.pxs(K, 53, 13, 54, 13, 55, 13, 56, 13);
    // kroppen
    F.part(); F.ell(25, 27, 22, 14, sk, { f: hud }); F.ell(27, 37, 19, 6, bel, { dl: -0.3 });
    for (const [x, y, r] of [[11, 21, 2.4], [20, 16, 2.8], [30, 15, 2.2], [17, 25, 2], [6, 28, 1.8], [34, 21, 1.8], [26, 22, 1.6], [38, 16, 1.5]]) { F.ell(x, y, r, r * 0.8, sk, { dl: 0.18 }); F.add(x + 1, y + r, -0.5); F.add(x + 2, y + r - 1, -0.4); }   // vårtor
    for (const [x, y] of [[14, 30], [22, 31], [31, 28]]) F.addLine(x, y, x + 5, y + 2, -0.35);
    // närmre bakbenet: stort hopvikt lår
    F.part(); F.ell(13, 34, 10.5, 8.5, sk, { f: hud, rot: -0.3 }); F.kedja([[7, 41, 3.4], [17, 44.5, 2.8], [27, 45, 2]], sk); klor(F, 27, 45, [[5, -1.5], [6, 0.5], [4, 2]], sk, 1.3);
    F.pxs(BONE[2], 32, 43, 33, 46, 31, 47);
    // strupsäcken, blåses upp
    F.part(); F.ell(47, 33 + s, 11 + s * 1.5, 6.5 + s, bel, { f: brus(0.15, 3, 2, 1) }); F.addLine(39, 36 + s, 55, 37 + s, -0.3); F.pxs(bel[0], 44, 29, 45, 29);
    // huvudet
    F.part(); F.ell(46, 22, 15, 10.5, sk, { f: hud });
    F.poly([[33, 26], [61, 26], [60, 29.5], [47, 31], [34, 29.5]], MUN, { l: -0.5, bev: 0 });   // käften
    teeth(F, 35, 59, 26, false, 3); teeth(F, 37, 57, 29, true, 4); F.pxs(0xb04a48, 50, 28, 51, 28, 52, 28, 53, 29); F.addLine(32, 25, 61, 25, 0.3); F.addLine(34, 31, 58, 31, -0.45);
    F.pxs(K, 59, 21, 56, 20); F.adds(-0.4, 50, 18, 43, 24, 57, 23);
    // närmre frambenet
    F.part(); F.kedja([[35, 33, 4.4], [38, 41, 3.2], [41, 45, 2.4]], sk, { f: hud }); klor(F, 41, 45, [[5, -0.5], [5, 1.5], [3, 2.5]], sk, 1.2); F.pxs(BONE[2], 46, 44, 46, 47, 44, 48);
    // närmre ögat: en knöl på hjässan, gult med liggande springa, under ett tungt bryn
    F.part(); F.ell(41, 12, 5.8, 5.6, sk, { dl: 0.05 }); F.ell(42, 12, 3.8, 3.6, gul); F.pxs(K, 40, 12, 41, 12, 42, 12, 43, 12, 44, 12, 45, 12, 42, 13, 43, 13); F.px(41, 10, VIT); F.px(44, 14, gul[3]);
    F.part({ shadow: false }); F.cap(36, 7, 47, 10, 1.8, 1.3, sk, { dl: -0.2 });
    // mossa och svampar på ryggen
    F.part(); F.ell(21, 14.5, 9, 2.6, mo, { f: brus(0.6, 5) }); F.ell(9, 22, 4, 1.8, mo, { f: brus(0.6, 6) });
    for (const [x, y, h, r] of [[15, 13, 5, 3.6], [24, 12, 7, 4.2], [30, 13, 3, 2.4]]) { F.part(); F.cap(x, y, x - 0.5, y - h, 1, 0.9, BONE); F.ell(x - 0.5, y - h - 1, r, r * 0.6, sv); F.px(x - 2, y - h - 2, VIT); F.px(x + 1, y - h - 1, VIT); }
  } },
  // ---------------------------------------------------------------- Irrblosset: spöklåga med en skalle i, glödande ögonhålor
  wisp: { w: 40, h: 54, face: [21, 25], draw(F, f) {
    const fl = r6(0x4eb48e, { warm: 100, cool: 215, lite: 0.75 }), core = r5(0xcdf2bc, { mid: 2, cool: 165, warm: 85 }), ben = r5(0xcfdcb8, { mid: 1, cool: 215 }), hal = r5(0x1c3a38), s = f ? 1 : 0;
    // svansen: smalnar nedåt
    F.part({ shadow: false }); F.kedja([[19, 34, 8], [14 - s, 43, 4.5], [9 + s * 2, 51, 0.8]], fl, { dl: -0.15 });
    // lågans tungor
    F.part({ shadow: false });
    F.kedja([[11, 25, 6], [6 - s, 14, 3], [8 + s, 6 + s, 0.6]], fl, { dl: -0.1 }); F.kedja([[29, 24, 6], [33 + s, 14, 3], [31 - s, 7 - s, 0.6]], fl, { dl: -0.2 });
    F.kedja([[20, 24, 12], [16 + s, 10, 6.5], [21 - s * 2, 1 + s, 0.8]], fl); F.ell(20, 27, 13, 11, fl);
    // den ljusa kärnan
    F.part({ shadow: false, line: false }); F.ell(20, 26, 9.5, 9.5, core, { dl: 0.1 }); F.kedja([[19, 19, 5.5], [17 + s, 10, 2.2], [20 - s, 5 + s, 0.5]], core, { dl: 0.1 }); F.kedja([[18, 34, 5], [15 - s, 41, 2]], core, { dl: -0.1 });
    // skallen
    F.part({ shadow: false }); F.ell(21, 24, 7.2, 6.6, ben); F.ell(22, 30, 5, 3.4, ben, { dl: -0.12 });
    F.poly([[16, 21], [20, 22.5], [20, 27], [17, 26.5]], hal, { l: -0.7, bev: 0 }); F.poly([[23, 22.5], [28, 21], [28, 26.5], [24, 27]], hal, { l: -0.7, bev: 0 });
    F.px(18, 24, 0xff7030); F.px(18, 25, s ? 0xffd060 : 0xc83a20); F.px(26, 24, 0xff7030); F.px(25, 25, s ? 0xffd060 : 0xc83a20);
    F.pxs(K, 21, 27, 22, 27, 21, 28); F.addLine(15, 20, 20, 21, -0.5); F.addLine(23, 21, 28, 19, -0.5);
    for (let x = 18; x <= 26; x++) { F.px(x, 31, x % 2 ? K : VIT); F.px(x, 32, x % 2 ? hal[2] : ben[2]); } F.addLine(17, 30, 27, 30, -0.5);
    F.addLine(24, 18, 26, 21, -0.4);                                                                                    // spricka
    // gnistor
    F.pxs(0xcdf2bc, 4, 32 - s * 3, 36, 35 + s * 2, 34, 3 + s * 2, 3, 9 + s); F.pxs(0x8ee0b0, 37, 22 - s * 2, 2, 20 + s * 2);
  } },
  // ---------------------------------------------------------------- Sporhatten: rutten jättesvamp med rotarmar, glödande ögon under hattbrättet
  sporecap: { w: 56, h: 56, face: [29, 32], draw(F, f) {
    const cap = r6(0x7c4c58, { cool: 265 }), spot = r5(0xc8b48c, { mid: 1 }), stk = r6(0xb4a888, { cool: 285, mid: 2 }), gil = r5(0x4a3440), rot = r5(0x5e5236), s = f ? 1 : 0;
    const fib = (x, y) => strimma(0.35, 3, 4, true)(x, y);
    // bakre armen
    F.part(); F.kedja([[19, 35, 3], [11, 40 + s, 2.3], [7, 46 + s, 1.6]], rot, { dl: -0.25 }); klor(F, 7, 47 + s, [[-3, 3], [0, 4], [3, 3]], BONE, 0.9, { dl: -0.2 });
    // benen: korta rotben med tår
    for (const [x, d, k] of [[21, -0.25, -1], [34, 0, 1]]) { F.part(); F.kedja([[x, 43, 4.6], [x + k * 2, 51, 3.4]], stk, { dl: d, f: fib }); klor(F, x + k * 2, 52, [[-5, 2], [0, 3], [5, 2]], rot, 1.4, { dl: d }); }
    // foten (kroppen)
    F.part(); F.kedja([[28, 23, 8], [28, 34, 10], [28, 44, 11.5]], stk, { f: fib });
    F.ell(28, 25, 12.5, 3, stk, { dl: -0.15 }); for (let x = 17; x <= 39; x += 3) F.add(x, 27, -0.5);                     // kragen
    for (const [x, y] of [[19, 44], [36, 47], [24, 49]]) F.addLine(x, y, x + 1, y + 4, -0.4);
    oga(F, 22, 30); oga(F, 31, 31);
    F.addLine(21, 28, 26, 30, -0.6); F.addLine(30, 29, 36, 31, -0.6);
    F.poly([[22, 37], [38, 37.5], [37, 42 + s], [31, 43.5 + s], [23, 41 + s]], MUN, { l: -0.6, bev: 0 });                 // gapet
    teeth(F, 23, 37, 37, false); teeth(F, 25, 35, 41 + s, true, 3); F.pxs(stk[1], 27, 39, 27, 40, 33, 39);
    // hattens undersida med lameller
    F.part(); F.ell(28, 20 + s, 24, 4.6, gil, { f: (x) => (x % 3 === 0 ? 0.4 : -0.1) });
    // hatten: bucklig, fläckig, med hål och dropp
    F.part(); F.clip = (x, y) => y <= 19 + s; F.ell(28, 18 + s, 27, 17, cap, { f: brus(0.2, 7, 3, 2) });
    for (const [x, y, rx, ry] of [[14, 10, 4.2, 3], [28, 5, 3.6, 2.4], [40, 11, 4.6, 3], [48, 16, 2.4, 1.8], [7, 16, 2.6, 1.8], [24, 14, 2.2, 1.5], [35, 16, 1.8, 1.3]]) F.ell(x, y + s, rx, ry, spot, { dl: 0.05 });
    F.ell(34, 7 + s, 2.4, 1.6, gil, { dl: -0.5 }); F.ell(19, 16 + s, 1.6, 1.2, gil, { dl: -0.5 });
    F.clip = null;
    for (let x = 2; x <= 54; x++) F.add(x, 19 + s, -0.55);
    for (const [x, l] of [[6, 3], [15, 2], [44, 4], [51, 2]]) for (let k = 1; k <= l; k++) F.t(x, 19 + s + k, cap, k === l ? 2 : 4);
    // främre armen: rotarm med klor
    F.part(); F.kedja([[36, 35, 3.3], [44, 39, 2.5], [49, 37 - s, 1.9]], rot, { f: fib }); klor(F, 50, 37 - s, [[4, -4], [5, -1], [3, 3]], BONE, 1);
    // småsvampar på axeln och svävande sporer
    for (const [x, y] of [[18, 31], [15, 33]]) { F.part(); F.cap(x, y + 2, x, y, 0.8, 0.8, stk); F.ell(x, y - 1, 2.4, 1.5, cap, { dl: 0.1 }); }
    F.pxs(0xe0e6a0, 3, 4 + s * 2, 52, 3 - s + 2, 46, 1 + s, 10, 1 + s * 2); F.pxs(0xb8c070, 54, 9 + s, 1, 10 - s + 1);
  } },
  // ---------------------------------------------------------------- Mossvålnaden: svävande vålnad i mossig kåpa, grenhorn och benhänder
  bogwraith: { w: 60, h: 78, face: [32, 17], draw(F, f) {
    const kl = r6(0x48584a, { cool: 255 }), ink = r5(0x232a2c), mo = r5(0x66783a), s = f ? 1 : 0;
    const veck = (x, y) => strimma(0.4, 6, 7, true)(x, y) + brus(0.15, 2)(x, y);
    const sken = [0xe8fff0, 0x9af0c8, 0x3ac898];
    // grenhornen ur huvan
    F.part({ shadow: false }); F.kedja([[25, 8, 1.9], [19, 3, 1.3], [13, 2, 0.5]], DARKW); F.kedja([[20, 4, 1.1], [21, 0, 0.4]], DARKW);
    F.kedja([[35, 7, 1.9], [42, 3, 1.3], [48, 1, 0.5]], DARKW, { dl: -0.2 }); F.kedja([[41, 4, 1.1], [41, 0, 0.4]], DARKW, { dl: -0.2 }); F.kedja([[30, 5, 1.4], [30, 0, 0.5]], DARKW, { dl: -0.1 });
    // bakre armen: hänger, benig
    F.part(); F.kedja([[20, 30, 5.4], [14, 41 + s, 3.8]], kl, { f: veck, dl: -0.25 }); for (const dx of [-2, 1, 3]) F.cap(13 + dx, 43 + s, 12 + dx, 48 + s + (dx & 1) * 2, 1.4, 0.4, kl, { dl: -0.3 });
    F.kedja([[13, 44 + s, 1.3], [10, 51 + s, 1.1]], BONE, { dl: -0.25 }); klor(F, 10, 52 + s, [[-3, 4], [0, 5], [2, 4]], BONE, 0.8, { dl: -0.25 });
    // manteln och den trasiga fållen
    F.part();
    for (let i = 0; i < 9; i++) { const x = 15 + i * 3.4, len = 5 + ((i * 5) % 7) + (i % 2 ? s * 2 : -s); F.cap(x, 62, x + (i % 2 ? 1 : -1) - s, 65 + len, 2.6, 0.4, kl, { dl: i % 2 ? -0.25 : -0.05, f: veck }); }
    F.kedja([[31, 28, 12], [29, 46, 14], [28, 60, 12.5]], kl, { f: veck });
    for (const [x, y0, y1] of [[22, 34, 62], [33, 36, 64], [39, 32, 56]]) for (let y = y0; y < y1; y++) F.add(x + Math.round(Math.sin(y / 7 + x) * 1.2), y, -0.4);   // djupa veck
    F.poly([[27, 44], [34, 45], [33, 52], [28, 51]], r5(0x5a4a44), { l: 0, bev: 0.3 }); F.pxs(VIT, 27, 45, 33, 50, 30, 44);                                           // lapp
    // rep med benknotor om midjan
    F.rect(17, 40, 26, 2, r5(0x7a6a48), { rund: 'x', dl: -0.1 }); F.addLine(17, 42, 43, 42, -0.5); for (const x of [22, 37]) { F.cap(x, 42, x, 47, 0.9, 0.9, BONE); F.px(x, 48, BONE[0]); }
    // mossa och rankor över axlarna
    F.ell(22, 28, 6, 2.6, mo, { f: brus(0.6, 5) }); F.ell(39, 28, 6, 2.4, mo, { f: brus(0.6, 6), dl: -0.1 });
    for (const [x, l] of [[19, 9], [23, 6], [26, 11], [37, 7], [41, 10], [44, 5]]) for (let k = 0; k < l; k++) F.t(x + (k > l / 2 ? s : 0), 30 + k, mo, k === l - 1 ? 0 : k % 3 ? 3 : 2);
    // huvan med tomt mörker, ögon och käke
    F.part(); F.ell(31, 16, 11.5, 12.5, kl, { f: veck }); F.kedja([[24, 24, 7], [22, 29, 6]], kl, { f: veck, dl: -0.1 });
    F.poly([[28, 9], [38, 10], [41, 17], [38, 25], [29, 25], [26, 17]], ink, { l: -0.7, bev: 0 });
    oga(F, 28, 14, sken); oga(F, 35, 15, sken); F.pxs(sken[2], 30, 17, 37, 18);
    for (let x = 30; x <= 38; x += 2) { F.px(x, 21, BONE[1]); F.px(x, 22, BONE[3]); } F.pxs(BONE[3], 31, 23, 33, 23, 35, 23, 37, 23); F.pxs(BONE[2], 33, 19, 34, 19);
    F.addLine(27, 8, 38, 9, 0.35); F.addLine(25, 12, 25, 22, -0.3);
    // främre armen: sträcks fram, benhand med långa klor
    F.part(); F.kedja([[38, 30, 5.6], [47, 37 - s, 4.2]], kl, { f: veck }); for (const dx of [-3, 0, 3]) F.cap(46 + dx, 39 - s, 45 + dx, 45 - s + (dx & 1) * 3, 1.5, 0.4, kl, { dl: -0.15 });
    F.kedja([[48, 37 - s, 1.5], [54, 34 - s, 1.2]], BONE); klor(F, 54, 34 - s, [[4, -5], [5, -1], [4, 3], [1, -6]], BONE, 0.85);
  } },
  // ---------------------------------------------------------------- Myrormen (boss): jätteorm som reser sig ur myrvattnet, horn, huggtänder och ryggfenor
  mire: { w: 132, h: 130, boss: true, face: [108, 32], draw(F, f) {
    const sk = r6(0x4e6a4c, { cool: 232, warm: 75 }), bel = r6(0xb0a870, { cool: 290, mid: 2 }), fin = r5(0x7a4a5a, { cool: 280 }), vat = r5(0x3a5252, { cool: 230 }), mo = r5(0x66783a), s = f ? 1 : 0;
    const fj = fjall(0.3), bukf = (x, y) => (y % 4 === 0 ? -0.45 : y % 4 === 1 ? 0.15 : 0);
    // vattnet
    F.part({ line: false, shadow: false }); F.ell(66, 121, 64, 7.5, vat, { flat: 0.85, dl: -0.3, f: (x, y) => (ARKh(x, y) ? 0.3 : 0) });
    // bakre öglan
    F.part(); F.kedja([[10, 124, 9], [13, 100, 10], [27, 89 - s, 10.5], [41, 99, 10], [45, 124, 9]], sk, { f: fj, dl: -0.2 });
    for (let i = 0; i < 5; i++) F.cap(14 + i * 6.5, 92 - Math.sin(i / 4 * Math.PI) * 11 - s, 12 + i * 6.5, 85 - Math.sin(i / 4 * Math.PI) * 13 - s, 2.2, 0.4, fin, { dl: i % 2 ? -0.1 : 0.15 });
    // svansspetsen
    F.part(); F.kedja([[108, 124, 5.5], [113, 106, 4.6], [120, 97 + s, 3], [127, 94 - s, 1]], sk, { f: fj, dl: -0.15 });
    // ryggfenorna bakom halsen
    const hals = [[70, 124, 17], [60, 98, 16], [62, 74, 15], [77, 54, 14], [91, 40 + s, 13]];
    F.part();
    for (let i = 0; i < 7; i++) { const t = i / 6 * 3.6, a = Math.min(3, Math.floor(t)), u = t - a, p = hals[a], q = hals[a + 1], x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u, rr = p[2] + (q[2] - p[2]) * u; F.cap(x - rr * 0.7, y - 2, x - rr - 9 - (i % 2) * 3, y - 9 + s * (i % 2), 3.4, 0.4, fin, { dl: i % 2 ? -0.15 : 0.1 }); }
    // halsen med ljus buk
    F.part(); F.kedja(hals, sk, { f: fj });
    F.kedja(hals.map(([x, y, r]) => [x + r * 0.52, y + 2, r * 0.5]), bel, { f: bukf });
    for (const [x, y] of [[56, 92], [60, 70], [70, 58]]) { F.ell(x, y, 5, 2.2, mo, { f: brus(0.6, 5), rot: 1.2 }); }
    for (const [x, y, l] of [[52, 96, 9], [56, 80, 7], [64, 62, 6]]) for (let k = 0; k < l; k++) F.t(x, y + k, mo, k === l - 1 ? 0 : k % 3 ? 3 : 2);
    // huvudet
    const hx = 102, hy = 30 + s;
    F.part(); F.poly([[hx - 9, hy + 1], [hx - 23, hy + 3], [hx - 16, hy + 8], [hx - 22, hy + 15], [hx - 12, hy + 13], [hx - 12, hy + 20], [hx - 4, hy + 12]], fin, { l: 0.15, bev: 0.3 });   // kindfenan
    F.addLine(hx - 8, hy + 4, hx - 21, hy + 4, -0.4); F.addLine(hx - 7, hy + 7, hx - 20, hy + 14, -0.4); F.addLine(hx - 6, hy + 9, hx - 12, hy + 19, -0.4);
    F.part(); F.kedja([[hx - 4, hy + 9, 7], [hx + 10, hy + 18 + s, 5], [hx + 22, hy + 22 + s * 2, 2.6]], sk, { dl: -0.15, f: fj });   // underkäken
    F.kedja([[hx - 2, hy + 13, 4], [hx + 10, hy + 21 + s, 3]], bel, { dl: -0.2, f: bukf });
    F.part({ shadow: false }); F.poly([[hx - 2, hy + 3], [hx + 26, hy + 4], [hx + 24, hy + 20 + s * 2], [hx + 9, hy + 16 + s], [hx - 3, hy + 10]], MUN, { l: -0.45, bev: 0 });   // gapet
    F.kedja([[hx + 3, hy + 12, 1.9], [hx + 14, hy + 15 + s, 1.4], [hx + 25, hy + 12 + s, 0.7]], r5(0xb04a48)); F.pxs(0xd86a5a, hx + 26, hy + 11 + s, hx + 27, hy + 10 + s, hx + 27, hy + 13 + s, hx + 28, hy + 14 + s);
    for (const [x, y, l] of [[9, 16, 4], [15, 18, 5], [21, 20, 4]]) F.cap(hx + x, hy + y + s + (x > 10 ? s : 0), hx + x + 0.5, hy + y + s - l, 1.3, 0.3, BONE, { dl: -0.2 });
    F.part(); F.ell(hx, hy, 15, 10.5, sk, { f: fj, rot: 0.1 }); F.kedja([[hx + 6, hy - 1, 9], [hx + 18, hy + 1, 6.6], [hx + 27, hy + 3, 3.6]], sk, { f: fj });   // skallen och nosen
    F.pxs(K, hx + 27, hy + 1, hx + 28, hy + 1); F.px(hx + 26, hy, sk[0]); F.addLine(hx + 2, hy + 6, hx + 28, hy + 7, -0.5);
    F.part({ shadow: false });   // huggtänderna
    for (const [x, l, r] of [[25, 9, 1.8], [18, 4, 1.1], [12, 6, 1.3], [6, 3, 1]]) F.cap(hx + x, hy + 6, hx + x - 0.5, hy + 6 + l, r, 0.3, BONE);
    F.px(hx + 25, hy + 16, 0x9ad860); F.px(hx + 25, hy + 19 + s, 0x9ad860);                                               // gift
    // ögat under ett tungt bryn
    F.pxs(K, hx - 1, hy - 5, hx, hy - 5, hx + 1, hy - 5, hx - 1, hy - 4, hx + 2, hy - 4, hx + 3, hy - 4, hx + 4, hy - 4, hx - 1, hy - 3, hx + 1, hy - 3, hx + 4, hy - 3, hx + 5, hy - 3, hx, hy - 2, hx + 1, hy - 2, hx + 2, hy - 2, hx + 3, hy - 2, hx + 4, hy - 2, hx + 5, hy - 2);
    F.px(hx, hy - 4, 0xfff0a0); F.px(hx + 1, hy - 4, 0xffd040); F.px(hx, hy - 3, 0xffd040); F.px(hx + 2, hy - 3, 0xffa030); F.px(hx + 3, hy - 3, 0xe86020);
    F.part(); F.kedja([[hx - 7, hy - 8, 3.2], [hx + 3, hy - 6, 2.8], [hx + 10, hy - 3, 2]], sk, { dl: 0.15 });
    // hornen, bakåtböjda
    F.part(); F.kedja([[hx - 10, hy - 2, 2.8], [hx - 20, hy - 7, 1.9], [hx - 28, hy - 6, 0.5]], BONE, { dl: -0.25 });
    F.part(); F.kedja([[hx - 8, hy - 7, 3.2], [hx - 18, hy - 15, 2.2], [hx - 27, hy - 17, 0.6]], BONE); F.adds(-0.4, hx - 12, hy - 10, hx - 16, hy - 13, hx - 20, hy - 15);
    // främre öglan
    F.part(); for (let i = 0; i < 4; i++) F.cap(62 + i * 9, 106 + s, 59 + i * 9, 98 + s - (i % 2) * 2, 2.2, 0.4, fin, { dl: i % 2 ? -0.1 : 0.15 });
    F.part(); F.kedja([[50, 127, 9], [64, 113 + s, 10.5], [88, 113 + s, 10.5], [102, 127, 8.5]], sk, { f: fj, dl: 0.05 });
    // vattenringar där kroppen bryter ytan
    F.part({ line: false, shadow: false });
    for (const [x, w] of [[10, 13], [45, 13], [66, 26], [108, 9], [52, 12], [101, 11]]) { F.ell(x, 125.5, w, 2.2, vat, { flat: 0.9, dl: -0.35 }); for (let k = -w + 2; k < w - 2; k += 3) F.px(x + k, 124 + ((k + 99) % 2), 0x9ab4a4); }
    for (const [x, y] of [[30, 120], [84, 127], [118, 121], [22, 127]]) F.pxs(0x9ab4a4, x, y, x + 1, y, x + 2, y, x + 4, y);
    F.pxs(0x9ab4a4, 96, 60 + s * 4, 50, 108 + s * 5, 118, 110 + s * 3);                                                   // droppar
  } },
};
const ARKh = (x, y) => window.ARK.hash(Math.floor(x / 5), y, 3) < 0.14;
