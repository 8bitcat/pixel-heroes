// Vrakkustens monster, skulpterade med form.js i samma stil som Ängsmarkens: rost, havstulpaner, vått tyg och
// djuphavsfärger. De tittar åt höger, mot hjältarna. Två bilder per monster (f = 0/1).
import { brus, strimma } from './form.js';
import { K, VIT, r5, r6, BONE, WOOD, RUST, STEEL, ROPE, MUN, teeth, oga, klor, fjadervinge, tentakel, blixt } from './odjur.js';

const HAVT = r5(0x9c9c8c, { mid: 1, cool: 250 }), GULT = r5(0xd8b040, { mid: 1, cool: 20 }), TANG = r5(0x4a7050, { cool: 200 }), SKUM = r5(0xe2eae0, { mid: 1, cool: 215 });
const tulpan = (F, x, y, r) => { F.ell(x, y, r, r * 0.8, HAVT); F.px(x, y, K); if (r > 2) F.px(x + 1, y, 0x4a4048); };
const tangrem = (F, x, y, l, s = 0) => { for (let k = 0; k < l; k++) F.t(x + Math.round(Math.sin(k / 2 + x) * 1) + (k > l / 2 ? s : 0), y + k, TANG, k === l - 1 ? 0 : k % 3 ? 3 : 2); };

