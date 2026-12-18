// Himlaruinernas stridsbakgrund: klarblå himmel, ett molnhav långt under, svävande öar med ruiner och vattenfall,
// räfflade marmorkolonner med rankor, en port med bruten gavel och ett golv av slitna stenhällar med guldinlägg.
// Samma uppbyggnad som angsmark.js.
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { MW, TAU, wrap3, vn, himmel, lager, dimma } from './land.js';

const ARK = window.ARK;
const MARM = ramp(0xc4bcac, 6, { cool: 258, mid: 2 }), STEN = ramp(0x8a8894, 6, { cool: 258 }), GULD = ramp(0xc8a040, 5, { cool: 300, warm: 55 }), MOSS = ramp(0x66803e, 5), INK = ramp(0x2a3048, 4), JORD = ramp(0x6a5a50, 5, { cool: 270 });
const LOV = [ramp(0x4a7a40, 6, { cool: 215, warm: 70 }), ramp(0x6a8a3e, 6, { cool: 215, warm: 70 })];
const MOLN = [0xffffff, 0xf0f4f6, 0xd8e4ee, 0xbcd0e4, 0xa0bcd8];
const ranka = (F, x, y, l) => { for (let k = 0; k < l; k++) F.t(x + Math.round(Math.sin(k / 3 + x)), y + k, MOSS, k === l - 1 ? 0 : k % 3 ? 3 : 2); };

