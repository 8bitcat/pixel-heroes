// Himlaruinernas monster, skulpterade med form.js i samma stil som Ängsmarkens: mässing och ärg, blek marmor,
// kristallsken och himmelsblått. De tittar åt höger, mot hjältarna. Två bilder per monster (f = 0/1).
import { brus, strimma } from './form.js';
import { K, VIT, r5, r6, BONE, MUN, klor, fjadervinge } from './odjur.js';

const MASS = r6(0x9a7430, { cool: 295, warm: 50, lite: 0.5 }), JARN = r5(0x4a4a58, { cool: 262 }), ARG = r5(0x5a9a8a, { cool: 220 }), KRI = r5(0x6cd8d0, { mid: 2, cool: 235, warm: 170 }), MARM = r6(0xbab2a2, { cool: 262, mid: 2 }), MOSS = r5(0x66803e);
const SKEN = [0xf0fffa, 0x9af0e8, 0x4ac0c0];
// kugghjul med tänder och nav
const kugg = (F, x, y, r, R = MASS, v = 0) => { for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4 + v; F.cap(x, y, x + Math.cos(an) * (r + 1.4), y + Math.sin(an) * (r + 1.4), 1, 0.9, R, { dl: -0.2 }); } F.ell(x, y, r, r, R); F.ell(x, y, r * 0.45, r * 0.45, JARN, { dl: -0.2 }); };
const nit = (F, ...p) => { for (let i = 0; i < p.length; i += 2) { F.add(p[i], p[i + 1], 0.5); F.add(p[i] + 1, p[i + 1] + 1, -0.4); } };

