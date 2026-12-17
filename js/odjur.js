// Gemensamma delar för monstren som skulpteras med form.js (myr-, kust-, sot- och himmelsmonstren).
import { ramp } from './form.js';

export const K = 0x1a1016, VIT = 0xf2e8d0;
export const r5 = (c, o) => ramp(c, 5, o), r6 = (c, o) => ramp(c, 6, o);
export const BONE = r5(0xd8caa8, { mid: 1, cool: 300 }), WOOD = r5(0x86583a), DARKW = r5(0x4e3a2c), RUST = r5(0x8a5a44), STEEL = r6(0x8a909c), ROPE = r5(0x9a7c50), MUN = r5(0x4a1e24);
export const glow = (F, x, y, c1 = 0xffe060, c0 = 0xfff8c0) => { F.px(x, y, c1); F.px(x + 1, y, c0); };
export const teeth = (F, x0, x1, y, up, step = 2) => { for (let x = x0; x <= x1; x += step) { F.px(x, y, VIT); F.px(x, y + (up ? -1 : 1), ((x - x0) / step) % 2 ? VIT : 0xc8b898); } };
// snett, glödande öga som tittar åt höger. (x, y) = övre vänstra hörnet av 5×3
export const oga = (F, x, y, c = [0xfff0a0, 0xffb030, 0xe86020]) => {
  F.pxs(K, x, y, x + 1, y, x + 2, y + 1, x + 3, y + 1, x + 4, y + 1, x, y + 1, x + 1, y + 2, x + 2, y + 2, x + 3, y + 2, x + 4, y + 2);
  F.px(x + 1, y + 1, c[0]); F.px(x + 2, y + 1, c[1]); F.px(x + 3, y + 1, c[2]);
};
// fjäll: rader om tre bildpunkter, förskjutna varannan rad
export const fjall = (amt = 0.3) => (x, y) => { const r = Math.floor(y / 3), c = (((x + (r % 2) * 2) % 4) + 4) % 4, yy = ((y % 3) + 3) % 3; return yy === 2 ? (c === 0 ? -amt * 1.4 : -amt * 0.5) : yy === 0 && c === 2 ? amt * 0.7 : c === 0 ? -amt : 0; };
// en rad klor/fingrar från (x, y): riktningarna d = [[dx, dy], …]
export const klor = (F, x, y, d, R, r0 = 0.9, o) => { for (const [dx, dy] of d) F.cap(x, y, x + dx, y + dy, r0, 0.35, R, o); };
// fjädervinge från axeln (sx, sy) till spetsen (tx, ty): pennorna pekar åt (bx, by), de yttersta i Rtip
export function fjadervinge(F, sx, sy, tx, ty, bx, by, R, Rtip, o = {}) {
  const n = o.n || 7, L = o.len || 12, dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, bl = Math.hypot(bx, by) || 1;
  for (let i = n; i >= 0; i--) {
    const t = i / n, x = sx + dx * t, y = sy + dy * t, l = L * (0.55 + 0.45 * Math.sin(t * Math.PI * 0.85 + 0.3));
    F.cap(x, y, x + bx / bl * l + dx / d * l * 0.3, y + by / bl * l + dy / d * l * 0.3, o.r || 2.6, 0.5, t > (o.tip ?? 0.62) ? Rtip : R, { dl: (i % 2 ? -0.14 : 0.08) + (o.dl || 0) });
  }
  F.kedja([[sx, sy, o.r0 || 3.2], [(sx + tx) / 2 - by / bl * 1.5, (sy + ty) / 2 + bx / bl * 1.5, (o.r0 || 3.2) * 0.8], [tx, ty, 1.4]], R, { dl: 0.18 + (o.dl || 0) });
}
// tentakel med ljus undersida och sugkoppar. sida = ±1 väljer vilken sida som är undersidan
export function tentakel(F, pts, R, Rs, o = {}) {
  F.kedja(pts, R, o);
  const sd = o.sida || 1, N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * sd, dx / l * sd]; });
  const und = pts.map(([x, y, r], i) => [x + N[i][0] * r * 0.55, y + N[i][1] * r * 0.55, r * 0.4]);
  F.kedja(und, Rs, { dl: (o.dl || 0) + 0.12 });
  for (let i = 0; i < und.length - 1; i++) { const [x0, y0, r0] = und[i], [x1, y1, r1] = und[i + 1], len = Math.hypot(x1 - x0, y1 - y0) || 1; for (let d = 1; d < len; d += 3.4) { const t = d / len; if (r0 + (r1 - r0) * t < 1) continue; F.add(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, -0.75); } }
}
// blixt: en taggig linje genom punkterna
export const blixt = (F, pts, c = 0xfff8c0) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) F.px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c); } };
