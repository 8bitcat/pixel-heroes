// Vrakkustens stridsbakgrund: disig havshimmel, hav med bränningar och klippor, ett strandat skeppsvrak med bruten
// mast och trasigt segel, klippblock med havstulpaner och en sandstrand med våt kant, tång, snäckor och ett ankare.
// Samma uppbyggnad som angsmark.js.
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { MW, TAU, wrap3, vn, himmel, lager } from './land.js';

const ARK = window.ARK;
const STEN = ramp(0x7e7a78, 6, { cool: 255 }), TRA = ramp(0x7a5c44, 5, { cool: 275 }), MORKT = ramp(0x4e3c34, 5, { cool: 270 }), SEGEL = ramp(0xc4bca0, 5, { mid: 1, cool: 260 });
const TANG = ramp(0x4a7050, 5, { cool: 200 }), HAVT = ramp(0x9c9c8c, 5, { mid: 1, cool: 250 }), SAND = ramp(0xc8b488, 5, { cool: 280 }), REP = ramp(0x9a7c50, 4), JARN = ramp(0x5a5458, 5, { cool: 260 }), INK = ramp(0x1c1a20, 4);
const tulpan = (F, x, y, r) => { F.ell(x, y, r, r * 0.8, HAVT); F.px(Math.round(x), Math.round(y), 0x2a2428); };

