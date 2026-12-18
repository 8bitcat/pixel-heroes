// Sotödemarkens monster, skulpterade med form.js i samma stil som Ängsmarkens: sotsvart och askgrått med glöd i
// sprickorna. De tittar åt höger, mot hjältarna. Två bilder per monster (f = 0/1).
import { brus, strimma } from './form.js';
import { K, VIT, r5, r6, BONE, MUN, teeth, fjall, klor, hudvinge, glod, eld } from './odjur.js';

const HORN = r5(0x8a7c70, { mid: 1, cool: 280 }), OBS = r5(0x2e2830, { lite: 0.5 });
const gloga = (F, x, y) => { F.pxs(K, x, y, x + 1, y, x + 2, y + 1, x + 3, y + 1, x + 4, y + 1, x, y + 1, x + 1, y + 2, x + 2, y + 2, x + 3, y + 2, x + 4, y + 2); F.px(x + 1, y + 1, 0xfff4b0); F.px(x + 2, y + 1, 0xffb030); F.px(x + 3, y + 1, 0xe04a20); };
const gnistor = (F, c, ...p) => F.pxs(c, ...p);

export const SOT = {
  // ---------------------------------------------------------------- Sotdjävulen: behornad smådjävul med fladdermusvingar, glödsprickor och ett eldklot i näven
  imp: { w: 56, h: 56, face: [31, 20], draw(F, f) {
    const sk = r6(0x5a3a40, { cool: 275, warm: 20 }), hin = r5(0x7a3434, { cool: 290 }), s = f ? 1 : 0, hx = 30, hy = 20;
    const mem = (x, y) => brus(0.2, 3, 2, 3)(x, y);
    // vingarna
    F.part({ shadow: false }); if (s) hudvinge(F, [24, 30], [14, 26], [6, 32], [[1, 42], [8, 44], [15, 40]], [22, 36], sk, hin, { f: mem, r: 2 }); else hudvinge(F, [24, 30], [15, 20], [8, 9], [[1, 16], [6, 26], [14, 30]], [22, 36], sk, hin, { f: mem, r: 2 });
    F.part({ shadow: false }); if (s) hudvinge(F, [28, 30], [36, 24], [44, 28], [[50, 38], [44, 41], [38, 38]], [31, 36], sk, hin, { f: mem, r: 1.8, l: -0.2, dl: -0.25 }); else hudvinge(F, [28, 30], [36, 19], [44, 9], [[51, 15], [47, 24], [40, 29]], [31, 36], sk, hin, { f: mem, r: 1.8, l: -0.2, dl: -0.25 });
    // svansen med hulling
    F.part(); F.kedja([[23, 40, 2], [15, 46, 1.6], [10, 43 - s, 1.2], [8, 37 - s, 0.9]], sk, { dl: -0.2 }); F.poly([[5, 37 - s], [8, 31 - s], [11, 37 - s], [8, 36 - s]], sk, { l: 0.2, bev: 0.3 });
    // benen med klövar
    for (const [x, d, k] of [[23, -0.3, s], [29, 0, -s]]) { F.part(); F.kedja([[x, 40, 2.8], [x - 2 + k, 46, 2.1], [x + 1 + k, 51, 1.6]], sk, { dl: d }); F.rect(x - 1 + k, 51, 4, 3, OBS, { l: 0.1 + d }); }
    // bakre armen
    F.part(); F.kedja([[21, 32, 2.4], [16, 37, 1.9], [17, 42, 1.5]], sk, { dl: -0.3 }); klor(F, 17, 43, [[-2, 2], [0, 3], [2, 2]], BONE, 0.7, { dl: -0.3 });
    // kroppen: mager, med glödande sprickor
    F.part(); F.ell(26, 35, 6.4, 7.6, sk); F.ell(27, 32, 5, 4, sk, { dl: 0.1 }); glod(F, [[24, 33], [26, 36], [25, 39]]); glod(F, [[28, 34], [30, 37]]); for (const y of [36, 38, 40]) F.addLine(22, y, 29, y + 1, -0.3);
    // huvudet: stort, med horn, spetsöron och brett flin
    F.part(); F.kedja([[hx - 6, hy - 1, 2.4], [hx - 12, hy - 4, 1.4], [hx - 15, hy - 8, 0.4]], sk, { dl: -0.15 });
    F.part(); F.ell(hx, hy, 9, 8.2, sk); F.ell(hx + 3, hy + 5, 7, 4.2, sk, { dl: -0.05 });
    F.kedja([[hx + 7, hy + 1, 2], [hx + 11, hy + 2.5, 1.2]], sk, { dl: 0.1 }); F.px(hx + 11, hy + 4, K);
    F.addLine(hx - 2, hy - 3, hx + 6, hy - 1, -0.7); F.addLine(hx - 3, hy - 4, hx + 5, hy - 2, 0.25); gloga(F, hx, hy - 1); F.pxs(K, hx + 7, hy, hx + 8, hy); F.px(hx + 7, hy - 1, 0xffb030);
    F.poly([[hx - 2, hy + 4], [hx + 10, hy + 5], [hx + 9, hy + 8 + s], [hx + 3, hy + 9 + s], [hx - 2, hy + 7]], MUN, { l: -0.4, bev: 0 }); teeth(F, hx - 1, hx + 9, hy + 4, false); F.pxs(VIT, hx + 1, hy + 7 + s, hx + 7, hy + 7 + s); F.pxs(0xf8943c, hx + 3, hy + 7, hx + 4, hy + 7, hx + 5, hy + 7);
    glod(F, [[hx - 5, hy - 5], [hx - 3, hy - 2], [hx - 5, hy + 1]]);
    F.part({ shadow: false }); F.kedja([[hx - 4, hy - 6, 2.3], [hx - 7, hy - 12, 1.6], [hx - 4, hy - 17, 0.5]], HORN); F.kedja([[hx + 4, hy - 7, 2.1], [hx + 5, hy - 13, 1.5], [hx + 9, hy - 17, 0.5]], HORN, { dl: -0.2 }); F.adds(-0.4, hx - 6, hy - 9, hx - 7, hy - 12, hx + 5, hy - 10, hx + 5, hy - 13);
    F.part(); F.kedja([[hx + 6, hy - 3, 2.2], [hx + 13, hy - 7, 1.3], [hx + 16, hy - 11, 0.4]], sk);
    // främre armen med eldklotet
    const ax = 44, ay = 36 - s * 2;
    F.part(); F.kedja([[29, 32, 2.6], [37, 37, 2.1], [ax, ay, 1.8]], sk); klor(F, ax, ay, [[3, -2], [3, 1], [1, 3]], BONE, 0.7);
    F.part({ shadow: false, line: false }); eld(F, ax + 3, ay - 7, 4 + s); F.pxs(0xf8943c, ax + 3, ay - 13 - s, ax + 1, ay - 12, ax + 6, ay - 12 - s); F.pxs(0xffd060, ax + 4, ay - 14 - s * 2, ax - 1, ay - 14);
    gnistor(F, 0xffd060, 50, 20 + s * 3, 4, 50 - s * 2, 38, 48 + s); gnistor(F, 0xd9532b, 52, 44 - s * 2, 12, 52);
  } },
  // ---------------------------------------------------------------- Magmagolemen: klippblock som hålls ihop av glödande lava, väldiga nävar
  magma: { w: 74, h: 82, face: [39, 24], draw(F, f) {
    const st = r6(0x4c4248, { cool: 268, lite: 0.5 }), st2 = r6(0x5c4c4a, { cool: 268, lite: 0.5 }), s = f ? 1 : 0;
    const kl = (seed) => (x, y) => brus(0.3, seed, 3, 3)(x, y) + brus(0.14, seed + 1)(x, y);
    const block = (x, y, rx, ry, seed, o = {}) => { const a = Math.sin(seed * 2.3), b = Math.cos(seed * 1.7), tex = kl(seed); F.ell(x, y, rx, ry, o.R || st, { f: (px, py) => tex(px, py) + ((px - x) * a + (py - y) * b < -1 ? 0.22 : 0) + ((px - x) * b - (py - y) * a > rx * 0.45 ? -0.25 : 0), flat: 0.55, dl: (o.dl || 0) - 0.1, rot: o.rot || 0 }); F.addLine(x - rx * 0.5, y - ry * 0.4, x + rx * 0.1, y + ry * 0.5, -0.45); F.addLine(x + rx * 0.3, y - ry * 0.6, x + rx * 0.6, y, -0.35); };
    // bakre armen
    F.part(); block(13, 46 + s, 7, 9, 2, { dl: -0.25 }); glod(F, [[9, 54 + s], [13, 56 + s], [17, 55 + s]]); F.part(); block(10, 66 + s, 9.5, 9, 3, { dl: -0.25 }); for (const x of [5, 9, 13]) F.addLine(x, 70 + s, x, 75 + s, -0.5);
    // benen
    for (const [x, d, sd] of [[26, -0.25, 5], [46, 0, 6]]) { F.part(); block(x, 62, 8.5, 8, sd, { dl: d }); glod(F, [[x - 6, 69], [x - 1, 71], [x + 5, 69]]); F.part(); block(x + (x > 36 ? 2 : -2), 75, 9.5, 6, sd + 2, { dl: d }); }
    // bålen: glödande kärna bakom bröstplattor
    F.part(); F.ell(37, 43, 18, 16, r5(0xd9532b, { mid: 2, warm: 50, cool: 350, dark: 0.6 }), { dl: 0.2 });
    F.pxs(0xffe080, 36, 40, 37, 41, 38, 43, 36, 44, 37, 46, 35, 48); F.pxs(0xf8943c, 35, 41, 38, 40, 39, 44, 36, 47, 38, 48, 34, 44);
    F.part(); block(27, 39, 11.5, 12.5, 7, { rot: -0.25 }); F.part(); block(48, 40, 11, 13, 8, { rot: 0.25, dl: -0.05 }); F.part(); block(37, 55, 15, 6.5, 9, { R: st2 });
    F.part({ shadow: false }); for (const [pts] of [[[[37, 30], [36, 35], [38, 40], [37, 46], [39, 51], [38, 58]]], [[[24, 50], [30, 50], [37, 49], [44, 50], [51, 51]]]]) glod(F, pts);
    // axlarna med obsidiantaggar
    F.part(); block(15, 29, 12.5, 10.5, 11, { R: st2, rot: -0.3 }); F.part(); block(59, 31, 12, 10, 12, { R: st2, dl: -0.08, rot: 0.3 });
    F.part({ shadow: false }); for (const [x, y, dx, dy] of [[12, 24, -4, -8], [18, 22, -1, -9], [24, 24, 2, -6], [54, 23, -1, -7], [60, 22, 3, -9], [65, 26, 5, -6]]) F.cap(x, y, x + dx, y + dy - (x % 2 ? s : 0), 2.2, 0.3, OBS, { dl: x % 3 ? 0.2 : 0 });
    glod(F, [[9, 34], [14, 37], [20, 36], [25, 38]]); glod(F, [[50, 38], [55, 36], [61, 37], [66, 34]]);
    // huvudet: litet, nedsjunket, glödande ögon och käft
    F.part(); block(38, 22 + s, 10, 8.5, 13); F.addLine(30, 19 + s, 46, 20 + s, -0.5); F.addLine(30, 18 + s, 46, 19 + s, 0.25);
    F.poly([[33, 21 + s], [38, 23 + s], [37, 25 + s], [33, 24.5 + s]], MUN, { l: -0.6, bev: 0 }); F.poly([[40, 23 + s], [45, 21 + s], [45, 24.5 + s], [41, 25 + s]], MUN, { l: -0.6, bev: 0 });
    F.pxs(0xffe080, 35, 23 + s, 42, 23 + s); F.pxs(0xf8943c, 34, 23 + s, 36, 24 + s, 43, 23 + s, 41, 24 + s);
    glod(F, [[33, 28 + s], [35, 27 + s], [37, 29 + s], [39, 27 + s], [41, 29 + s], [43, 27 + s], [45, 28 + s]]);
    F.part({ shadow: false }); glod(F, [[36, 14 + s], [38, 17 + s], [37, 19 + s]]);
    // främre armen med näven
    F.part(); block(62, 46 - s, 7.5, 9.5, 14); glod(F, [[58, 54 - s], [62, 56 - s], [67, 54 - s]]); F.part(); block(64, 66 - s, 10, 10, 15, { R: st2 }); for (const x of [59, 63, 67]) F.addLine(x, 70 - s, x, 76 - s, -0.5); glod(F, [[57, 63 - s], [60, 65 - s], [59, 68 - s]]);
    // droppande lava och gnistor
    F.pxs(0xf8943c, 37, 59, 37, 60, 38, 62 + s * 2, 20, 54 + s, 20, 56 + s * 2); gnistor(F, 0xffd060, 6, 14 + s * 2, 68, 12 - s + 2, 50, 6 + s, 28, 8 - s + 2);
  } },
  // ---------------------------------------------------------------- Askskorpionen: pansrad skorpion med stora klor och glödande gadd över ryggen
  scorpion: { w: 80, h: 58, face: [58, 37], draw(F, f) {
    const sh = r6(0x74423a, { cool: 285, warm: 28 }), dk = r5(0x40343a), s = f ? 1 : 0;
    const pl = (x, y) => brus(0.22, 4, 2, 2)(x, y);
    // bortre benen och bortre klon
    F.part(); for (const [x, k] of [[26, -1.2], [34, -0.6], [42, 0.1], [49, 0.6]]) F.kedja([[x, 40, 2], [x + k * 5 - 1, 44 - (s && x === 34 ? 1 : 0), 1.6], [x + k * 8 - 2, 54, 0.5]], sh, { dl: -0.45 });
    F.part(); F.kedja([[59, 36, 2.6], [66, 30, 2.6], [70, 27 + s, 3]], sh, { dl: -0.3 }); F.ell(72, 25 + s, 4.6, 3.6, sh, { dl: -0.25, rot: -0.5 }); F.cap(74, 22 + s, 79, 17 + s, 1.6, 0.4, sh, { dl: -0.3 }); F.cap(75, 26 + s, 79, 22 + s * 2, 1.4, 0.4, sh, { dl: -0.4 });
    // svansen: leder i en båge över ryggen
    const sv = [[19, 39, 5.6], [13, 34, 5.3], [8, 28, 5], [6, 21 - s, 4.7], [7, 14 - s, 4.4], [11, 8 - s, 4.1], [17, 5 - s, 3.8], [24, 4 - s, 3.5], [31, 6 - s, 3.2]];
    sv.forEach(([x, y, r], i) => { F.part(); F.ell(x, y, r, r * 0.92, sh, { f: pl, dl: i % 2 ? -0.05 : 0.05 }); F.add(x - 1, y - r + 1, 0.3); if (i % 2) F.px(x, y + 1, 0xf8943c); });
    F.part(); F.ell(36, 9 - s, 4.4, 4, r5(0xb04a2c, { cool: 300 })); F.part({ shadow: false }); F.kedja([[38, 11 - s, 2.2], [43, 15 - s, 1.5], [44, 21 - s, 0.4]], OBS, { dl: 0.2 }); F.px(44, 22 - s, 0xffe080); F.px(44, 25, 0xf8943c); F.pxs(0xffd060, 36, 9 - s, 37, 9 - s);
    // kroppen: plåtar i rad
    for (const [x, y, rx, ry] of [[24, 40, 7.5, 6.5], [32, 39, 8.5, 7.5], [41, 38, 9.5, 8], [50, 38, 8.5, 7.5]]) { F.part(); F.ell(x, y, rx, ry, sh, { f: pl }); F.addLine(x - rx + 2, y - ry * 0.4, x + rx - 3, y - ry * 0.5, 0.25); glod(F, [[x + rx - 1, y - 3], [x + rx, y], [x + rx - 1, y + 3]]); }
    F.ell(38, 45, 16, 3, dk, { dl: -0.2 });
    for (const [x, y] of [[28, 36], [37, 34], [46, 35]]) { F.cap(x, y, x - 1.5, y - 5, 1.5, 0.3, OBS, { dl: 0.2 }); }
    // närmre benen
    for (const [x, k, l] of [[25, -1.4, s], [33, -0.7, 1 - s], [41, 0, s], [48, 0.7, 1 - s]]) { F.part(); F.kedja([[x, 43, 2.6], [x + k * 5, 46 - l, 2], [x + k * 7 + 1, 56, 0.5]], sh); F.add(x + k * 5, 45 - l, 0.35); }
    // huvudet med ögonklunga och käkar
    F.part(); F.ell(58, 39, 7.4, 6.4, sh, { f: pl }); F.addLine(53, 34, 63, 36, -0.5);
    F.pxs(K, 58, 36, 59, 36, 60, 37, 61, 37, 62, 37, 58, 37, 59, 38, 60, 38, 61, 38); F.pxs(0xffb030, 59, 37, 61, 37); F.px(60, 37, 0xfff4b0); F.pxs(0xe04a20, 56, 35, 64, 38, 55, 38);
    F.poly([[58, 41], [65, 41], [64, 45], [59, 45]], MUN, { l: -0.5, bev: 0 }); F.cap(59, 41, 61, 46, 1.1, 0.4, BONE); F.cap(65, 41, 63, 46, 1.1, 0.4, BONE, { dl: -0.2 });
    // närmre klon: stor och öppen
    F.part(); F.kedja([[60, 42, 3.2], [68, 46, 3.2], [71, 40 - s, 3.6]], sh, { f: pl });
    F.part(); F.kedja([[70, 34 - s, 3.4], [74, 29 - s * 2, 2.4], [79, 27 - s * 2, 0.6]], sh, { dl: 0.05 });
    F.part(); F.ell(72, 38 - s, 5.8, 5.2, sh, { rot: -0.4, f: pl }); F.kedja([[75, 37 - s, 3], [78, 34 - s, 2], [80, 30 - s, 0.6]], sh); F.pxs(BONE[1], 76, 33 - s, 77, 31 - s); F.pxs(BONE[2], 74, 31 - s * 2, 76, 29 - s * 2);
    glod(F, [[68, 40 - s], [70, 42 - s], [73, 42 - s]]);
    gnistor(F, 0xffd060, 48, 14 + s * 2, 30, 22 - s); gnistor(F, 0xd9532b, 52, 20 - s, 2, 44);
  } },
  // ---------------------------------------------------------------- Glöddraken: flygödla med hudvingar, hornkrans och glöd i gapet
  drake: { w: 80, h: 64, face: [61, 23], draw(F, f) {
    const sk = r6(0x9a402e, { cool: 300, warm: 35 }), bel = r5(0xd89a50, { cool: 350 }), hin = r5(0x6e2c34, { cool: 285 }), s = f ? 1 : 0, fj = fjall(0.25);
    const mem = (x, y) => brus(0.2, 3, 2, 4)(x, y), bukf = (x, y) => (y % 3 === 0 ? -0.4 : 0);
    // bortre vingen
    F.part({ shadow: false }); if (s) hudvinge(F, [38, 31], [30, 22], [18, 19], [[4, 20], [8, 29], [18, 33]], [32, 34], sk, hin, { f: mem, l: -0.2, dl: -0.3, r: 2.4 }); else hudvinge(F, [38, 30], [46, 16], [40, 4], [[56, 2], [58, 14], [50, 24]], [34, 34], sk, hin, { f: mem, l: -0.2, dl: -0.3, r: 2.4 });
    // svansen med glödande spets
    F.part(); F.kedja([[26, 38, 5], [14, 42, 3.6], [6, 38 - s, 2.4], [4, 30 - s, 1.4]], sk, { f: fj, dl: -0.1 }); for (const [x, y] of [[20, 37], [12, 37], [6, 33]]) F.cap(x, y, x - 2, y - 4 - s, 1.3, 0.3, OBS, { dl: 0.2 });
    F.part({ shadow: false, line: false }); eld(F, 4, 26 - s, 3);
    // benen: uppdragna, med klor
    for (const [x, d] of [[34, -0.3], [40, 0]]) { F.part(); F.kedja([[x, 42, 3.6], [x + 4, 47, 2.4], [x + 2, 51, 1.6]], sk, { dl: d }); klor(F, x + 2, 52, [[3, 1], [1, 3], [-2, 2]], BONE, 0.9, { dl: d }); }
    // kroppen och halsen
    F.part(); F.ell(36, 37, 12.5, 8.2, sk, { f: fj, rot: -0.15 }); F.kedja([[44, 33, 7], [52, 27, 5.6], [57, 23 + s, 5]], sk, { f: fj });
    F.kedja([[34, 42, 5.5], [44, 38, 4], [52, 31, 2.8], [56, 27 + s, 2.2]], bel, { f: bukf, dl: -0.1 });
    for (const [x, y] of [[30, 29], [36, 28], [42, 27], [48, 23], [52, 20]]) F.cap(x, y + 1, x - 2, y - 4, 1.5, 0.3, OBS, { dl: 0.2 });
    // huvudet
    const hx = 60, hy = 22 + s;
    F.part(); F.kedja([[hx - 1, hy + 5, 3.6], [hx + 7, hy + 9 + s, 2.4], [hx + 13, hy + 10 + s * 2, 1.3]], sk, { dl: -0.15 });
    F.part({ shadow: false }); F.poly([[hx, hy + 2], [hx + 16, hy + 3], [hx + 14, hy + 10 + s * 2], [hx + 6, hy + 8 + s], [hx, hy + 6]], MUN, { l: -0.4, bev: 0 }); F.pxs(0xffd060, hx + 3, hy + 5, hx + 4, hy + 5, hx + 5, hy + 6); F.pxs(0xf8943c, hx + 2, hy + 5, hx + 6, hy + 6, hx + 7, hy + 6, hx + 5, hy + 5);
    for (const x of [6, 10]) F.cap(hx + x, hy + 9 + s + (x > 8 ? s : 0), hx + x, hy + 6 + s, 0.7, 0.3, BONE, { dl: -0.2 });
    F.part(); F.ell(hx, hy, 7.4, 6, sk, { f: fj }); F.kedja([[hx + 4, hy, 4.6], [hx + 11, hy + 1, 3.4], [hx + 16, hy + 2, 2]], sk, { f: fj }); F.px(hx + 16, hy, K); F.addLine(hx + 1, hy + 4, hx + 16, hy + 4, -0.5);
    F.part({ shadow: false }); for (const [x, l] of [[15, 4], [11, 3], [7, 3], [3, 2]]) F.cap(hx + x, hy + 4, hx + x - 0.4, hy + 4 + l, 0.8, 0.3, BONE);
    gloga(F, hx, hy - 3); F.addLine(hx - 2, hy - 5, hx + 5, hy - 3, -0.6); F.addLine(hx - 2, hy - 6, hx + 4, hy - 5, 0.25);
    F.part(); F.kedja([[hx - 5, hy, 1.4], [hx - 11, hy + 1, 0.9], [hx - 14, hy + 3, 0.3]], HORN, { dl: -0.25 }); F.kedja([[hx - 3, hy - 4, 1.7], [hx - 10, hy - 9, 1.1], [hx - 15, hy - 9, 0.3]], HORN);
    // närmre vingen
    F.part({ shadow: false }); if (s) hudvinge(F, [34, 33], [25, 41], [15, 48], [[2, 51], [7, 60], [20, 60]], [31, 42], sk, hin, { f: mem, r: 2.8 }); else hudvinge(F, [34, 31], [24, 18], [26, 4], [[6, 4], [8, 18], [16, 28]], [30, 38], sk, hin, { f: mem, r: 2.8 });
    // glöd ur gapet
    F.pxs(0xffd060, hx + 17, hy + 6 + s, hx + 19, hy + 7 - s + 1); F.pxs(0xf8943c, hx + 18, hy + 8 + s, 2, 22 - s * 2, 7, 21 - s);
  } },
  // ---------------------------------------------------------------- Sotdraken (boss): sotsvart drake med utbredda vingar, glödande bröst och eld i gapet
  dragon: { w: 142, h: 138, boss: true, face: [112, 38], draw(F, f) {
    const sk = r6(0x40363e, { cool: 268, warm: 20, lite: 0.5 }), bel = r6(0x8a3a2c, { cool: 300, warm: 40, mid: 2 }), hin = r5(0x6a2e34, { cool: 285 }), s = f ? 1 : 0, fj = fjall(0.28);
    const mem = (x, y) => brus(0.2, 3, 3, 5)(x, y) + brus(0.1, 4)(x, y);
    const bukf = (x, y) => (y % 5 === 0 ? -0.5 : y % 5 === 1 ? 0.2 : 0);
    // bortre vingen
    F.part({ shadow: false }); hudvinge(F, [62, 62], [70, 34 - s], [84, 8 - s * 2], [[112, 2 - s * 2], [100, 18 - s], [90, 34]], [74, 66], sk, hin, { f: mem, l: -0.25, dl: -0.3, r: 3.2 });
    // svansen: sveper fram längs marken, med taggar
    const sv = [[38, 104, 13], [18, 116, 9.5], [9, 127, 6.5], [22, 133, 4.4], [40, 132, 2.6], [50, 128, 1.2]];
    F.part(); for (const [x, y, dx, dy] of [[30, 98, -3, -8], [20, 106, -5, -7], [11, 116, -6, -5]]) F.cap(x, y, x + dx, y + dy, 2.6, 0.4, OBS, { dl: 0.2 });
    F.part(); F.kedja(sv, sk, { f: fj, dl: -0.1 }); F.poly([[48, 124], [56, 127], [50, 132], [52, 128]], OBS, { l: 0.3, bev: 0.3 });
    // bortre frambenet
    F.part(); F.kedja([[96, 88, 7.5], [106, 108, 5.8], [105, 126, 5]], sk, { f: fj, dl: -0.3 }); F.ell(110, 132, 8.5, 3.4, sk, { dl: -0.3 }); klor(F, 114, 133, [[5, 0], [4, 2], [1, 3]], BONE, 1.4, { dl: -0.3 });
    // bakbenet
    F.part(); F.ell(50, 106, 15, 14, sk, { f: fj, rot: 0.3 }); F.kedja([[46, 116, 6.5], [55, 127, 5.4]], sk, { f: fj }); F.ell(62, 132, 10, 3.8, sk); klor(F, 68, 133, [[6, -1], [5, 2], [2, 3]], BONE, 1.6);
    // kroppen
    F.part(); F.ell(62, 88, 28, 25, sk, { f: fj }); F.ell(80, 78, 19, 19, sk, { f: fj, dl: 0.03 });
    // halsen
    const hals = [[86, 66, 14.5], [96, 50, 11.5], [103, 42 + s, 10]];
    F.part(); for (const [x, y, dx, dy] of [[70, 62, -5, -10], [78, 52, -6, -9], [86, 42, -7, -8], [93, 34, -7, -7]]) F.cap(x, y, x + dx, y + dy - s, 3, 0.4, OBS, { dl: 0.2 });
    F.part(); F.kedja(hals, sk, { f: fj });
    // bröstets och bukens plåtar, med glöd i fogarna
    F.kedja([[100, 50 + s, 5], [96, 66, 8.5], [92, 86, 11], [80, 106, 10]], bel, { f: bukf });
    for (const [x0, x1, y] of [[94, 101, 60], [90, 102, 70], [86, 101, 80], [84, 99, 90], [78, 94, 100], [74, 88, 110]]) { const g = s ? 0xffe080 : 0xf8943c; for (let x = x0; x <= x1; x++) F.px(x, y + Math.round((x - x0) * 0.2), (x + y) % 3 === 0 ? g : (x + y) % 3 === 1 ? 0xf8943c : 0xd9532b); }
    // närmre frambenet med klor
    F.part(); F.kedja([[84, 92, 9], [93, 111, 7], [91, 126, 6]], sk, { f: fj }); F.ell(97, 132, 10, 3.8, sk); klor(F, 103, 133, [[6, -1], [5, 2], [2, 3]], BONE, 1.6); F.ell(84, 90, 9, 8, sk, { f: fj, dl: 0.1 });
    // huvudet
    const hx = 110, hy = 38 + s;
    F.part(); F.kedja([[hx - 4, hy + 10, 7], [hx + 9, hy + 21 + s, 5], [hx + 21, hy + 26 + s * 2, 2.6]], sk, { dl: -0.15, f: fj });   // underkäken
    F.part({ shadow: false }); F.poly([[hx - 2, hy + 3], [hx + 27, hy + 4], [hx + 24, hy + 24 + s * 2], [hx + 9, hy + 19 + s], [hx - 3, hy + 11]], MUN, { l: -0.35, bev: 0 });   // gapet med eld
    eld(F, hx + 6, hy + 11, 5 + s); F.pxs(0xf8943c, hx + 12, hy + 10, hx + 14, hy + 11, hx + 16, hy + 10 + s, hx + 18, hy + 12); F.pxs(0xffd060, hx + 11, hy + 9, hx + 13, hy + 10, hx + 15, hy + 11 + s);
    for (const [x, y, l] of [[11, 19, 4], [20, 23, 5]]) F.cap(hx + x, hy + y + s + (x > 12 ? s : 0), hx + x + 0.5, hy + y + s - l, 1.3, 0.3, BONE, { dl: -0.2 });
    F.part(); F.ell(hx, hy, 14.5, 10.5, sk, { f: fj, rot: 0.1 }); F.kedja([[hx + 6, hy - 1, 9], [hx + 18, hy + 1, 6.8], [hx + 27, hy + 3, 3.8]], sk, { f: fj });   // skallen och nosen
    F.pxs(K, hx + 27, hy + 1, hx + 28, hy + 1); F.addLine(hx + 2, hy + 6, hx + 28, hy + 7, -0.5); F.cap(hx + 24, hy - 1, hx + 25, hy - 5, 1.6, 0.3, HORN);
    F.part({ shadow: false }); for (const [x, l, r] of [[25, 8, 1.8], [16, 5, 1.2], [8, 4, 1.1]]) F.cap(hx + x, hy + 6, hx + x - 0.5, hy + 6 + l, r, 0.3, BONE);
    // ögat under ett tungt bryn
    F.pxs(K, hx - 2, hy - 5, hx - 1, hy - 5, hx, hy - 5, hx + 1, hy - 5, hx - 2, hy - 4, hx + 2, hy - 4, hx + 3, hy - 4, hx + 4, hy - 4, hx - 2, hy - 3, hx + 5, hy - 3, hx + 6, hy - 3, hx - 1, hy - 2, hx + 2, hy - 3, hx, hy - 1, hx + 1, hy - 1, hx + 2, hy - 1, hx + 3, hy - 1, hx + 4, hy - 1, hx + 5, hy - 2, hx + 6, hy - 2, hx - 1, hy - 1);
    F.pxs(0xfff4b0, hx - 1, hy - 4, hx, hy - 4); F.pxs(0xffd040, hx + 1, hy - 4, hx - 1, hy - 3, hx, hy - 3, hx, hy - 2); F.pxs(0xffa030, hx + 1, hy - 3, hx + 3, hy - 3, hx + 1, hy - 2, hx + 3, hy - 2); F.pxs(0xe04a20, hx + 4, hy - 3, hx + 4, hy - 2); F.px(hx + 2, hy - 2, K);
    F.part(); F.kedja([[hx - 7, hy - 8, 3.4], [hx + 3, hy - 6, 3], [hx + 11, hy - 3, 2.1]], sk, { dl: 0.15 });
    // hornen och kindtaggarna
    F.part(); F.kedja([[hx - 10, hy - 1, 2.4], [hx - 21, hy - 5, 1.6], [hx - 30, hy - 3, 0.4]], HORN, { dl: -0.25 }); for (const [dx, dy] of [[-8, 5], [-5, 9]]) F.cap(hx - 8, hy + 6, hx - 8 + dx, hy + 6 + dy, 1.8, 0.4, HORN, { dl: -0.2 });
    F.part(); F.kedja([[hx - 8, hy - 7, 2.8], [hx - 20, hy - 14, 2], [hx - 31, hy - 14, 0.5]], HORN); F.adds(-0.4, hx - 12, hy - 9, hx - 16, hy - 12, hx - 20, hy - 14, hx - 24, hy - 15);
    // glöd i sprickor över kroppen
    glod(F, [[44, 82], [50, 86], [48, 92], [54, 97]]); glod(F, [[60, 70], [66, 74], [64, 80]]); glod(F, [[40, 100], [46, 104], [44, 110]]); glod(F, [[86, 100], [90, 106], [88, 114]]);
    // närmre vingen
    F.part({ shadow: false }); hudvinge(F, [54, 66], [36, 44 + s], [30, 14 + s * 2], [[3, 4 + s * 2], [3, 30 + s], [10, 50], [24, 62]], [44, 80], sk, hin, { f: mem, r: 3.4 });
    // rök och gnistor
    F.pxs(0x6a5a60, hx + 29, hy - 3 - s * 2, hx + 31, hy - 6 - s * 2, hx + 30, hy - 9 - s); gnistor(F, 0xffd060, hx + 29, hy + 9 + s, hx + 31, hy + 13 - s, 130, 70 + s * 3, 8, 96 - s * 2); gnistor(F, 0xf8943c, hx + 30, hy + 11, 126, 84 - s * 2, 28, 88 + s);
  } },
};
void strimma;