export const HIMMEL = {
  // ---------------------------------------------------------------- Urverksväktaren: mässingsriddare med kugghjul i lederna, glödande visir och hillebard
  sentinel: { w: 60, h: 82, face: [31, 17], draw(F, f) {
    const s = f ? 1 : 0, hy = 16 + s;
    // nyckeln i ryggen
    F.part(); F.cap(20, 38 + s, 10, 36 + s, 1.3, 1.3, JARN); if (s) { F.rect(4, 30 + s, 3, 13, MASS, { rund: 'x' }); F.rect(7, 35 + s, 3, 3, MASS, { l: 0.2 }); } else { F.ell(7, 36, 5, 6, MASS); F.ell(7, 36, 2.4, 3.2, JARN, { dl: -0.6 }); }
    // bakre armen
    F.part(); F.kedja([[19, 33 + s, 3.8], [14, 43 + s, 3.1]], MASS, { dl: -0.25 }); kugg(F, 14, 44 + s, 2.6, MASS, s * 0.4); F.kedja([[14, 46 + s, 2.8], [15, 55 + s, 2.6]], JARN, { dl: -0.1 }); F.ell(15, 57 + s, 3.4, 3.2, MASS, { dl: -0.25 });
    // benen med knäkugg
    for (const [x, x1, d, v] of [[25, 23, -0.25, 0], [35, 37, 0, 0.4]]) { F.part(); F.kedja([[x, 54, 4.8], [x1, 64, 3.6]], JARN, { dl: d }); F.kedja([[x1, 68, 4.2], [x1, 75, 4]], MASS, { dl: d, f: strimma(0.25, 3, 5, true) }); F.poly([[x1 - 5, 76], [x1 + 4, 76], [x1 + 9, 80], [x1 + 9, 82], [x1 - 5, 82]], MASS, { l: 0.15 + d, bev: 0.3 }); F.part(); kugg(F, x1, 65, 3.4, MASS, v + s * 0.4); }
    // höftskört av plåtar
    F.part(); for (const [x, l] of [[19, 9], [25, 11], [31, 12], [37, 10]]) F.poly([[x, 49], [x + 6, 49], [x + 5, 49 + l], [x + 3, 51 + l], [x + 1, 49 + l]], MASS, { l: x > 30 ? 0 : 0.15, bev: 0.3 });
    // bålen: bröstplåt med fönster in mot verket
    F.part(); F.ell(30, 40 + s * 0.5, 11.5, 13, MASS, { f: brus(0.12, 4, 2, 2) }); F.rect(19, 48, 23, 3, JARN, { rund: 'y' }); nit(F, 22, 31 + s, 38, 31 + s, 21, 45, 39, 45, 30, 29 + s);
    F.ell(30, 40 + s, 6, 6, JARN, { dl: -0.5 }); kugg(F, 28, 41 + s, 2.6, MASS, s * 0.4); kugg(F, 33, 38 + s, 1.8, ARG, -s * 0.4); F.px(30, 40 + s, SKEN[1]); F.px(31, 42 + s, SKEN[2]); F.addLine(23, 34 + s, 37, 34 + s, 0.3);
    for (const [x, y, l] of [[21, 36, 6], [38, 44, 5], [25, 47, 3]]) for (let k = 0; k < l; k++) F.t(x, y + k, ARG, k % 3 ? 3 : 2);                                    // ärg som runnit
    // axelplåtar
    F.part(); F.ell(18, 31 + s, 6.5, 5.4, MASS, { dl: -0.1 }); F.cap(15, 27 + s, 12, 22 + s, 1.6, 0.3, JARN);
    // hjälmen: visir med ett lysande öga, kam
    F.part(); F.rect(27, hy + 7, 7, 4, JARN, { rund: 'x' });
    F.part(); F.ell(31, hy, 8.4, 8.8, MASS); F.ell(33, hy + 5, 6.4, 4, MASS, { dl: -0.1 });
    F.poly([[27, hy - 2], [40, hy - 1], [40, hy + 3], [28, hy + 2]], JARN, { l: -0.7, bev: 0 }); F.pxs(SKEN[0], 35 + s, hy); F.pxs(SKEN[1], 34 + s, hy, 36 + s, hy, 35 + s, hy + 1); F.pxs(SKEN[2], 33 + s, hy, 37 + s, hy + 1, 34 + s, hy + 1);
    for (const x of [32, 35, 38]) { F.px(x, hy + 5, K); F.px(x, hy + 7, K); } F.addLine(26, hy - 3, 40, hy - 2, 0.35); F.addLine(27, hy + 3, 40, hy + 4, -0.4); nit(F, 26, hy + 1, 26, hy + 5);
    F.part({ shadow: false }); F.poly([[24, hy - 6], [30, hy - 15], [38, hy - 8], [34, hy - 8], [30, hy - 11], [27, hy - 6]], r5(0x9a3a3a), { l: 0.15, bev: 0.3 }); F.addLine(27, hy - 8, 30, hy - 13, -0.3);
    // hillebarden och främre armen
    const ax = 51, ay = 48 - s;
    F.part({ shadow: false }); F.rect(ax, 8 - s, 2, 73, r5(0x6a5038), { rund: 'x' });
    F.poly([[ax + 2, 12 - s], [ax + 8, 9 - s], [ax + 9, 18 - s], [ax + 6, 25 - s], [ax + 2, 22 - s]], JARN, { l: 0.45, bev: 0.4 }); F.poly([[ax, 14 - s], [ax - 5, 16 - s], [ax, 20 - s]], JARN, { l: 0.1, bev: 0.3 });
    F.cap(ax + 1, 8 - s, ax + 1, -1 - s, 1.5, 0.3, JARN, { dl: 0.3 }); F.rect(ax - 1, 22 - s, 4, 2, MASS, { l: 0.3 }); F.pxs(VIT, ax + 8, 11 - s, ax + 8, 13 - s); F.pxs(ARG[2], ax + 4, 20 - s, ax + 5, 16 - s);
    F.part(); F.kedja([[41, 33 + s, 4], [46, 42, 3.2]], MASS); F.part(); kugg(F, 46, 43, 2.8, MASS, s * 0.4); F.part(); F.kedja([[47, 44, 2.8], [ax, ay, 2.8]], JARN); F.ell(ax + 1, ay, 3.6, 3.4, MASS); for (const y of [-1, 1]) F.add(ax + 2, ay + y, -0.4);
    F.part(); F.ell(41, 31 + s, 7, 5.8, MASS); F.cap(44, 27 + s, 47, 22 + s, 1.7, 0.3, JARN); nit(F, 38, 30 + s, 43, 33 + s);
    F.pxs(SKEN[1], 8, 22 - s * 3, 56, 34 + s * 2); F.pxs(0xd8d0c0, 13, 28 - s * 2, 12, 25 - s * 3);                                                               // ånga
  } },
  // ---------------------------------------------------------------- Himmelsrockan: svävande rocka med lysande mönster, hornfenor och piskande kristallgadd
  ray: { w: 86, h: 56, face: [61, 27], draw(F, f) {
    const sk = r6(0x3a5a98, { cool: 268, warm: 185 }), bel = r5(0xd4d8cc, { mid: 1, cool: 250 }), s = f ? 1 : 0;
    const mon = (x, y) => brus(0.2, 3, 3, 2)(x, y);
    // bortre vingen
    F.part(); F.poly([[32, 24], [58, 22], [52, 6 + s * 6], [40, 0 + s * 8], [30, 10 + s * 5]], sk, { l: -0.25, bev: 0.25, f: mon }); F.addLine(46, 21, 41, 5 + s * 7, -0.3);
    // svansen med kristallgadd
    F.part(); F.kedja([[32, 27, 3.4], [18, 30, 1.8], [8, 26 + s * 3, 1]], sk, { dl: -0.1 }); F.poly([[8, 23 + s * 3], [1, 21 + s * 3], [5, 27 + s * 3], [2, 32 + s * 3], [9, 28 + s * 3]], KRI, { l: 0.3, bev: 0.4 }); F.px(4, 24 + s * 3, SKEN[0]);
    for (const x of [24, 18, 13]) F.cap(x, 28, x - 1, 24, 1.1, 0.3, KRI, { dl: 0.1 });
    // kroppen: platt, med ljus buk
    F.part(); F.ell(47, 27, 17, 7.4, sk, { f: mon }); F.ell(49, 31, 13, 3.4, bel, { dl: -0.15 }); for (const x of [44, 48, 52]) F.addLine(x, 30, x - 1, 33, -0.45);
    // huvudet med hornfenor, öga och gap
    F.part(); F.kedja([[60, 30, 3.2], [69, 34, 2], [74, 32, 0.6]], sk, { dl: -0.2 });
    F.part(); F.ell(60, 27, 7, 5.6, sk, { f: mon }); F.poly([[61, 29], [68, 29], [66, 32.5], [62, 32.5]], MUN, { l: -0.5, bev: 0 }); F.pxs(VIT, 62, 29, 64, 29, 66, 29);
    F.part(); F.kedja([[61, 23, 3.2], [70, 20, 2], [76, 22, 0.6]], sk, { dl: 0.1 });
    F.pxs(K, 58, 24, 59, 24, 60, 25, 61, 25, 62, 25, 58, 25, 59, 26, 60, 26, 61, 26); F.px(59, 25, SKEN[0]); F.px(60, 25, SKEN[1]); F.px(61, 25, SKEN[2]); F.addLine(56, 22, 63, 24, -0.6);
    // närmre vingen: sveper nedåt, med lysande mönster
    F.part(); F.poly([[28, 27], [60, 28], [57, 42 - s * 5], [45, 54 - s * 9], [30, 50 - s * 8], [20, 36 - s * 2]], sk, { l: 0.15, bev: 0.3, f: mon });
    F.addLine(34, 30, 56, 31, 0.3); F.addLine(42, 30, 40, 46 - s * 8, -0.3); F.addLine(50, 30, 47, 43 - s * 6, -0.25);
    for (const [x, y] of [[36, 33], [44, 36], [50, 33], [38, 40], [45, 42], [31, 37]]) { const yy = y - Math.round(s * (y - 28) * 0.4); F.px(x, yy, SKEN[1]); F.px(x + 1, yy, SKEN[2]); F.add(x, yy - 1, 0.3); F.add(x - 1, yy, 0.3); }
    for (const [x, y] of [[40, 23], [47, 22], [53, 24], [34, 25]]) { F.px(x, y, SKEN[1]); F.px(x + 1, y, SKEN[2]); }
    F.pxs(SKEN[0], 2, 16 + s * 4, 12, 20 + s * 2); F.pxs(SKEN[2], 6, 36 - s * 2, 78, 14 + s * 3);
  } },
  // ---------------------------------------------------------------- Den unga gripen: örnhuvud och vingar, lejonkropp, klor och piskande svans
  griffin: { w: 88, h: 72, face: [64, 23], draw(F, f) {
    const pals = r6(0xb08a4c, { cool: 300, warm: 50 }), fja = r6(0xd8d0b8, { mid: 1, cool: 262 }), brun = r5(0x7c5a3c, { cool: 285 }), sot = r5(0x3e3030), nab = r5(0xd8a838, { cool: 15 }), u = f ? 1 : 0;
    const har = (x, y) => strimma(0.3, 7, 3)(x, y), dun = (x, y) => (((x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 && y % 3 === 2) ? -0.45 : 0) + brus(0.1, 3)(x, y);
    // bortre vingen
    F.part(); if (u) fjadervinge(F, 46, 34, 24, 17, -0.25, 1, brun, sot, { dl: -0.3, len: 13, n: 8 }); else fjadervinge(F, 46, 32, 50, 2, -0.9, 0.5, brun, sot, { dl: -0.3, len: 15, n: 8 });
    // svansen med tofs
    F.part(); F.kedja([[25, 41, 2.6], [13, 46, 1.9], [6, 41 - u * 2, 1.5]], pals, { dl: -0.1 }); F.ell(5, 37 - u * 2, 3.4, 4.2, sot, { dl: 0.2, f: brus(0.4, 2) }); F.cap(5, 34 - u * 2, 4, 30 - u * 2, 1.4, 0.3, sot, { dl: 0.2 });
    // bortre benen
    F.part(); F.kedja([[31, 46, 3.6], [36, 55, 2.6], [34, 62, 2.2]], pals, { dl: -0.35, f: har }); F.ell(36, 64, 3.6, 2, pals, { dl: -0.35 });
    F.kedja([[56, 44, 2.6], [63, 51, 1.8], [62, 57, 1.4]], nab, { dl: -0.35 }); klor(F, 62, 58, [[4, 2], [1, 4], [-2, 3]], sot, 1, { dl: -0.1 });
    // kroppen
    F.part(); F.ell(39, 41, 15.5, 9.4, pals, { rot: -0.1, f: har }); F.ell(40, 47, 11, 3, pals, { dl: -0.35 });
    // närmre bakbenet
    F.part(); F.ell(28, 45, 7.4, 8.4, pals, { f: har }); F.kedja([[26, 51, 3.6], [30, 59, 2.8], [28, 65, 2.4]], pals, { f: har }); F.ell(31, 67, 4.4, 2.2, pals); klor(F, 33, 68, [[3, 0], [2, 2], [0, 2]], BONE, 0.9);
    // bröstet och halsen: fjäderskrud
    F.part(); F.ell(53, 37, 9.5, 10.5, fja, { f: dun }); F.kedja([[55, 32, 7.2], [61, 25, 6.2]], fja, { f: dun });
    for (const [x, y] of [[47, 44], [51, 46], [56, 45], [59, 42]]) F.cap(x, y, x - 0.5, y + 4, 1.6, 0.4, fja, { dl: -0.2 });
    // närmre frambenet: örnklo
    F.part(); F.kedja([[51, 45, 3], [58, 53, 2], [57, 60, 1.6]], nab); klor(F, 57, 61, [[5, 2], [2, 5], [-2, 4], [-3, 1]], sot, 1.1);
    // huvudet
    const hx = 63, hy = 22;
    F.part(); for (const [dx, dy] of [[-8, -6], [-9, -2], [-6, -9]]) F.cap(hx - 3, hy - 2, hx - 3 + dx, hy - 2 + dy, 1.8, 0.4, fja, { dl: -0.2 });                  // örontofsar
    F.part(); F.ell(hx, hy, 7.2, 6.6, fja, { f: brus(0.1, 3) });
    F.pxs(K, hx, hy - 3, hx + 1, hy - 3, hx + 2, hy - 2, hx + 3, hy - 2, hx + 4, hy - 1, hx, hy - 2, hx, hy - 1, hx + 1, hy, hx + 2, hy, hx + 3, hy); F.px(hx + 1, hy - 2, 0xfff0a0); F.px(hx + 1, hy - 1, 0xffb030); F.px(hx + 2, hy - 1, K); F.px(hx + 3, hy - 1, 0xe86020);
    F.addLine(hx - 2, hy - 5, hx + 5, hy - 3, -0.75); F.addLine(hx - 2, hy - 6, hx + 4, hy - 5, 0.2);
    F.part(); F.kedja([[hx + 5, hy + 4, 2], [hx + 10, hy + 6 + u, 1.1], [hx + 12, hy + 7 + u, 0.4]], nab, { dl: -0.25 }); F.pxs(0xb04a48, hx + 6, hy + 4, hx + 7, hy + 4, hx + 8, hy + 5);
    F.part(); F.kedja([[hx + 5, hy, 3.3], [hx + 11, hy + 1, 2.5], [hx + 14, hy + 4, 1.3], [hx + 13, hy + 7, 0.4]], nab); F.px(hx + 9, hy, K); F.addLine(hx + 5, hy + 2, hx + 12, hy + 3, -0.4);
    // närmre vingen
    F.part(); if (u) fjadervinge(F, 42, 36, 12, 28, -0.15, 1, brun, sot, { len: 17, n: 9, r: 3, r0: 4 }); else fjadervinge(F, 42, 34, 20, 4, -0.45, 0.9, brun, sot, { len: 19, n: 9, r: 3, r0: 4 });
  } },
  // ---------------------------------------------------------------- Stjärnanden: svävande stjärna av kristall med bistert ansikte, gloria och kretsande skärvor
  sprite: { w: 46, h: 54, face: [23, 25], draw(F, f) {
    const gul = r6(0xc89838, { cool: 300, warm: 58 }), ljus = r5(0xf4e6a8, { mid: 2, warm: 58, cool: 35 }), s = f ? 1 : 0, cx = 23, cy = 25;
    const strale = (a, len, w, R = gul) => { const c = Math.cos(a), sn = Math.sin(a), px = -sn * w, py = c * w, tx = cx + c * len, ty = cy + sn * len; F.poly([[cx + px, cy + py], [tx, ty], [cx, cy]], R, { l: 0.55, bev: 0 }); F.poly([[cx - px, cy - py], [tx, ty], [cx, cy]], R, { l: -0.15, bev: 0 }); };
    // glorian bakom
    F.part({ shadow: false, line: false }); for (let a = 0; a < 40; a++) { const an = a * Math.PI / 20, x = cx + Math.cos(an) * 17, y = cy - 3 + Math.sin(an) * 5 + Math.cos(an) * (s ? 2 : -2); if (Math.sin(an) < 0.2) F.px(x, y, a % 3 ? 0xf4e6a8 : 0xfff8e0); }
    // strålarna: långa uppåt och nedåt, kortare åt sidorna och snett
    F.part(); for (const [a, l, w] of [[Math.PI * 0.25, 13, 3.4], [Math.PI * 0.75, 13, 3.4], [-Math.PI * 0.25, 13, 3.4], [-Math.PI * 0.75, 13, 3.4]]) strale(a + (s ? 0.12 : 0), l, w);
    F.part(); strale(-Math.PI / 2, 24, 4.4); strale(Math.PI / 2, 27, 4.4); strale(0, 20, 4.2); strale(Math.PI, 20, 4.2);
    // kärnan med ansiktet
    F.part(); F.ell(cx, cy, 9, 9, ljus, { dl: -0.05 }); F.ell(cx - 1, cy - 1, 6, 6, ljus, { dl: 0.2 });
    F.pxs(K, cx - 6, cy - 4, cx - 5, cy - 4, cx - 4, cy - 3, cx - 3, cy - 3, cx - 2, cy - 2, cx - 6, cy - 3, cx - 6, cy - 2, cx - 5, cy - 1, cx - 4, cy - 1, cx - 3, cy - 1, cx - 2, cy - 1, cx - 6, cy - 5, cx - 7, cy - 5);
    F.pxs(K, cx + 6, cy - 4, cx + 5, cy - 4, cx + 4, cy - 3, cx + 3, cy - 3, cx + 2, cy - 2, cx + 6, cy - 3, cx + 6, cy - 2, cx + 5, cy - 1, cx + 4, cy - 1, cx + 3, cy - 1, cx + 2, cy - 1, cx + 6, cy - 5, cx + 7, cy - 5);
    F.pxs(0xffffff, cx - 5, cy - 3, cx + 5, cy - 3); F.pxs(0x6cd8f0, cx - 5, cy - 2, cx - 4, cy - 2, cx + 5, cy - 2, cx + 4, cy - 2); F.pxs(0x2a8ab0, cx - 3, cy - 2, cx + 3, cy - 2);
    for (let x = cx - 4; x <= cx + 4; x++) { F.px(x, cy + 3, K); F.px(x, cy + 4, (x - cx) % 2 ? K : VIT); } F.pxs(K, cx - 5, cy + 2, cx + 5, cy + 2, cx - 3, cy + 5, cx - 1, cy + 5, cx + 1, cy + 5, cx + 3, cy + 5);
    F.pxs(0xffffff, cx - 3, cy - 6, cx - 2, cy - 7, cx - 4, cy - 5);
    // glorian framför och kretsande skärvor
    F.part({ shadow: false, line: false }); for (let a = 0; a < 40; a++) { const an = a * Math.PI / 20, x = cx + Math.cos(an) * 17, y = cy - 3 + Math.sin(an) * 5 + Math.cos(an) * (s ? 2 : -2); if (Math.sin(an) >= 0.2) F.px(x, y, a % 3 ? 0xf4e6a8 : 0xfff8e0); }
    for (const [x, y] of s ? [[6, 10], [40, 42], [38, 8]] : [[4, 40], [41, 12], [9, 46]]) { F.part(); F.poly([[x, y - 3], [x + 2.5, y], [x, y + 3.5], [x - 2.5, y]], KRI, { l: 0.3, bev: 0.4 }); }
    F.pxs(0xfff8e0, 12, 4 + s * 3, 36, 48 - s * 3, 2, 26, 44, 24 + s * 2);
  } },
  // ---------------------------------------------------------------- Himmelskolossen (boss): urgammal stenjätte av marmorblock med guldinlägg, kristallhjärta och lysande visir
  colossus: { w: 136, h: 140, boss: true, face: [70, 26], draw(F, f) {
    const s = f ? 1 : 0, ink = r5(0x1e2230), GULD = r6(0xc8a040, { cool: 300, warm: 55 });
    const mur = (seed) => (x, y) => (((y + seed * 3) % 11 === 0) ? -0.4 : (((x + (Math.floor((y + seed * 3) / 11) % 2) * 8 + seed * 5) % 16 === 0) ? -0.3 : 0)) + brus(0.14, seed, 3, 2)(x, y);
    const spricka = (pts) => { for (let i = 0; i < pts.length - 1; i++) { F.addLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], -0.6); F.addLine(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], 0.2); } };
    const ranka = (x, y, l) => { for (let k = 0; k < l; k++) F.t(x + Math.round(Math.sin(k / 3 + x)), y + k, MOSS, k === l - 1 ? 0 : k % 3 ? 3 : 2); };
    // glorian: en bruten guldring bakom huvudet
    F.part({ shadow: false }); for (let a = 0; a < 64; a++) { if (a > 12 && a < 20) continue; const an = a * Math.PI / 32; F.ell(70 + Math.cos(an) * 26, 24 + Math.sin(an) * 22, 1.6, 1.6, GULD, { dl: Math.sin(an) > 0 ? -0.2 : 0.1 }); }
    // bakre armen: hänger, med väldig näve
    F.part(); F.kedja([[32, 58, 10.5], [24, 80, 9.5], [24, 97 - s, 10.5]], MARM, { f: mur(1), dl: -0.2 }); F.rect(14, 84 - s, 20, 4, GULD, { rund: 'x', dl: -0.2 });
    F.part(); F.ell(24, 106 - s, 12.5, 11.5, MARM, { f: mur(2), dl: -0.2, flat: 0.3 }); for (const x of [17, 23, 29]) F.addLine(x, 108 - s, x, 117 - s, -0.5);
    // benen
    for (const [x, x1, d, sd] of [[54, 51, -0.2, 3], [84, 88, 0, 4]]) {
      F.part(); F.kedja([[x, 96, 12.5], [x1, 118, 11]], MARM, { f: mur(sd), dl: d }); F.poly([[x1 - 14, 124], [x1 + 12, 124], [x1 + 18, 132], [x1 + 18, 138], [x1 - 14, 138]], MARM, { l: 0.25 + d, bev: 0.3, f: mur(sd + 4) });
      F.part(); F.ell(x1 + 1, 108, 8, 7, GULD, { dl: d }); F.ell(x1 + 1, 108, 3.6, 3.2, KRI, { dl: 0.1 }); F.rect(x1 - 13, 121, 27, 3, GULD, { rund: 'y', dl: d });
    }
    // höften: bälte med hängande plåt
    F.part(); F.poly([[46, 82], [94, 82], [90, 98], [50, 98]], MARM, { l: 0.1, bev: 0.3, f: mur(5) }); F.rect(45, 80, 50, 5, GULD, { rund: 'y' });
    F.poly([[60, 85], [80, 85], [78, 108], [70, 114], [62, 108]], GULD, { l: 0.2, bev: 0.35 }); F.poly([[66, 92], [74, 92], [70, 104]], KRI, { l: 0.3, bev: 0.4 }); for (const y of [90, 108]) F.addLine(62, y, 78, y, -0.3);
    // bålen
    F.part(); F.ell(70, 62, 28, 24, MARM, { f: mur(6), flat: 0.35 }); F.ell(70, 46, 30, 11, MARM, { f: mur(7), flat: 0.3, dl: 0.05 });
    spricka([[50, 50], [55, 58], [52, 66], [57, 74]]); spricka([[88, 68], [84, 74], [87, 80]]);
    F.rect(44, 73, 52, 3, GULD, { rund: 'y', dl: -0.1 }); for (let x = 48; x < 94; x += 6) F.px(x, 74, GULD[4]);
    // kristallhjärtat i en guldinfattning
    F.ell(70, 58, 10.5, 10.5, GULD); F.ell(70, 58, 8, 8, ink, { dl: -0.4 });
    F.poly([[70, 51], [76, 58], [70, 65], [64, 58]], KRI, { l: 0.5, bev: 0 }); F.poly([[70, 51], [76, 58], [70, 58]], KRI, { l: 0.15, bev: 0 }); F.poly([[70, 58], [76, 58], [70, 65]], KRI, { l: -0.25, bev: 0 }); F.poly([[64, 58], [70, 58], [70, 65]], KRI, { l: 0.1, bev: 0 });
    F.pxs(SKEN[0], 67, 56, 68, 55, 68 + s, 57); F.pxs(SKEN[1], 62, 54 - s, 78, 62 + s, 70, 49 - s, 70, 67 + s, 61, 62, 79, 54);
    for (const an of [0.4, 1.2, 2, 2.75, 3.5, 4.3, 5.1, 5.9]) { F.px(70 + Math.cos(an) * 9.5, 58 + Math.sin(an) * 9.5, GULD[0]); }
    // axlarna: väldiga plåtar med guldkant, mossa och rankor
    F.part(); F.ell(36, 46, 15.5, 12.5, MARM, { f: mur(8), flat: 0.2 }); F.clip = (x, y) => y > 52; F.ell(36, 46, 15.5, 12.5, GULD, { dl: -0.1 }); F.clip = null; F.addLine(22, 52, 50, 52, -0.5);
    F.ell(31, 36, 9, 2.6, MOSS, { f: brus(0.6, 5) }); ranka(24, 40, 12); ranka(30, 38, 8); ranka(44, 56, 9); spricka([[40, 38], [44, 44], [42, 50]]);
    F.part(); F.ell(104, 46, 15.5, 12.5, MARM, { f: mur(9), flat: 0.2, dl: -0.05 }); F.clip = (x, y) => y > 52; F.ell(104, 46, 15.5, 12.5, GULD, { dl: -0.15 }); F.clip = null; F.addLine(90, 52, 118, 52, -0.5);
    F.ell(110, 36, 7, 2.2, MOSS, { f: brus(0.6, 6) }); ranka(114, 40, 10); ranka(98, 56, 7); F.poly([[112, 34], [120, 38], [116, 42], [113, 38]], ink, { l: 0.2, bev: 0 });                // avslaget hörn
    // huvudet: hjälm som ett tempel, visir med ett vandrande öga
    F.part(); F.rect(62, 36, 16, 6, MARM, { rund: 'x', dl: -0.25 });
    F.part(); F.poly([[55, 12], [85, 12], [89, 33], [81, 40], [59, 40], [51, 33]], MARM, { l: 0.3, bev: 0.35, f: mur(10) });
    F.poly([[55, 22], [86, 22], [87, 29], [54, 29]], ink, { l: -0.5, bev: 0 }); const ex = 70 + s * 5;
    F.pxs(SKEN[0], ex, 25, ex + 1, 25, ex, 26); F.pxs(SKEN[1], ex - 1, 25, ex + 2, 25, ex + 1, 26, ex, 24, ex - 1, 26, ex + 1, 24); F.pxs(SKEN[2], ex - 2, 25, ex + 3, 25, ex + 2, 26, ex - 2, 26, ex, 27, ex + 1, 27, ex + 3, 26, ex - 3, 26);
    F.rect(53, 19, 35, 3, GULD, { rund: 'y' }); F.rect(53, 29, 35, 2, GULD, { rund: 'y', dl: -0.15 }); for (const x of [60, 66, 72, 78]) F.rect(x, 32, 3, 7, ink, { l: 0, bev: 0 });
    F.rect(68, 12, 5, 8, GULD, { l: 0.3 }); spricka([[80, 13], [83, 18]]); spricka([[57, 31], [56, 37]]);
    F.part(); F.poly([[53, 13], [70, 1], [87, 13]], MARM, { l: 0.45, bev: 0.3 }); F.poly([[60, 12], [70, 5], [80, 12]], GULD, { l: 0.1, bev: 0.3 }); F.rect(52, 11, 36, 2, GULD, { l: 0.3 });
    // främre armen: höjd näve med avbruten underarm och svävande block
    F.part(); F.kedja([[106, 58, 10.5], [116, 74, 9.5]], MARM, { f: mur(11) }); F.rect(106, 78, 20, 4, GULD, { rund: 'x' });
    F.poly([[108, 82], [112, 86], [116, 83], [120, 87], [124, 82]], ink, { l: 0.2, bev: 0 }); F.pxs(SKEN[1], 113, 87 + s, 118, 89 - s + 1, 116, 91 + s);
    F.part(); F.kedja([[117, 92 + s * 2, 9], [116, 100 + s * 2, 9.5]], MARM, { f: mur(12) }); F.part(); F.ell(116, 112 + s * 2, 13, 12, MARM, { f: mur(13), flat: 0.3 }); for (const x of [109, 115, 121]) F.addLine(x, 114 + s * 2, x, 123 + s * 2, -0.5);
    F.rect(105, 103 + s * 2, 22, 3, GULD, { rund: 'x' });
    // svävande stenbitar och ljus
    for (const [x, y, r] of [[8, 60 - s * 2, 3], [128, 62 + s * 2, 2.6], [12, 26 + s, 2.2], [126, 20 - s, 2.8]]) { F.part(); F.poly([[x - r, y - r * 0.6], [x + r * 0.6, y - r], [x + r, y + r * 0.4], [x - r * 0.3, y + r]], MARM, { l: 0.25, bev: 0.35 }); }
    F.pxs(SKEN[1], 6, 46 + s * 2, 130, 44 - s * 2, 100, 8 + s); F.pxs(SKEN[0], 40, 8 - s + 1, 96, 130);
  } },
};
void BONE; void strimma;
