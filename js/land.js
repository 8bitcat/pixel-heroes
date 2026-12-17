// Gemensamma verktyg för de målade stridsbakgrunderna (samma uppbyggnad som angsmark.js): lager som går runt i
// sidled med bredden MW, ritade 1:1 utan utjämning.
import * as ART from './art.js';

const ARK = window.ARK;
export const MW = 288, TAU = Math.PI * 2 / MW;
export const wrap3 = (fn) => { for (const o of [-MW, 0, MW]) fn(o); };
// värdebrus som går runt i x med perioden MW (cell ska dela MW: 6, 12, 24, 48)
export const vn = (x, y, cell, seed) => {
  const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, n = MW / cell;
  const h = (a, b) => ARK.hash(((a % n) + n) % n, b, seed), sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return (h(ix, iy) * (1 - sx) + h(ix + 1, iy) * sx) * (1 - sy) + (h(ix, iy + 1) * (1 - sx) + h(ix + 1, iy + 1) * sx) * sy;
};
export const fbm = (x, y, s) => vn(x, y, 48, s) * 0.46 + vn(x, y, 24, s + 1) * 0.28 + vn(x, y, 12, s + 2) * 0.17 + vn(x, y, 6, s + 3) * 0.09;
// himmel: tonerna T uppifrån och ner med rastrerade övergångar
export function himmel(key, H, T, pow = 0.8) {
  return ART.spr(key + ':' + H, 16, H, (P) => {
    const n = T.length;
    for (let y = 0; y < H; y++) for (let x = 0; x < 16; x++) { const v = Math.pow(y / H, pow) * (n - 1), i = Math.floor(v), fr = v - i; P.px(x, y, fr > 0.72 || (fr > 0.42 && (x + y) % 2 === 0) ? T[Math.min(n - 1, i + 1)] : T[i]); }
  }, false);
}
// ritar ett lager så att det fyller bredden w, förskjutet drift bildpunkter
export const lager = (c, x0, w) => (im, y, drift = 0) => { const off = ((Math.floor(drift) % im.width) + im.width) % im.width; for (let x = -off; x < w; x += im.width) c.drawImage(im, Math.round(x0 + x), Math.round(y)); };
// rastrerad dimma/rök: liggande slöjor i en färg, tätast i mitten av bandet
export function dimma(key, hgt, col, max, seed, tr = 0.42) {
  return ART.spr(key, MW, hgt, (P) => {
    for (let y = 0; y < hgt; y++) for (let x = 0; x < MW; x++) {
      const e = Math.sin(Math.PI * (y + 0.5) / hgt), n = vn(x, y * 5, 48, seed) * 0.6 + vn(x, y * 5, 24, seed + 1) * 0.4;
      if (ARK.bayer(x, y) < Math.max(0, (n - tr) * 3) * e * max) P.px(x, y, col);
    }
  }, false);
}
// en siluett av kullar/berg: hf(x) = höjden, färg(x, d, lit) väljer ton efter djupet d under krönet
export function silhuett(P, H, hf, farg) {
  for (let x = 0; x < MW; x++) { const top = Math.round(H - hf(x)), lit = hf(x + 2) > hf(x - 2); for (let y = Math.max(0, top); y < H; y++) P.px(x, y, farg(x, y - top, lit, y)); }
}