function mClouds() {   // tunna slöjmoln högt upp
  return ART.spr('a4moln', MW, 50, (P) => {
    for (let y = 0; y < 50; y++) for (let x = 0; x < MW; x++) { const n = vn(x + y * 2, y * 7, 48, 5) * 0.6 + vn(x + y * 2, y * 7, 24, 6) * 0.4, e = Math.sin(Math.PI * (y + 0.5) / 50); if (n * e > 0.5) P.px(x, y, n * e > 0.6 ? 0xeef4f8 : 0xc8dcee); else if (n * e > 0.44 && ARK.bayer(x, y) < 0.5) P.px(x, y, 0xb4d0ea); }
  }, false);
}
// en svävande ö: gräs och ruin ovanpå, klippa som smalnar nedåt
function o(F, x, y, w, h, seed, T) {
  const r = ARK.rng(seed);
  F.part({ line: false, shadow: false }); for (let i = 0; i < 5; i++) { const cx = x + (i / 4 - 0.5) * w * 1.5; F.kedja([[cx, y + 1, w * 0.3], [x + (cx - x) * 0.5 + (r() - 0.5) * 3, y + h * (0.5 + r() * 0.5) * (1 - Math.abs(cx - x) / w * 0.6), 1]], T.sten, { f: strimma(0.3, seed, 5, true) }); }
  F.part({ line: false, shadow: false }); F.ell(x, y, w, 2.4, T.gras, { flat: 0.5, dl: 0.1, f: brus(0.3, seed, 2, 1) });
}
function mFar() {
  return ART.spr('a4far', MW, 90, (P) => {
    const H = 90, T = { sten: ramp(0x8aa0c4, 4, { cool: 250 }), gras: ramp(0x8ab0a0, 4), marm: ramp(0xc0d0e0, 4) }, F = Form(MW, H);
    // en blek måne
    for (let y = 2; y < 30; y++) for (let x = 40; x < 70; x++) wrap3((w) => { const d = Math.hypot(x - 55, y - 15); if (d < 10.5) P.px(x + w, y, Math.hypot(x - 59, y - 12) < 9 ? 0xdcecf4 : 0xb8d4ea); });
    wrap3((w) => {
      o(F, 34 + w, 46, 20, 22, 3, T); o(F, 118 + w, 34, 13, 16, 5, T); o(F, 200 + w, 42, 26, 26, 7, T); o(F, 262 + w, 28, 9, 11, 9, T);
      F.part({ line: false, shadow: false });
      for (const [x, y, hh] of [[24, 44, 12], [30, 44, 15], [42, 44, 9], [190, 40, 16], [198, 40, 16], [212, 40, 10], [116, 32, 8]]) F.rect(x + w, y - hh, 3, hh + 1, T.marm, { rund: 'x' });
      F.rect(188 + w, 22, 15, 3, T.marm, { l: 0.4 }); F.rect(22 + w, 28, 13, 2, T.marm, { l: 0.4 }); F.ell(46 + w, 40, 5, 4.5, T.gras, { dl: -0.1, f: brus(0.4, 2, 2, 2) }); F.ell(218 + w, 35, 6, 5.5, T.gras, { dl: -0.1, f: brus(0.4, 3, 2, 2) });
    });
    F.bake({ into: P, outline: false });
    wrap3((w) => { for (let y = 44; y < 74; y++) { if (ARK.hash(3, y, 5) < 0.85) P.px(206 + w, y, y % 3 ? 0xe8f2f8 : 0xc8dcee); if (y > 60 && ARK.bayer(205, y) < 0.5) P.px(205 + w, y, 0xd8e8f2); } });   // vattenfall som blir dimma
    // molnhavet under: höga molntorn och en bädd av moln
    const C = Form(MW, H);
    for (const [x, y, n, k] of [[30, 78, 6, 1.3], [96, 70, 7, 1.5], [170, 80, 6, 1.2], [236, 72, 7, 1.4], [134, 84, 5, 1], [276, 84, 5, 1]]) wrap3((w) => {
      for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), rr = (11 - m * 2.2) * k; C.ell(x + w + (i - (n - 1) / 2) * 10 * k, y - rr * 0.4, rr, rr * 0.85, MOLN, { dl: 0.25, f: brus(0.1, 3, 3, 2) }); }
    });
    for (let x = 0; x < MW; x += 9) wrap3((w) => C.ell(x + w + ((x * 7) % 5), 86 + ((x * 3) % 4), 9, 6, MOLN, { dl: 0.15, f: brus(0.1, 4, 3, 2) }));
    C.bake({ into: P, outline: false });
  }, false);
}
function kolonn(F, x, base, h, o = {}) {   // räfflad marmorkolonn med bas och kapitäl (eller bruten topp)
  const w = o.w || 9, flut = (xx) => ((xx - x) % 2 === 0 ? -0.22 : 0.05);
  F.part(); F.rect(x - 2, base - 4, w + 4, 5, MARM, { l: 0.3, bev: 0.3 }); F.rect(x - 1, base - 6, w + 2, 2, MARM, { l: 0.4, bev: 0.2 });
  F.rect(x, base - h, w, h - 6, MARM, { rund: 'x', f: (xx, yy) => flut(xx) + ((yy - base) % 13 === 0 ? -0.35 : 0) + brus(0.1, x, 1, 3)(xx, yy) });
  if (o.bruten) { for (let i = 0; i < w; i++) { const d = Math.round(ARK.hash(i, x, 3) * 4); for (let k = 0; k < d; k++) F.px(x + i, base - h - 1 - k, MARM[1 + (i > w / 2 ? 2 : 0)]); } }
  else { F.rect(x - 1, base - h - 2, w + 2, 2, MARM, { l: 0.2, bev: 0.2 }); F.rect(x - 3, base - h - 5, w + 6, 3, MARM, { l: 0.45, bev: 0.3 }); F.px(x - 3, base - h - 3, MARM[4]); F.px(x + w + 2, base - h - 3, MARM[4]); }
  for (const [dx, l] of o.rankor || []) ranka(F, x + dx, base - h + (o.bruten ? 0 : -3), l);
  if (o.spricka) F.addLine(x + 2, base - h * 0.7, x + 5, base - h * 0.45, -0.5);
}
function mMid() {
  return ART.spr('a4mid', MW, 110, (P) => {
    const base = 104;
    // moln bakom kanten
    const C = Form(MW, 110); for (let x = 0; x < MW; x += 11) wrap3((w) => C.ell(x + w + ((x * 5) % 6), base - 4 - ((x * 7) % 6), 10, 7 + ((x * 3) % 4), MOLN, { dl: 0.2, f: brus(0.1, 5, 3, 2) })); C.bake({ into: P, outline: false });
    const F = Form(MW, 110);
    wrap3((w) => {
      // en svävande ö med ett gyllene träd och hängande rötter
      const ix = 44 + w, iy = base - 44;
      F.part(); for (let i = 0; i < 5; i++) { const cx = ix + (i / 4 - 0.5) * 34; F.kedja([[cx, iy + 2, 7], [ix + (cx - ix) * 0.4, iy + 12 + (2 - Math.abs(i - 2)) * 7, 1.2]], STEN, { f: strimma(0.35, 3, 5, true) }); }
      for (const [dx, l] of [[-10, 9], [-2, 14], [7, 8]]) for (let k = 0; k < l; k++) F.t(ix + dx + Math.round(Math.sin(k / 2 + dx)), iy + 16 + k, JORD, k % 3 ? 3 : 2);
      F.part(); F.ell(ix, iy, 21, 3.4, LOV[1], { flat: 0.4, f: brus(0.35, 4, 2, 1) });
      F.part(); F.kedja([[ix + 2, iy, 2.4], [ix + 1, iy - 12, 1.8], [ix + 3, iy - 20, 1.3]], ramp(0x5e4634, 5, { cool: 275 }), { f: strimma(0.4, 2, 4, true) });
      const GL = [ramp(0xc8a040, 6, { cool: 20, warm: 55 }), ramp(0xd8b858, 6, { cool: 20, warm: 55 })];
      [[-8, -18, 8, 6], [9, -19, 8, 6], [1, -24, 10, 7], [-3, -31, 7, 5], [7, -29, 6, 5]].forEach(([dx, dy, rx, ry], i) => { F.part(); F.ell(ix + dx, iy + dy, rx, ry, GL[i % 2], { f: (x, y) => brus(0.5, i * 3, 2, 2)(x, y) + brus(0.2, i)(x, y), dl: i % 2 ? 0 : -0.08 }); });
      kolonn(F, ix - 14, iy, 16, { w: 6, bruten: true });
      // kolonnraden och porten med bruten gavel
      kolonn(F, 104 + w, base, 44, { bruten: true, rankor: [[2, 9], [6, 5]], spricka: true });
      kolonn(F, 146 + w, base, 62, { rankor: [[1, 12]] }); kolonn(F, 190 + w, base, 62, { rankor: [[7, 8]], spricka: true });
      F.part(); F.rect(141 + w, base - 76, 63, 9, MARM, { l: 0.3, bev: 0.3, f: (x, y) => ((x - w) % 21 === 0 ? -0.35 : 0) + brus(0.1, 3, 2, 2)(x, y) }); F.rect(143 + w, base - 73, 59, 2, GULD, { l: 0.1, bev: 0.2 });
      F.poly([[143 + w, base - 76], [172 + w, base - 92], [186 + w, base - 84], [180 + w, base - 80], [190 + w, base - 76]], MARM, { l: 0.4, bev: 0.3 }); F.ell(170 + w, base - 81, 3, 3, GULD); F.px(170 + w, base - 81, 0x9af0e8);
      ranka(F, 150 + w, base - 67, 10); ranka(F, 162 + w, base - 67, 16); ranka(F, 183 + w, base - 67, 7); ranka(F, 198 + w, base - 67, 12); F.ell(160 + w, base - 77, 7, 2, MOSS, { f: brus(0.6, 5) });
      kolonn(F, 246 + w, base, 30, { bruten: true, w: 10, rankor: [[4, 7]] }); kolonn(F, 272 + w, base, 52, { rankor: [[2, 6]] });
      // nedfallna block och en liggande kolonntrumma
      F.part(); F.rect(220 + w, base - 7, 14, 8, MARM, { l: 0.25, bev: 0.35, f: brus(0.12, 3, 2, 2) }); F.addLine(224 + w, base - 6, 228 + w, base, -0.5); F.ell(226 + w, base - 7, 5, 1.4, MOSS, { f: brus(0.6, 5) });
      F.part(); F.rect(76 + w, base - 8, 16, 9, MARM, { rund: 'y', f: (x) => ((x - w) % 2 ? -0.15 : 0.05) }); F.ell(92 + w, base - 3.5, 2.6, 4.5, MARM, { dl: -0.2 });
      // låg balustrad längs kanten
      for (const [x0, n] of [[4, 4], [120, 3], [206, 2]]) { F.part(); for (let i = 0; i < n; i++) F.rect(x0 + w + 2 + i * 6, base - 8, 3, 8, MARM, { rund: 'x' }); F.rect(x0 + w, base - 10, n * 6 + 2, 2, MARM, { l: 0.45, bev: 0.2 }); F.rect(x0 + w, base - 1, n * 6 + 2, 2, MARM, { l: 0.1, bev: 0.2 }); }
      // små svävande stenar
      for (const [x, y, r] of [[92, 40, 3], [232, 34, 4], [216, 52, 2], [14, 30, 2.4]]) { F.part(); F.poly([[x + w - r, base - y - r * 0.5], [x + w + r, base - y - r * 0.7], [x + w + r * 0.6, base - y + r * 0.3], [x + w - r * 0.2, base - y + r * 1.4]], STEN, { l: 0.3, bev: 0.35 }); F.ell(x + w, base - y - r * 0.6, r, 1, LOV[1], { dl: 0.1 }); }
    });
    F.bake({ into: P, outline: false });
    for (let x = 0; x < MW; x++) for (let y = base + 1; y < 110; y++) P.px(x, y, y === base + 1 ? 0xd4cebe : (x + y) % 6 === 0 ? 0x9c98a0 : 0xaeaaae);   // golvets bortre kant
  }, false);
}
function mGround(gh) {
  return ART.spr('a4gnd:' + gh, MW, gh, (P) => {
    // golv av stenhällar i rader som blir större närmare: svalt och blått längst bak, varmt gräddvitt nära.
    // Slitna fogar med gräs och mossa, sprickor, en stor ring av guldinlägg, nedfallna kolonntrummor.
    const r = ARK.rng(gh * 4 + 9);
    const FAR = [0xc6ccd6, 0xb4bcc8, 0xa2aaba, 0x9098aa, 0x7c849a, 0x687088], NEAR = [0xf0e8d2, 0xe0d6be, 0xcec2aa, 0xb8ac96, 0xa09480, 0x867c6e];
    const pal = (k, t) => ARK.mix(FAR[k], NEAR[k], Math.round(Math.min(1, Math.max(0, (t - 0.08) / 0.7)) * 4) / 4);
    const rows = []; for (let y = 0, k = 0; y < gh; k++) { const hgt = Math.round(6 + (y / gh) * 9); rows.push([y, hgt, [18, 24, 24, 32, 36, 48][Math.min(5, Math.floor((y / gh) * 6))], (k * 11) % 24]); y += hgt; }
    const rowOf = new Int16Array(gh); rows.forEach(([y0, hgt], i) => { for (let y = y0; y < Math.min(gh, y0 + hgt); y++) rowOf[y] = i; });
    const cxr = 150, cyr = gh * 0.52, rx = 86, ry = gh * 0.3;
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {
      const t = y / gh, [y0, hgt, tw, off] = rows[rowOf[y]], xx = (((x + off) % MW) + MW) % MW, ti = Math.floor(xx / tw), lx = xx % tw, ly = y - y0, h = ARK.hash(ti, rowOf[y], 11);
      let k = h < 0.14 ? 3 : h > 0.84 ? 1 : 2;
      if (ly === 0 || lx === 0) k = Math.min(5, k + 1 + (ARK.hash(x, y, 5) < 0.22 ? 1 : 0)); else if (ly === 1) k = Math.max(0, k - 1);
      else k += (vn(x, y * 2, 12, 81) - 0.5) * 1.2 + (ARK.hash(x, y, 7) - 0.5) * 0.3 > 0.36 ? 1 : 0;
      if (y < 4) k = Math.min(5, k + 1);
      let col = pal(k, t);
      const d = Math.hypot(dxw(x, cxr) / rx, (y - cyr) / ry);   // guldringen, sliten
      if (((d > 0.93 && d < 1) || (d > 0.6 && d < 0.635)) && ly > 0 && lx > 0 && vn(x, y, 12, 90) > 0.3) col = ARK.hash(x, y, 4) < 0.5 ? 0xc8a85c : 0xa88a4a;
      P.px(x, y, col);
    }
    for (let i = 0; i < 12; i++) {   // sprickor tvärs över hällarna
      let x = Math.floor(r() * MW), y = 6 + Math.floor(r() * (gh - 12)); const t = y / gh, n = 4 + Math.floor(r() * 8 + t * 6), dir = r() < 0.5 ? 1 : -1;
      for (let j = 0; j < n; j++) { wrap3((w) => { P.px(x + w, y, pal(5, t)); P.px(x + w + 1, y, pal(1, t)); }); x += dir * (r() < 0.6 ? 1 : 0); y += r() < 0.75 ? 1 : 0; if (y >= gh - 1) break; }
    }
    for (let i = 0; i < Math.round(gh * 0.6); i++) {   // gräs och mossa i fogarna
      const y = 5 + Math.floor(r() * (gh - 7)), [y0, , tw, off] = rows[rowOf[y]], t = y / gh; let x = Math.floor(r() * MW);
      if (i % 2) x = Math.round(x / tw) * tw - off; const yy = i % 2 ? y : y0, G = [0x9ab068, 0x7c9652, 0x607c44, 0x4a6238];
      wrap3((w) => { const nb = 2 + Math.floor(t * 3) + (i % 3); for (let j = 0; j < nb; j++) { const gx = x + w + (i % 2 ? (j % 2) : j * 2 - nb), gy2 = yy + (i % 2 ? j * 2 - nb : (j % 2)); if (gy2 < 2 || gy2 >= gh - 1) continue; P.px(gx, gy2, G[2 + (j % 2)]); P.linje(gx, gy2, gx + (j % 2 ? 1 : -1), gy2 - 1 - Math.round(t * 2), G[j % 2]); } });
    }
    const F = Form(MW, gh);
    wrap3((w) => {
      // liggande kolonntrummor och ett nedfallet kapitäl
      for (const [x, yf, k] of [[30, 0.34, 1], [246, 0.2, 0.8], [158, 0.88, 1.3]]) { const y = Math.round(yf * gh); P.ellips(x + w + 3, y + 6 * k, 12 * k, 2, pal(5, yf)); F.part(); F.rect(Math.round(x + w - 9 * k), Math.round(y - 5 * k), Math.round(18 * k), Math.round(11 * k), MARM, { rund: 'y', f: (xx) => (xx % 2 ? -0.14 : 0.05) }); F.ell(x + w + 9 * k, y + 0.5 * k, 3 * k, 5.4 * k, MARM, { dl: -0.2 }); F.addLine(x + w - 3, y - 4 * k, x + w - 1, y + 4 * k, -0.45); F.ell(x + w - 4, y - 5 * k, 5 * k, 1.4, MOSS, { f: brus(0.6, 5), dl: 0.1 }); }
      let x = 96 + w, y = Math.round(gh * 0.12); P.ellips(x + 2, y + 4, 9, 2, pal(5, 0.12)); F.part(); F.poly([[x - 7, y - 3], [x + 8, y - 4], [x + 6, y + 1], [x + 4, y + 4], [x - 4, y + 4], [x - 6, y + 1]], MARM, { l: 0.3, bev: 0.35 }); F.addLine(x - 5, y, x + 6, y - 1, -0.3);
      // en bruten staty: en hand av marmor
      x = 270 + w; y = Math.round(gh * 0.7); P.ellips(x + 2, y + 6, 10, 2, pal(5, 0.7));
      F.part(); F.kedja([[x - 6, y + 4, 4.4], [x, y, 4]], MARM, { f: brus(0.12, 3, 2, 2) }); for (const [dx2, dy2] of [[5, -7], [7, -4], [8, -1], [7, 2]]) F.cap(x + 1, y, x + dx2, y + dy2, 1.6, 1, MARM); F.cap(x - 1, y - 2, x - 1, y - 7, 1.5, 1, MARM, { dl: 0.1 });
      // småsten
      for (const [sx, yf, rr] of [[204, 0.42, 4], [70, 0.62, 3]]) { const sy = Math.round(yf * gh); P.ellips(sx + w + 1, sy + 2, rr + 1, 1, pal(5, yf)); F.part(); F.ell(sx + w, sy, rr, rr * 0.6, STEN, { f: brus(0.2, sx, 2, 2) }); F.ell(sx + w + rr, sy + 1, rr * 0.5, rr * 0.4, STEN, { dl: -0.1 }); }
    });
    F.bake({ into: P, outline: false });
    for (let i = 0; i < 10; i++) { const cx = Math.floor(r() * MW), cy = 8 + Math.floor(r() * (gh - 10)), col = [0xf4f0e0, 0xe8d070, 0xa8c8f0][i % 3]; for (let j = 0; j < 3; j++) { const x = cx + Math.floor(r() * 7) - 3, y = cy + Math.floor(r() * 4) - 2; if (y < 3 || y >= gh - 2) continue; wrap3((w) => { P.px(x + w, y + 1, 0x607c44); P.px(x + w, y, col); if (cy > gh * 0.5) P.px(x + w + 1, y, col); }); } }   // små blommor
  }, false);
}
const dxw = (a, b) => { const d = Math.abs(a - b) % MW; return Math.min(d, MW - d); };
export function drawRuins(c, x0, y0, w, h, gy, t) {
  const lay = lager(c, x0, w);
  lay(himmel('a4sky', gy + 4, [0x4884c8, 0x5e9cd6, 0x7ab4e2, 0x98c8ea, 0xb8daf0, 0xd4e8f2]), y0); lay(mClouds(), y0 + 4, t * 4);
  lay(mFar(), y0 + gy - 84, 20); lay(dimma('a4dim1', 26, 0xf4f8fa, 0.55, 33, 0.46), y0 + gy - 30, t * 5);
  lay(mGround(h - gy), y0 + gy); lay(mMid(), y0 + gy + 4 - 106, 40);
  lay(dimma('a4dim2', 18, 0xffffff, 0.4, 47, 0.5), y0 + gy - 12, -t * 7);
}
void TAU; void INK; void GULD;