export const KUST = {
  // ---------------------------------------------------------------- Rostkrabban: taggigt skal med rost och havstulpaner, en väldig klo
  crab: { w: 74, h: 50, face: [48, 21], draw(F, f) {
    const sh = r6(0x9c4a36, { cool: 285, warm: 30 }), vito = r5(0xe8dcb0, { mid: 1 }), und = r5(0xc8a888, { cool: 300 }), s = f ? 1 : 0;
    const rost = (x, y) => brus(0.35, 4, 2, 2)(x, y) + brus(0.15, 5)(x, y);
    // bortre benen
    F.part(); for (const [x, k] of [[15, -1.2], [23, -0.6], [31, 0.2]]) F.kedja([[x, 31, 2.2], [x + k * 5 - 1, 36 - (s && x === 23 ? 1 : 0), 1.8], [x + k * 8 - 2, 47, 0.6]], sh, { dl: -0.45 });
    // bortre klon, mindre
    F.part(); F.kedja([[46, 33, 3], [56, 37, 2.8]], sh, { dl: -0.3 }); F.ell(61, 38, 4.8, 3.6, sh, { dl: -0.25, rot: 0.2 });
    F.cap(63, 36, 70, 35 - s, 1.8, 0.5, sh, { dl: -0.3 }); F.cap(63, 40, 70, 40 + s, 1.6, 0.5, sh, { dl: -0.4 }); F.pxs(BONE[2], 66, 37, 68, 37, 67, 39);
    // skalet
    F.part(); F.ell(29, 27, 23, 12, sh, { f: rost }); F.ell(31, 35, 19, 4.5, und, { dl: -0.3 });
    for (const [x0, y0, x1, y1] of [[9, 26, 20, 19], [22, 17, 36, 17], [38, 18, 48, 24]]) F.addLine(x0, y0, x1, y1, 0.25);
    for (const [x, y0, y1] of [[16, 21, 33], [28, 18, 36], [39, 20, 34]]) for (let y = y0; y < y1; y++) F.add(x + Math.round(Math.sin(y / 3 + x)), y, -0.35);
    for (const [x, y] of [[20, 30], [33, 27], [12, 32], [43, 30]]) { F.add(x, y, -0.5); F.add(x + 1, y, -0.5); F.add(x, y + 1, -0.4); }   // rostgropar
    for (let i = 0; i < 6; i++) { const x = 9 + i * 7.6, top = 27 - 12 * Math.sqrt(Math.max(0, 1 - ((x - 29) / 23) ** 2)); F.cap(x, top + 2, x - 1.5, top - 4 - (i % 2) * 2, 1.9, 0.3, sh, { dl: i % 2 ? -0.1 : 0.2 }); }   // taggar
    tulpan(F, 18, 23, 2.6); tulpan(F, 26, 20, 2.2); tulpan(F, 11, 29, 2); tulpan(F, 35, 24, 2.4); tulpan(F, 23, 28, 1.8);
    tangrem(F, 7, 30, 7, s); tangrem(F, 13, 33, 5);
    // närmre benen: ledade och spetsiga
    for (const [x, k, l] of [[13, -1.4, s], [21, -0.8, 1 - s], [30, 0, s], [38, 0.7, 1 - s]]) { F.part(); F.kedja([[x, 34, 2.9], [x + k * 5, 38 - l, 2.2], [x + k * 7 + 1, 48, 0.6]], sh); F.add(x + k * 5, 37 - l, 0.35); F.add(x + k * 6, 42, -0.3); }
    // ansiktet: mundelar och ögon på stjälkar
    F.part(); F.ell(47, 28, 7.2, 6, sh, { dl: -0.12, f: rost });
    F.poly([[44, 28], [53, 28], [52, 33.5], [45, 33.5]], MUN, { l: -0.5, bev: 0 }); F.cap(45, 28, 47, 33, 1.1, 0.5, und); F.cap(52, 28, 50, 33, 1.1, 0.5, und, { dl: -0.2 }); F.pxs(VIT, 48, 29, 49, 30, 48, 31);
    F.part({ shadow: false });
    for (const [x, y, d] of [[44, 22, -s], [51, 23, s]]) { F.cap(x, y, x + 1, y - 7 + d, 1, 0.8, sh); F.ell(x + 1, y - 9 + d, 2.6, 2.6, vito); F.pxs(K, x + 2, y - 9 + d, x + 3, y - 9 + d, x + 2, y - 10 + d); F.px(x, y - 10 + d, VIT); F.px(x + 1, y - 7 + d, 0xb83a30); F.px(x, y - 7 + d, 0xb83a30); }
    // den stora klon: lyft, med sågtandade käftar
    const cy = 17 - s;
    F.part(); F.kedja([[50, 31, 4], [59, 28, 4.2], [61, cy + 3, 4.4]], sh, { f: rost });
    F.part(); F.kedja([[59, cy - 6, 4], [61, cy - 12 - s, 2.8], [67 - s, cy - 15, 0.7]], sh, { dl: 0.05 });                // den rörliga käften
    F.part(); F.ell(61, cy, 7.6, 6.6, sh, { rot: -0.6, f: rost }); F.kedja([[65, cy - 3, 3.8], [70, cy - 7, 2.6], [71, cy - 13, 0.7]], sh);
    F.pxs(BONE[1], 66, cy - 8, 67, cy - 10, 68, cy - 12); F.pxs(BONE[2], 63, cy - 10 - s, 64, cy - 12 - s); F.addLine(57, cy + 2, 64, cy + 4, -0.4); tulpan(F, 59, cy + 1, 1.8); F.px(58, cy - 3, sh[0]); F.px(59, cy - 4, sh[0]);
  } },
  // ---------------------------------------------------------------- Den drunknade sjömannen: uppsvälld gast i trasig tröja, krok, träben och rostig sabel
  sailor: { w: 54, h: 74, face: [29, 17], draw(F, f) {
    const hud = r6(0x7c9c94, { cool: 235, warm: 110 }), tyg = r5(0x3a4660, { cool: 265 }), vit = r5(0xb4b8a8, { mid: 1, cool: 250 }), byx = r5(0x5c5244, { cool: 270 }), hatt = r5(0x35323e), rod = r5(0x8a3a38), b = f ? 1 : 0;
    const hx = 28, hy = 16 + b, sken = [0xf0fff0, 0x9af0e0, 0x3ab8b0];
    // bakre armen med krok
    F.part(); F.kedja([[19, 32 + b, 3.6], [13, 40 + b, 3], [11, 47 + b, 2.3]], tyg, { dl: -0.25 }); F.rect(8, 47 + b, 6, 3, WOOD, { l: 0, bev: 0.3 });
    F.kedja([[11, 50 + b, 1.2], [9, 55 + b, 1.2], [12, 58 + b, 1], [15, 55 + b, 0.5]], STEEL, { dl: -0.1 }); F.px(15, 54 + b, VIT);
    // benen: träben och ett ben i trasiga byxor
    F.part(); F.kedja([[21, 51, 3.8], [20, 59, 3.1]], byx, { dl: -0.25 }); F.rect(19, 59, 3, 12, WOOD, { rund: 'x', dl: -0.1 }); F.rect(18, 70, 5, 2, STEEL, { l: 0 }); F.pxs(byx[4], 18, 62, 22, 61, 20, 63);
    F.part(); F.kedja([[29, 51, 4.2], [31, 60, 3.3], [30, 67, 2.4]], byx, { f: strimma(0.3, 3, 4, true) }); for (const x of [27, 30, 33]) F.cap(x, 64, x + (x - 30) * 0.3, 68 + (x % 2) * 2, 1.4, 0.4, byx, { dl: -0.2 });
    F.kedja([[30, 66, 1.8], [30, 70, 1.6]], hud, { dl: -0.2 }); F.ell(33, 71, 4.6, 1.9, hud); F.pxs(BONE[2], 36, 72, 34, 73, 32, 73);
    // bålen: randig tröja med reva där revbenen syns
    F.part(); F.ell(25, 40 + b * 0.5, 9.6, 12, vit, { f: brus(0.15, 3) }); F.clip = (x, y) => ((y + 100) % 5) < 2; F.ell(25, 40 + b * 0.5, 9.6, 12, tyg, { dl: 0.1 }); F.clip = null;
    F.poly([[25, 37], [33, 36], [33, 45], [26, 46]], MUN, { l: -0.6, bev: 0 }); for (const y of [38, 41, 44]) { F.cap(26, y + 1, 32, y, 0.7, 0.7, BONE, { dl: -0.1 }); }
    F.rect(15, 49, 20, 3, r5(0x5a3e30), { rund: 'y', dl: -0.1 }); F.rect(26, 48, 4, 5, STEEL, { l: 0.3 }); F.px(27, 50, K); F.px(28, 50, K);
    for (const x of [16, 19, 23, 33]) F.cap(x, 51, x + (x % 2 ? 1 : -1), 55 + (x % 3), 1.5, 0.4, vit, { dl: -0.3 });
    tangrem(F, 18, 30 + b, 12, b); tangrem(F, 21, 30 + b, 7); tangrem(F, 33, 31 + b, 9, b); tulpan(F, 20, 44, 1.8); tulpan(F, 30, 33 + b, 1.6);
    // huvudet: uppsvällt, ett lysande öga och en tom håla, gapande käke
    F.part(); F.ell(hx, hy, 8.2, 8.2, hud); F.ell(hx + 2, hy + 6, 6.2, 4.2, hud, { dl: -0.1 });
    oga(F, hx - 1, hy - 2, sken); F.addLine(hx - 2, hy - 4, hx + 4, hy - 2, -0.6); F.pxs(K, hx + 6, hy - 1, hx + 7, hy - 1, hx + 6, hy, hx + 7, hy); F.pxs(K, hx + 5, hy + 2);
    F.poly([[hx - 1, hy + 4], [hx + 8, hy + 4.5], [hx + 7, hy + 9 + b], [hx, hy + 8.5 + b]], MUN, { l: -0.6, bev: 0 }); teeth(F, hx, hx + 7, hy + 4, false); F.pxs(VIT, hx + 2, hy + 8 + b, hx + 5, hy + 8 + b); F.px(hx + 3, hy + 6, sken[2]);
    tulpan(F, hx - 5, hy + 2, 1.7); F.adds(-0.4, hx - 3, hy + 5, hx - 2, hy + 6, hx - 6, hy - 2); F.px(hx + 1, hy + 10 + b, 0x9ad0d0); F.px(hx + 1, hy + 13 + b * 2, 0x9ad0d0);
    // huvudduk och trasig trekantshatt
    F.part(); F.rect(hx - 8, hy - 6, 16, 3, rod, { rund: 'x' }); F.kedja([[hx - 8, hy - 4, 1.4], [hx - 12, hy, 1], [hx - 12, hy + 4, 0.5]], rod, { dl: -0.2 });
    F.part(); F.ell(hx, hy - 8, 13.5, 3.2, hatt, { rot: -0.1 }); F.kedja([[hx - 2, hy - 10, 7], [hx, hy - 14, 4.6]], hatt, { f: brus(0.3, 8, 2, 2) });
    F.pxs(K, hx + 11, hy - 9, hx + 12, hy - 9, hx - 12, hy - 7); F.addLine(hx - 8, hy - 10, hx + 8, hy - 11, 0.4); F.pxs(BONE[0], hx, hy - 12, hx + 1, hy - 12, hx + 2, hy - 12, hx + 1, hy - 13, hx + 1, hy - 11); F.pxs(BONE[2], hx, hy - 10, hx + 2, hy - 10);
    tangrem(F, hx - 10, hy - 7, 6, b);
    // främre armen med rostig sabel
    const ax = 45, ay = 31 - b * 2;
    F.part({ shadow: false }); F.poly([[ax - 1.5, ay - 2], [ax + 3, ay - 2.5], [ax + 8, ay - 17], [ax + 7, ay - 28], [ax + 2, ay - 16]], STEEL, { l: 0.25, bev: 0.4, f: (x, y) => brus(0.3, 5, 2, 2)(x, y) }); for (const [x, y] of [[2, -8], [4, -14], [5, -21], [3, -5]]) F.ell(ax + x, ay + y, 1.6, 1.3, RUST, { dl: -0.1 });
    F.pxs(K, ax + 2, ay - 11, ax + 7, ay - 19); F.pxs(VIT, ax + 7, ay - 26, ax + 7, ay - 25, ax + 7, ay - 22); F.rect(ax - 3, ay - 3, 8, 2, STEEL, { l: 0.2 });
    F.part(); F.kedja([[31, 32 + b, 3.8], [38, 36, 3.1], [ax, ay, 2.6]], tyg); for (const x of [35, 38, 41]) F.cap(x, 37 - (x - 35) * 0.6, x, 41 - (x - 35) * 0.5 + (x % 2), 1.3, 0.4, tyg, { dl: -0.2 });
    F.ell(ax, ay, 2.7, 2.7, hud, { dl: 0.1 }); F.pxs(hud[4], ax - 1, ay + 1, ax + 1, ay + 1);
  } },
  // ---------------------------------------------------------------- Stormmåsen: jättemås med krokig näbb, rödkantat öga, klor och gnistor i fjädrarna
  gull: { w: 66, h: 54, face: [46, 27], draw(F, f) {
    const vit = r6(0xc4c8c4, { mid: 1, cool: 245 }), gra = r5(0x6e7684, { cool: 255 }), sot = r5(0x383842), nab = r5(0xd8a838, { cool: 15 }), u = f ? 1 : 0;
    // bortre vingen
    F.part(); if (u) fjadervinge(F, 34, 27, 17, 15, -0.25, 1, gra, sot, { dl: -0.3, len: 9, n: 6 }); else fjadervinge(F, 34, 26, 38, 4, -0.9, 0.5, gra, sot, { dl: -0.3, len: 11, n: 6 });
    // stjärten
    F.part(); for (const [dx, dy, d] of [[-13, -4, 0], [-14, 0, -0.15], [-12, 4, -0.3]]) F.cap(20, 32, 20 + dx, 32 + dy, 2.6, 0.6, d ? gra : sot, { dl: d });
    // benen med klor
    F.part(); for (const [x, d] of [[28, -0.2], [33, 0]]) { F.kedja([[x, 37, 1.3], [x + 2, 43, 1], [x + 3, 46, 0.8]], nab, { dl: d - 0.1 }); klor(F, x + 3, 46, [[3, 2], [1, 4], [-2, 3]], sot, 0.8); }
    // kroppen
    F.part(); F.ell(31, 31, 13.5, 8.2, vit, { rot: -0.15, f: brus(0.12, 3, 2, 1) }); F.ell(26, 28, 9, 4, gra, { rot: -0.2, dl: 0.05 });
    for (const [x, y] of [[36, 35], [32, 37], [40, 33], [28, 36]]) { F.add(x, y, -0.35); F.add(x + 1, y + 1, -0.35); }
    // huvudet
    F.part(); F.kedja([[39, 29, 6], [45, 26, 6.2]], vit); F.ell(46, 26, 6.4, 6.2, vit);
    for (const [dx, dy] of [[-7, -5], [-8, -2], [-6, -7]]) F.cap(43, 24, 43 + dx, 24 + dy, 1.6, 0.4, vit, { dl: -0.2 });                                    // rufsig nacke
    F.pxs(0xb83a30, 46, 23, 47, 23, 48, 24, 49, 25, 46, 26, 47, 26, 48, 26, 45, 24, 45, 25); F.pxs(GULT[0], 46, 24, 47, 25); F.pxs(GULT[1], 46, 25, 48, 25); F.px(47, 24, K);
    F.addLine(43, 21, 50, 23, -0.75); F.addLine(43, 20, 49, 21, 0.2);
    // näbben: krokig, öppen
    F.part(); F.kedja([[50, 29, 2], [57, 32 + u, 1.2], [60, 33 + u, 0.5]], nab, { dl: -0.25 }); F.pxs(0xb04a48, 52, 29, 53, 29, 54, 30, 55, 30);
    F.part(); F.kedja([[50, 25, 3], [57, 26, 2.3], [61, 28, 1.4], [61, 31, 0.5]], nab); F.px(60, 30, 0xa83a28); F.px(59, 29, 0xa83a28); F.px(55, 25, K); F.addLine(50, 27, 59, 28, -0.4);
    // närmre vingen
    F.part(); if (u) fjadervinge(F, 31, 28, 8, 22, -0.15, 1, gra, sot, { len: 12 }); else fjadervinge(F, 30, 26, 13, 5, -0.45, 0.9, gra, sot, { len: 14 });
    // gnistor
    if (u) { blixt(F, [[8, 8], [11, 11], [9, 13], [13, 16]]); F.pxs(0xffe060, 52, 12, 58, 40, 4, 44); } else { blixt(F, [[40, 6], [43, 9], [41, 11], [45, 14]]); F.pxs(0xffe060, 6, 26, 56, 14, 22, 46); }
  } },
  // ---------------------------------------------------------------- Gniståln: uppringlad muräna med nåltänder, ryggfena och gnistrande fläckar
  eel: { w: 76, h: 56, face: [59, 19], draw(F, f) {
    const sk = r6(0x2f5a78, { cool: 262, warm: 170 }), bel = r5(0xc8c088, { cool: 280 }), fin = r5(0x3a8a94, { cool: 240 }), s = f ? 1 : 0;
    const pr = (x, y) => brus(0.25, 3, 2, 2)(x, y), bukf = (x, y) => (y % 3 === 0 ? -0.4 : 0);
    const path = [[11, 47, 5.5], [25, 50, 6.5], [39, 48, 7], [48, 41, 7], [44, 31, 6.8], [47, 22 + s, 6.8], [56, 18 + s, 7]];
    const nrm = path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l, dx / l, dy / l]; });
    // stjärten med fena
    F.part(); for (const [dx, dy] of [[-4, -5], [0, -6], [4, -4]]) F.cap(8, 31 - s, 8 + dx, 31 - s + dy, 1.6, 0.4, fin, { dl: -0.1 });
    F.kedja([[11, 47, 5.2], [5, 39 + s, 3.4], [8, 31 - s, 1.4]], sk, { dl: -0.2, f: pr });
    // ryggfenan: taggar längs ryggen
    F.part();
    for (let i = 0; i < path.length - 1; i++) for (const t of [0.1, 0.6]) { const p = path[i], q = path[i + 1], x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, r = p[2] + (q[2] - p[2]) * t, n = nrm[i]; F.cap(x + n[0] * r * 0.6, y + n[1] * r * 0.6, x + n[0] * (r + 6) - n[2] * 4, y + n[1] * (r + 6) - n[3] * 4 - (t > 0.5 ? s : 0), 2.5, 0.4, fin, { dl: t > 0.5 ? -0.1 : 0.15 }); }
    // kroppen med ljus buk och lysande fläckar
    F.part(); F.kedja(path, sk, { f: pr });
    F.kedja(path.map(([x, y, r], i) => [x - nrm[i][0] * r * 0.5, y - nrm[i][1] * r * 0.5, r * 0.45]), bel, { f: bukf });
    for (let i = 0; i < path.length - 1; i++) for (const t of [0.25, 0.75]) { const p = path[i], q = path[i + 1], x = Math.round(p[0] + (q[0] - p[0]) * t + nrm[i][0] * 2), y = Math.round(p[1] + (q[1] - p[1]) * t + nrm[i][1] * 2); F.px(x, y, s ? 0xfff8c0 : 0xffe060); F.px(x + 1, y, s ? 0xffe060 : 0xc8a030); F.adds(0.35, x, y - 1, x - 1, y, x, y + 1, x + 2, y); }
    // huvudet: gapande käft med nåltänder
    const hx = 59, hy = 17 + s;
    F.part(); F.kedja([[hx - 2, hy + 5, 5], [hx + 6, hy + 9 + s, 3.2], [hx + 13, hy + 11 + s * 2, 1.6]], sk, { dl: -0.15 }); F.kedja([[hx - 1, hy + 8, 2.5], [hx + 6, hy + 11 + s, 1.6]], bel, { dl: -0.2 });
    F.part({ shadow: false }); F.poly([[hx - 1, hy + 2], [hx + 15, hy + 2], [hx + 14, hy + 12 + s * 2], [hx + 5, hy + 10 + s], [hx - 1, hy + 6]], MUN, { l: -0.5, bev: 0 });
    for (const x of [5, 9, 13]) F.cap(hx + x, hy + 10 + s + (x > 8 ? s : 0), hx + x, hy + 7 + s, 0.7, 0.3, BONE, { dl: -0.2 });
    F.part(); F.ell(hx, hy, 8.6, 7, sk, { f: pr }); F.kedja([[hx + 3, hy - 1, 6], [hx + 10, hy, 4.4], [hx + 15, hy + 1, 2.6]], sk, { f: pr });
    F.pxs(K, hx + 15, hy - 1); F.addLine(hx, hy + 4, hx + 15, hy + 4, -0.5);
    F.part({ shadow: false }); for (const [x, l] of [[14, 5], [10, 3], [6, 4], [2, 2]]) F.cap(hx + x, hy + 4, hx + x - 0.4, hy + 4 + l, 0.7, 0.3, BONE);
    F.pxs(K, hx + 1, hy - 4, hx + 2, hy - 4, hx + 3, hy - 3, hx + 4, hy - 3, hx + 5, hy - 2, hx + 1, hy - 3, hx + 1, hy - 2, hx + 2, hy - 1, hx + 3, hy - 1, hx + 4, hy - 1, hx + 5, hy - 1);
    F.px(hx + 2, hy - 3, 0xfffff0); F.px(hx + 2, hy - 2, 0xfff080); F.px(hx + 3, hy - 2, 0xffe060); F.px(hx + 4, hy - 2, 0xc8a030);
    F.addLine(hx - 1, hy - 6, hx + 6, hy - 4, -0.6); F.addLine(hx - 1, hy - 7, hx + 5, hy - 6, 0.25);
    for (const x of [-6, -4, -2]) F.addLine(hx + x, hy - 1, hx + x - 1, hy + 4, -0.5);                                    // gälar
    F.part(); for (const [dx, dy] of [[-5, -6], [-1, -8], [3, -6]]) F.cap(hx - 3, hy - 5, hx - 3 + dx, hy - 5 + dy - s, 1.8, 0.4, fin, { dl: 0.1 });   // nackkam
    // gnistorna
    if (s) { blixt(F, [[30, 36], [34, 32], [32, 29], [37, 25]]); blixt(F, [[66, 34], [69, 37], [67, 40], [72, 43]], 0xffe060); F.pxs(0xfff8c0, 20, 38, 54, 6, 16, 26); }
    else { blixt(F, [[18, 34], [22, 37], [20, 40], [25, 42]]); blixt(F, [[60, 2], [63, 5], [61, 7], [65, 10]], 0xffe060); F.pxs(0xfff8c0, 34, 26, 70, 36, 2, 46); }
  } },
  // ---------------------------------------------------------------- Hamnkraken (boss): jättebläckfisk som reser sig ur bränningarna, åtta armar med sugkoppar
  kraken: { w: 138, h: 134, boss: true, face: [59, 62], draw(F, f) {
    const sk = r6(0x703e62, { cool: 268, warm: 15 }), und = r5(0xe0bcac, { cool: 310, mid: 1 }), dk = r5(0x3a2238), s = f ? 1 : 0;
    const flack = (x, y) => brus(0.28, 4, 3, 3)(x, y) + brus(0.14, 5)(x, y);
    // skum bakom
    F.part({ line: false, shadow: false }); F.ell(69, 124, 67, 8, r5(0x3e6a80, { cool: 240 }), { flat: 0.85, dl: -0.3 }); for (const [x, y, rx, ry] of [[30, 121, 22, 4.5], [69, 119, 30, 5], [110, 121, 22, 4.5]]) F.ell(x, y, rx, ry, SKUM, { flat: 0.6, dl: -0.25, f: brus(0.3, 3, 3, 2) });
    // de bakre, lyfta armarna
    F.part(); tentakel(F, [[42, 88, 8], [22, 78, 7.5], [10, 58, 6.5], [13, 38 - s, 5], [24, 29 - s, 3.4], [31, 35 - s, 1.9], [27, 41 - s, 0.8]], sk, und, { dl: -0.2, sida: -1, f: flack });
    F.part(); tentakel(F, [[96, 88, 8], [116, 76, 7.5], [128, 56, 6.5], [124, 36 + s, 5], [113, 28 + s, 3.4], [107, 34 + s, 1.9], [111, 40 + s, 0.8]], sk, und, { dl: -0.25, sida: 1, f: flack });
    // den brutna masten i en arm
    F.part({ shadow: false }); F.cap(118, 100, 134, 62 + s, 2.2, 1.8, WOOD, { f: strimma(0.4, 3, 5, true) }); F.rect(122, 78 + s, 12, 2, WOOD, { l: 0.1 }); F.poly([[124, 80 + s], [134, 80 + s], [133, 92 + s], [129, 89 + s], [126, 94 + s]], r5(0xb8b098, { mid: 1 }), { l: 0.2, bev: 0.25 }); F.pxs(K, 129, 84 + s, 131, 87 + s);
    F.line(134, 62 + s, 136, 72 + s, ROPE, 0); F.line(136, 72 + s, 134, 80 + s, ROPE, 0);
    // manteln
    F.part(); F.ell(69, 38, 33, 31, sk, { f: flack }); F.ell(69, 66, 27.5, 15, sk, { f: flack, dl: -0.05 });
    for (const [x, y, r] of [[50, 22, 5], [78, 14, 4], [90, 34, 5.5], [60, 40, 3.5], [44, 44, 3], [84, 48, 3], [70, 26, 2.6]]) { F.ell(x, y, r, r * 0.8, sk, { dl: -0.28 }); F.ell(x - 0.5, y - 0.5, r - 1.6, r * 0.8 - 1.4, sk, { dl: -0.05 }); }   // ringfläckar
    for (const [x0, y0, x1, y1] of [[84, 20, 92, 28], [52, 30, 56, 38]]) { F.addLine(x0, y0, x1, y1, -0.6); F.addLine(x0 + 1, y0, x1 + 1, y1, 0.3); }
    tulpan(F, 96, 44, 2.6); tulpan(F, 100, 40, 2); tulpan(F, 42, 34, 2.2); F.pxs(VIT, 50, 13, 51, 12, 52, 12, 53, 11, 48, 16); F.pxs(sk[0], 54, 11, 55, 10, 47, 18, 46, 20);
    // ögonen: liggande pupiller under tunga bryn
    for (const [x, d] of [[55, 1], [84, -1]]) {
      F.poly([[x - 8, 55 - d * 2], [x + 8, 55 + d * 2], [x + 7, 64], [x - 7, 64]], dk, { l: -0.6, bev: 0 });
      F.ell(x, 60.5, 5.6, 3.4, GULT); F.pxs(K, x - 3, 60, x - 2, 60, x - 1, 60, x, 60, x + 1, 60, x + 2, 60, x + 3, 60, x - 1, 61, x, 61, x + 1, 61); F.px(x - 3, 58, VIT); F.px(x - 2, 58, VIT); F.px(x + 4, 62, GULT[3]);
    }
    F.part(); F.kedja([[39, 49, 4.2], [55, 52, 4.4], [66, 58, 3]], sk, { dl: 0.15, f: flack }); F.kedja([[100, 49, 4.2], [84, 52, 4.4], [73, 58, 3]], sk, { dl: 0.02, f: flack });
    // gapet med näbb
    F.part({ shadow: false }); F.poly([[57, 74], [82, 74], [80, 87 + s], [69.5, 92 + s], [59, 87 + s]], MUN, { l: -0.5, bev: 0 });
    F.poly([[62, 74], [77, 74], [69.5, 84]], BONE, { l: 0.2, bev: 0.3 }); F.poly([[64, 90 + s], [75, 90 + s], [69.5, 84 + s]], BONE, { l: -0.1, bev: 0.3 });
    for (const x of [59, 61, 78, 80]) { F.px(x, 75, VIT); F.px(x, 76, 0xc8b898); } F.pxs(0xb04a48, 66, 86 + s, 73, 86 + s);
    // de främre armarna
    F.part(); tentakel(F, [[50, 92, 9], [34, 108, 8], [17, 117, 6.2], [6, 110 + s, 4.2], [7, 101 + s, 2.6], [12, 98 + s, 1.2]], sk, und, { sida: 1, f: flack, dl: -0.08 });
    F.part(); tentakel(F, [[88, 92, 9], [104, 108, 8], [121, 117, 6.2], [132, 110 - s, 4.2], [131, 101 - s, 2.6], [126, 98 - s, 1.2]], sk, und, { sida: -1, f: flack, dl: -0.15 });
    F.part(); tentakel(F, [[62, 96, 8.5], [56, 112, 7.5], [44, 124, 5.6], [34, 122 - s, 3.4], [32, 116 - s, 1.6]], sk, und, { sida: 1, f: flack });
    F.part(); tentakel(F, [[77, 96, 8.5], [84, 112, 7.5], [96, 124, 5.6], [106, 121 + s, 3.4], [108, 115 + s, 1.6]], sk, und, { sida: -1, f: flack, dl: -0.05 });
    // skum och stänk framför
    F.part({ line: false, shadow: false });
    for (const [x, rx] of [[20, 10], [48, 12], [92, 12], [120, 10]]) { F.ell(x, 128, rx, 2.6, SKUM, { flat: 0.5, dl: -0.1, f: brus(0.3, 5, 2, 1) }); }
    for (const [x, y] of [[8, 118], [30, 126], [60, 122], [86, 125], [112, 120], [130, 124], [40, 119 - s * 2], [100, 117 - s * 2]]) F.pxs(0xf2f6ee, x, y, x + 2, y + 1);
  } },
};
void RUST;
