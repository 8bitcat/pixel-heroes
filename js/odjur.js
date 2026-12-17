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