function mClouds() {
  return ART.spr('a2moln', MW, 64, (P) => {
    const R = [0xfaf2de, 0xece4d2, 0xd4d6d2, 0xb6c2c8, 0x9aaebc], F = Form(MW, 64);
    for (const [x, y, n, k] of [[50, 38, 6, 1.3], [160, 26, 5, 1.1], [240, 46, 6, 1], [106, 54, 4, 0.6], [206, 58, 3, 0.5], [12, 20, 3, 0.6]]) wrap3((o) => {
      F.clip = (xx, yy) => yy <= y;
      for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), r = (12 - m * 2.6) * k; F.ell(x + o + (i - (n - 1) / 2) * 10 * k, y - r * 0.45, r, r * 0.85, R, { dl: 0.2, f: brus(0.12, 3, 3, 2) }); }
      for (let i = 0; i < n - 1; i++) { const r = 5 * k; F.ell(x + o + (i - (n - 2) / 2) * 11 * k + 3, y - r * 0.2, r + 2, r * 0.7, R, { dl: -0.05 }); }
      F.clip = null;
    });
    F.bake({ into: P, outline: false });
  }, false);
}
function mFar() {
  return ART.spr('a2far', MW, 70, (P) => {
    const H = 70, HOR = 34, B = [0xa6bcc4, 0x94aeba, 0x86a2b0], SJO = [0x86b0b8, 0x6a9cae, 0x5488a2, 0x467a96, 0x3e6e8c, 0x4a8698, 0x62a0a4];
    // uddar och klippor långt ute, med en fyr
    const h1 = (x) => Math.max(0, 15 * Math.exp(-(((x - 226) / 34) ** 2)) + 8 * Math.exp(-(((x - 196) / 14) ** 2)) + 9 * Math.exp(-(((x - 40) / 16) ** 2)) + 5 * Math.exp(-(((x - 66) / 8) ** 2)) + (ARK.hash(Math.floor(x / 3), 0, 4) - 0.5) * 1.6 - 1.5);
    for (let x = 0; x < MW; x++) { const hh = Math.round(h1(x)); for (let y = HOR - hh; y < HOR; y++) P.px(x, y, y - (HOR - hh) < 1 ? B[0] : h1(x + 2) > h1(x - 2) ? (ARK.hash(x, y, 2) < 0.7 ? B[0] : B[1]) : ARK.bayer(x, y) < 0.4 ? B[1] : B[2]); }
    const F = Form(MW, H); wrap3((o) => { const x = 232 + o, top = HOR - Math.round(h1(232)); const S2 = ramp(0xbccad0, 4); F.part({ line: false, shadow: false }); F.rect(x - 2, top - 14, 5, 15, S2, { rund: 'x' }); F.rect(x - 3, top - 17, 7, 3, ramp(0x8a9aa8, 3), { l: 0.1 }); F.rect(x - 1, top - 16, 3, 2, ramp(0xf0e4a8, 3), { l: 0.6, bev: 0 }); F.rect(x - 2, top - 19, 5, 2, ramp(0x7a6a70, 3), { l: 0 }); F.rect(x - 2, top - 8, 5, 2, ramp(0xa86a60, 3), { l: 0.2, bev: 0 }); });
    F.bake({ into: P, outline: false });
    // havet: mörkare utåt, grönare och ljusare mot stranden, med vågkammar
    for (let y = HOR; y < H; y++) for (let x = 0; x < MW; x++) {
      const t = (y - HOR) / (H - HOR), w = Math.sin((x + Math.sin(y * 0.9) * 6) * TAU * (10 - t * 6) + y * 1.7), n = vn(x, y * 6, 24, 31);
      let k = t < 0.06 ? 0 : t < 0.2 ? 1 : t < 0.42 ? 2 : t < 0.62 ? 3 : t < 0.8 ? 4 : t < 0.92 ? 5 : 6;
      if (n > 0.62 && k > 0 && k < 5) k--; else if (ARK.bayer(x, y) < 0.3 && n < 0.35 && k < 4) k++;
      P.px(x, y, SJO[k]);
      if (w > 0.93 - t * 0.12 && ARK.hash(Math.floor(x / (3 + t * 6)), y, 7) < 0.3 + t * 0.3) P.px(x, y, t > 0.45 ? 0xe6eee2 : 0xb4d0d0);
    }
    for (const [x, hh, rw] of [[96, 9, 9], [118, 5, 5], [272, 7, 7]]) wrap3((o) => {   // skär i vattnet med skum omkring
      const by = HOR + 14 + (hh > 6 ? 4 : 0); for (let dx = -rw; dx <= rw; dx++) { const top = Math.round(by - hh * Math.sqrt(1 - (dx / (rw + 0.5)) ** 2) + (ARK.hash(dx, x, 3) - 0.5) * 2); for (let y = top; y <= by; y++) P.px(x + o + dx, y, y === top ? 0x8a9298 : dx < -rw * 0.2 ? 0x6e7680 : 0x565e6c); }
      for (let dx = -rw - 3; dx <= rw + 3; dx++) if (ARK.hash(dx, x, 9) < 0.75) P.px(x + o + dx, by + 1 + (Math.abs(dx) > rw ? 0 : 1), 0xe6eee2);
    });
  }, false);
}
function klippa(F, x, base, w, h, seed) {
  const r = ARK.rng(seed), tx = (xx, yy) => brus(0.22, seed, 3, 2)(xx, yy) + strimma(0.22, seed, 6, true)(xx, yy) + (yy > base - 7 ? -0.3 : 0);
  for (let i = 0; i < 5; i++) { const cx = x + (i / 4 - 0.5) * w * 1.5 + (r() - 0.5) * 4, hh = h * (0.55 + r() * 0.45) * (1 - Math.abs(cx - x) / w * 0.55), rw = w * (0.42 + r() * 0.2); F.part(); F.kedja([[cx, base + 3, rw], [cx + (r() - 0.5) * 4, base - hh * 0.55, rw * 0.9], [cx + (r() - 0.5) * 5, base - hh, rw * 0.6]], STEN, { f: tx, dl: (r() - 0.5) * 0.2 }); F.addLine(cx - 1, base - hh * 0.8, cx + 2, base - hh * 0.3, -0.5); }
  for (let i = 0; i < 6; i++) tulpan(F, x + (r() - 0.5) * w * 1.6, base - 2 - r() * 7, 1.4 + r());
  for (let i = 0; i < 5; i++) { const sx = Math.round(x + (r() - 0.5) * w * 1.6), l = 3 + Math.floor(r() * 5); for (let k = 0; k < l; k++) F.t(sx, base - 8 + k, TANG, k % 3 ? 3 : 2); }
}
function vrak(F, u, base) {
  const plank = (x, y) => ((y - base + 200) % 4 === 0 ? -0.5 : 0) + (ARK.hash(Math.floor(x / 9), Math.floor((y - base + 200) / 4), 3) < 0.25 ? -0.22 : 0) + brus(0.14, 3, 3, 1)(x, y);
  // bortre sidan (syns genom hålet och över relingen)
  F.part({ shadow: false }); F.poly([[u + 36, base - 34], [u + 92, base - 37], [u + 90, base - 26], [u + 36, base - 24]], MORKT, { l: -0.1, bev: 0.2, f: plank });
  // masten, bruten och lutande, med rå och trasigt segel
  F.part({ shadow: false }); F.cap(u + 56, base - 26, u + 66, base - 86, 2.4, 1.7, TRA, { f: strimma(0.35, 4, 6, true) }); F.pxs(TRA[0], u + 66, base - 89, u + 67, base - 88); F.pxs(TRA[3], u + 65, base - 88);
  F.cap(u + 42, base - 66, u + 86, base - 74, 1.5, 1.2, TRA); F.rect(u + 60, base - 73, 6, 3, REP, { l: 0.1 });
  F.part({ shadow: false }); F.poly([[u + 44, base - 65], [u + 84, base - 72], [u + 82, base - 52], [u + 76, base - 43], [u + 71, base - 54], [u + 63, base - 40], [u + 56, base - 52], [u + 49, base - 45]], SEGEL, { l: 0.2, bev: 0.25, f: (x, y) => strimma(0.3, 2, 6, true)(x, y) });
  F.poly([[u + 66, base - 62], [u + 72, base - 63], [u + 70, base - 57]], INK, { l: 0.1, bev: 0 }); F.rect(u + 52, base - 60, 4, 5, INK, { l: 0.1, bev: 0 }); F.addLine(u + 46, base - 62, u + 82, base - 68, -0.3);
  F.line(u + 66, base - 86, u + 128, base - 54, REP, -0.2); F.line(u + 66, base - 86, u + 10, base - 44, REP, -0.2); F.line(u + 44, base - 65, u + 40, base - 34, REP, -0.2); F.line(u + 86, base - 74, u + 90, base - 58, REP, -0.2);
  // skrovet, uppdraget på sanden
  F.part(); F.poly([[u, base + 2], [u + 2, base - 22], [u + 6, base - 42], [u + 32, base - 44], [u + 34, base - 30], [u + 74, base - 27], [u + 94, base - 33], [u + 113, base - 45], [u + 105, base - 16], [u + 90, base + 2]], TRA, { l: 0.15, bev: 0.25, f: plank });
  F.rect(u + 3, base - 46, 31, 3, TRA, { l: 0.45, bev: 0.3 }); F.rect(u + 4, base - 31, 30, 2, MORKT, { l: 0.1, bev: 0.2 });
  for (const x of [9, 17, 25]) { F.rect(u + x, base - 40, 5, 6, INK, { l: -0.3, bev: 0 }); F.rect(u + x + 2, base - 40, 1, 6, TRA, { l: 0, bev: 0 }); F.rect(u + x, base - 37, 5, 1, TRA, { l: 0, bev: 0 }); }
  for (let x = 38; x < 92; x += 7) F.rect(u + x, base - 33 - Math.max(0, (x - 74) * 0.3), 2, 5, TRA, { l: 0.3 });
  F.rect(u + 14, base - 22, 5, 5, INK, { l: -0.3, bev: 0 }); F.rect(u + 82, base - 22, 4, 4, INK, { l: -0.3, bev: 0 });   // kanonportar
  F.poly([[u + 40, base - 19], [u + 64, base - 22], [u + 70, base - 6], [u + 60, base + 1], [u + 44, base - 2]], INK, { l: -0.3, bev: 0 });   // hålet med spant
  for (const x of [45, 51, 57, 63]) F.cap(u + x, base - 20, u + x + 2, base, 1.2, 1.2, TRA, { dl: 0.1 });
  F.pxs(TRA[1], u + 39, base - 18, u + 71, base - 9, u + 66, base - 23); F.pxs(TRA[4], u + 41, base - 21, u + 69, base - 4);
  F.cap(u + 113, base - 46, u + 102, base, 2, 2, MORKT); F.rect(u, base - 44, 3, 46, MORKT, { rund: 'x' });
  F.part({ shadow: false }); F.cap(u + 110, base - 42, u + 132, base - 56, 1.9, 1, TRA);
  // havstulpaner och tång längs botten, sand uppdriven mot skrovet
  for (const x of [8, 20, 31, 76, 86, 96]) tulpan(F, u + x, base - 4 - (x % 5), 1.6 + (x % 3) * 0.4);
  for (const [x, y, l] of [[12, 14, 8], [26, 10, 6], [72, 12, 7], [98, 14, 9], [36, 31, 6], [92, 36, 7]]) for (let k = 0; k < l; k++) F.t(u + x + (k % 4 === 3 ? 1 : 0), base - y + k, TANG, k % 3 ? 3 : 2);
  F.part({ line: false, shadow: false }); for (const [x, rx] of [[14, 20], [58, 16], [96, 18]]) F.ell(u + x, base + 4, rx, 3.6, SAND, { flat: 0.4, dl: -0.1, f: brus(0.15, 4, 2, 1) });
}
function mMid() {
  return ART.spr('a2mid', MW, 110, (P) => {
    const base = 104, F = Form(MW, 110);
    wrap3((o) => {
      klippa(F, 34 + o, base, 20, 44, 5); klippa(F, 66 + o, base + 1, 10, 16, 9); klippa(F, 270 + o, base, 12, 24, 13);
      vrak(F, 118 + o, base);
      // tunna och lårar vid vraket
      F.part(); F.rect(92 + o, base - 9, 9, 11, TRA, { rund: 'x' }); F.rect(92 + o, base - 7, 9, 1, JARN, { l: 0 }); F.rect(92 + o, base - 2, 9, 1, JARN, { l: 0 }); F.ell(96.5 + o, base - 9, 4.4, 1.6, MORKT, { dl: 0.1 });
      F.part(); F.rect(248 + o, base - 8, 11, 10, TRA, { l: 0.25, bev: 0.3, f: (x, y) => (y % 3 === 0 ? -0.3 : 0) }); F.line(248 + o, base - 8, 258 + o, base + 1, MORKT, -0.2);
    });
    F.bake({ into: P, outline: false });
  }, false);
}
// bränningen: en vit skumkant som rör sig fram och tillbaka över den våta sanden
function mSurf() {
  return ART.spr('a2skum', MW, 14, (P) => {
    for (let x = 0; x < MW; x++) {
      const e = Math.round(8 + Math.sin(x * TAU * 5) * 2 + Math.sin(x * TAU * 12 + 1) * 1.2 + Math.sin(x * TAU * 23) * 0.6);
      for (let y = 0; y <= e; y++) { const d = e - y; P.px(x, y, d < 2 ? 0xf2f6ee : d < 4 ? (ARK.hash(x, y, 3) < 0.55 ? 0xe0ece4 : 0xa8d0cc) : d < 7 ? (ARK.bayer(x, y) < 0.5 ? 0x8ec0bc : 0x74b0ae) : 0x68a6a8); }
      P.px(x, e + 1, 0x8a8674); if (ARK.hash(x, 5, 2) < 0.3) P.px(x, e + 2, 0x9a9480);
    }
  }, false);
}
function mGround(gh) {
  return ART.spr('a2gnd:' + gh, MW, gh, (P) => {
    // sand: sval och våt längst bak vid vattnet, varm och torr nära. Vindens ränder i sanden, en rad uppspolad tång,
    // en tidvattenpöl, snäckor, sjöstjärnor, ett halvt begravt ankare, drivved och rep.
    const r = ARK.rng(gh * 3 + 5), idx = new Int8Array(MW * gh);
    const FAR = [0xcdbb92, 0xbba880, 0xa89470, 0x928062, 0x7c6c56, 0x66584a], NEAR = [0xead6a2, 0xd8c28c, 0xc2aa78, 0xa88f64, 0x8c7654, 0x725f47];
    const VAT = [0xb0b4a2, 0x9aa092, 0x8a8f84, 0x787c74], POL = [0x9cc4bc, 0x5e9496, 0x4c8088, 0x40707c];
    const pal = (k, t) => ARK.mix(FAR[k], NEAR[k], Math.round(Math.min(1, Math.max(0, (t - 0.08) / 0.7)) * 4) / 4);
    const vat = (x) => gh * 0.09 + Math.sin(x * TAU * 3 + 1) * 2.5 + Math.sin(x * TAU * 7) * 1.2 + 3;
    const pol = (x, y) => Math.hypot((x - 204) / 26, (y - gh * 0.8) / (gh * 0.055)) + (vn(x, y * 2, 12, 77) - 0.5) * 0.7;
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {
      const t = y / gh, n = vn(x, y * 2.4, 48, 41) * 0.6 + vn(x, y * 2.4, 24, 42) * 0.4, e = vn(x + 3, y * 2.4 + 5, 24, 42) - vn(x - 3, y * 2.4 - 5, 24, 42);
      const v = 0.52 + (n - 0.5) * 0.36 + e * 0.42 + (t - 0.5) * 0.1 + (ARK.hash(x, y, 7) - 0.5) * 0.05, w = vat(x), dp = pol(x, y);
      if (y < w) { idx[y * MW + x] = -1; const st = ARK.hash(Math.floor((x + y * 4) / 11), y, 5); P.px(x, y, VAT[st < 0.12 ? 0 : y > w - 2 ? 3 : n > 0.55 ? 1 : 2]); continue; }
      if (dp < 1) { idx[y * MW + x] = -1; const st = ARK.hash(Math.floor((x + y * 3) / 8), y, 6); P.px(x, y, dp > 0.82 ? POL[3] : st < 0.1 ? POL[0] : dp < 0.5 ? POL[2] : POL[1]); continue; }
      let k = Math.max(1, Math.min(3, Math.floor((1 - v) * 6)));
      if (dp < 1.2) k = 4; else if (y < w + 2) k = 4; else if (y < w + 5 && ARK.bayer(x, y) < 0.5) k = Math.min(4, k + 1);
      else if ((y + Math.round(Math.sin(x * TAU * 4 + y * 0.15) * 3 + vn(x, y, 24, 50) * 6)) % 8 === 0 && ARK.hash(Math.floor(x / 6), y, 8) < 0.62) k = Math.min(4, k + 1);   // vindränder
      idx[y * MW + x] = k; P.px(x, y, pal(k, t));
    }
    const gi = (x, y) => (y < 0 || y >= gh ? -1 : idx[y * MW + ((x % MW) + MW) % MW]);
    for (let i = 0; i < 70; i++) {   // uppspolad tång i en slingrande rad, och småsten
      const x = Math.floor(r() * MW), y = Math.round(gh * 0.2 + Math.sin(x * TAU * 2 + 2) * 4 + (r() - 0.5) * 6); if (gi(x, y) < 0) continue;
      wrap3((o) => { if (i % 4 === 0) { P.px(x + o, y, 0xb4ae9e); P.px(x + o + 1, y, 0x8a867c); P.px(x + o, y + 1, pal(5, 0.2)); } else { P.px(x + o, y, TANG[2 + (i % 2)]); P.px(x + o + 1, y + (i % 3 ? 0 : 1), TANG[3]); if (i % 5 === 0) P.px(x + o + 2, y, TANG[1]); } });
    }
    for (let i = 0; i < 46; i++) {   // snäckor och småsten utspridda, större längre fram
      const x = Math.floor(r() * MW), y = 12 + Math.floor(r() * (gh - 15)), t = y / gh; if (gi(x, y) < 0 || gi(x + 1, y) < 0) continue;
      const col = [0xf2e8d0, 0xe8c8b8, 0xd8d4c8, 0xc8a890][i % 4];
      wrap3((o) => { P.px(x + o, y + 1, pal(5, t)); P.px(x + o + 1, y + 1, pal(4, t)); P.px(x + o, y, col); if (t > 0.4) { P.px(x + o + 1, y, ARK.mul(col, 0.85)); if (i % 3 === 0) P.px(x + o, y - 1, 0xfaf4e4); } });
    }
    for (let i = 0; i < 12; i++) { const x = Math.floor(r() * MW), y = 14 + Math.floor(r() * (gh - 18)); if (gi(x, y) < 0) continue; wrap3((o) => { P.px(x + o, y, pal(5, y / gh)); P.px(x + o + 1, y, 0x4a4038); P.px(x + o - 1, y, pal(0, y / gh)); P.px(x + o, y - 1, pal(0, y / gh)); }); }   // krabbhål
    const F = Form(MW, gh), KOR = ramp(0xc8684e, 5, { cool: 330 });
    const skugga = (x, y, rx, t) => P.ellips(x, y, rx, 2, pal(5, t));
    wrap3((o) => {
      // ankaret, halvt begravt
      let x = 44 + o, y = Math.round(gh * 0.58); skugga(x + 4, y + 9, 14, 0.58);
      F.part(); F.cap(x, y - 12, x + 6, y + 6, 1.6, 1.6, JARN); F.kedja([[x - 6, y + 2, 1.6], [x + 2, y + 8, 1.8], [x + 12, y + 7, 1.8], [x + 16, y, 1.4]], JARN); F.cap(x - 6, y + 2, x - 8, y - 2, 1.6, 0.5, JARN); F.cap(x + 16, y, x + 14, y - 4, 1.6, 0.5, JARN);
      F.cap(x - 5, y - 9, x + 5, y - 12, 1.2, 1.2, JARN, { dl: -0.1 }); F.ell(x - 1, y - 15, 2.6, 2.6, JARN); F.px(x - 1, y - 15, pal(2, 0.5)); F.pxs(0x9a5a44, x + 2, y - 4, x + 3, y, x + 9, y + 8, x - 4, y + 4);
      F.part({ line: false, shadow: false }); F.ell(x + 5, y + 10, 10, 2.4, SAND, { flat: 0.4, dl: 0, f: brus(0.15, 4, 2, 1) });
      // drivved
      x = 232 + o; y = Math.round(gh * 0.3); skugga(x + 2, y + 3, 15, 0.3);
      F.part(); F.cap(x - 12, y + 1, x + 14, y - 2, 2.4, 1.8, ramp(0xa89a84, 5, { cool: 270 }), { f: strimma(0.35, 3, 5) }); F.cap(x + 2, y - 1, x + 7, y - 7, 1.3, 0.6, ramp(0xa89a84, 5, { cool: 270 })); F.pxs(0x4a4038, x - 12, y + 1, x - 4, y);
      // rep i en ring
      x = 118 + o; y = Math.round(gh * 0.9); F.part(); for (let a = 0; a < 12; a++) F.ell(x + Math.cos(a * 0.524) * 6, y + Math.sin(a * 0.524) * 2.6, 1.4, 1.2, REP, { dl: a % 2 ? -0.2 : 0.1 }); F.cap(x + 6, y, x + 14, y + 3, 1.1, 0.8, REP);
      // stenar med havstulpaner
      for (const [sx, yf, rx] of [[150, 0.46, 6], [20, 0.26, 4], [272, 0.72, 7]]) { const sy = Math.round(yf * gh), ry = Math.round(rx * 0.62); skugga(sx + o + 2, sy + ry - 1, rx + 1, yf); F.part(); F.ell(sx + o, sy, rx, ry, STEN, { f: brus(0.22, sx, 2, 2) }); F.ell(sx + o + rx * 0.5, sy + 1, rx * 0.55, ry * 0.7, STEN, { dl: -0.1 }); F.addLine(sx + o - 1, sy - ry + 1, sx + o + 1, sy + ry - 2, -0.55); tulpan(F, sx + o - 2, sy, 1.5); }
      // sjöstjärnor
      for (const [sx, yf, k] of [[84, 0.44, 1], [176, 0.66, 1.3], [262, 0.5, 0.9]]) { const sy = Math.round(yf * gh); F.part(); for (let a = 0; a < 5; a++) F.cap(sx + o, sy, sx + o + Math.cos(a * 1.257 + sx) * 4.4 * k, sy + Math.sin(a * 1.257 + sx) * 3 * k, 1.5 * k, 0.5, KOR); F.px(sx + o, sy, KOR[0]); }
      // en stor snäcka
      x = 100 + o; y = Math.round(gh * 0.7); F.part(); F.ell(x, y, 4, 3, ramp(0xe0c8b0, 5, { mid: 1, cool: 320 })); F.cap(x + 2, y, x + 7, y - 2, 2, 0.5, ramp(0xe0c8b0, 5, { mid: 1, cool: 320 })); F.addLine(x - 2, y - 2, x + 1, y + 2, -0.4); F.addLine(x, y - 3, x + 3, y + 1, -0.4);
    });
    F.bake({ into: P, outline: false });
  }, false);
}
export function drawCoast(c, x0, y0, w, h, gy, t) {
  const lay = lager(c, x0, w);
  lay(himmel('a2sky', gy + 4, [0x6a98b4, 0x82acc0, 0x9cbec8, 0xb8cecc, 0xd4dac8, 0xe8e0c2]), y0); lay(mClouds(), y0 + 2, t * 3);
  lay(mFar(), y0 + gy - 64, 20); lay(mGround(h - gy), y0 + gy);
  lay(mSurf(), y0 + gy - 6 + Math.round(Math.sin(t * 0.9) * 2), 30 + Math.sin(t * 0.45) * 4); lay(mMid(), y0 + gy + 4 - 106, 40);
}
