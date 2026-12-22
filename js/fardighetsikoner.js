// Färdigheternas ikoner (16×16) i Pixel Heroes-stilen: ett eget motiv per färdighet, skulpterat med Form (form.js) i
// färdighetens färger (TON i stridfx.js). Förut hade alla av samma sort samma bild. Dessutom klassernas ikoner och
// de sista ikonerna som var platta (IKON i ikoner.js).
import { Form, ramp } from './form.js';
import { IKON } from './ikoner.js';

const PI = Math.PI, r6 = (c, o) => ramp(c, 6, { mid: 2, ...o }), r5 = (c, o) => ramp(c, 5, { mid: 1, ...o });
const GOLD = r6(0xe0b040), STEEL = r6(0x8c96a6), BLADE = r5(0xc8d0dc), IRON = r5(0x4a5068), LEATHER = r6(0x8a5c3a), WOOD = r5(0x9a6a3c), DARKW = r5(0x5a3a2a);
const RED = r6(0xc8463e), WINE = r6(0x9a3040), GREEN = r6(0x5c9a44), PURP = r6(0x7a4ca8), GLASS = r5(0xc8dcea), ROPE = r5(0xb89868), BONE = r5(0xe4d8bc), SKIN = r5(0xf0c098, { cool: 350 }), ROCK = r6(0x7a7078), SHADE = r5(0x3a2c5c), BRASS = r6(0xc88c38);
const FIRE = [0xfff8d0, 0xffe070, 0xffa838, 0xe85a24, 0xa02c1c], INK = 0x2a1c26, VIT = 0xfff8ec;
const star = (cx, cy, R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -PI / 2 + i * PI / n, q = i % 2 ? r : R; return [cx + Math.cos(a) * q + 0.5, cy + Math.sin(a) * q + 0.5]; });

// ---------- byggstenar ----------
const klinga = (F, x0, y0, x1, y1, C = BLADE, r = 1.2) => { F.part(); F.cap(x0, y0, x1, y1, r, 0.4, C); };
// en kniv från skaftet (x, y) i riktningen a (radianer), längd l
function kniv(F, x, y, a, l = 8, C = BLADE, G = GOLD, H = LEATHER) {
  const c = Math.cos(a), s = Math.sin(a);
  F.part(); F.cap(x + c * 3, y + s * 3, x + c * (3 + l), y + s * (3 + l), 1.2, 0.35, C);
  F.part({ shadow: false }); F.cap(x, y, x + c * 2, y + s * 2, 0.8, 0.8, H);
  F.cap(x + c * 2.7 - s * 1.7, y + s * 2.7 + c * 1.7, x + c * 2.7 + s * 1.7, y + s * 2.7 - c * 1.7, 0.55, 0.55, G);
}
function pil(F, x0, y0, x1, y1, C = BLADE, o = {}) {
  const d = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / d, s = (y1 - y0) / d, h = o.h || 3.2, b = o.b || 2;
  F.part({ shadow: false }); F.cap(x0, y0, x1 - c * 2, y1 - s * 2, 0.5, 0.5, WOOD);
  if (o.fj !== false) { F.cap(x0 + c, y0 + s, x0 - s * 1.6 - c * 0.6, y0 + c * 1.6 - s * 0.6, 0.6, 0.4, RED); F.cap(x0 + c, y0 + s, x0 + s * 1.6 - c * 0.6, y0 - c * 1.6 - s * 0.6, 0.6, 0.4, RED); }
  F.part(); F.poly([[x1 + 0.5, y1 + 0.5], [x1 - c * h - s * b + 0.5, y1 - s * h + c * b + 0.5], [x1 - c * h + s * b + 0.5, y1 - s * h - c * b + 0.5]], C, { l: 0.35, bev: 0.35 });
}
const skold = (F, x, y, w, h, C, o = {}) => { F.part(); F.poly([[x, y], [x + w, y], [x + w, y + h * 0.55], [x + w / 2, y + h], [x, y + h * 0.55]], C, { l: 0.3, bev: 0.4, f: (xx) => (xx >= x + w / 2 ? -0.25 : 0.08), ...o }); };
function flaska(F, C, o = {}) {
  const y = o.y || 0; F.part(); F.rect(6, 2 + y, 4, 4, GLASS, { rund: 'x' }); F.part(); F.rect(5, 1 + y, 6, 2, o.kork || WOOD, { l: 0.35, bev: 0.3 });
  F.part(); F.ell(7.5, 10 + y * 0.5, 4.5, 4.3, C); for (let x = 5; x <= 10; x++) F.add(x, 8, 0.28); F.px(5, 8, VIT); F.px(5, 9, C[0]); F.px(6, 7, VIT);
}
// en eldslåga med foten i (x, y), höjd h
function laga(F, x, y, h, w = h * 0.36) {
  F.part({ shadow: false }); F.kedja([[x, y - w, w], [x + w * 0.35, y - h * 0.62, w * 0.62], [x - w * 0.2, y - h, 0.35]], [FIRE[2], FIRE[2], FIRE[3], FIRE[3], FIRE[4]]);
  F.part({ line: false, shadow: false }); F.kedja([[x, y - w * 0.8, w * 0.55], [x + w * 0.1, y - h * 0.55, 0.4]], [FIRE[0], FIRE[1], FIRE[1], FIRE[2]]);
}
function noten(F, x, y, C, dub = true) {   // (x, y) = vänstra notens huvud
  F.part(); if (dub) { F.poly([[x + 1.5, y - 9], [x + 8.5, y - 10.6], [x + 8.5, y - 8], [x + 1.5, y - 6.4]], C, { l: 0.45, bev: 0.2 }); F.rect(x + 7, y - 9, 1, 8, C, { l: 0, bev: 0 }); } else F.kedja([[x + 1.6, y - 9, 0.6], [x + 4.4, y - 6.6, 0.8], [x + 4.4, y - 4, 0.4]], C);
  F.rect(x + 1, y - 8, 1, 8, C, { l: 0.2, bev: 0 });
  F.part(); F.ell(x - 0.3, y, 2.2, 1.7, C, { rot: -0.3 }); if (dub) F.ell(x + 5.8, y - 1.4, 2.2, 1.7, C, { rot: -0.3, dl: -0.12 });
}
const ringen = (F, cx, cy, R, r, C, n = 18, o = {}) => { for (let i = 0; i < n; i++) { const a = i * PI * 2 / n; F.ell(cx + Math.cos(a) * R, cy + Math.sin(a) * R, r, r, C, o); } };
const bagen = (F, cx, cy, R, a0, a1, r0, r1, C) => { const n = 9, P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, r0 + (r1 - r0) * i / n]); } F.part({ shadow: false }); F.kedja(P, C); };
const huva = (F, x, y, k, C) => { F.part(); F.poly([[x, y - 7 * k], [x + 4.6 * k, y - 2 * k], [x + 5 * k, y + 5 * k], [x - 5 * k, y + 5 * k], [x - 4.6 * k, y - 2 * k]], C, { l: 0.2, bev: 0.35 }); F.part({ shadow: false }); F.ell(x - 0.4, y + 0.4 * k, 2.6 * k, 2.8 * k, [0x1c1430, 0x140e24, 0x140e24], { flat: 1 }); };
const gnista = (F, x, y, c = VIT) => F.pxs(c, x, y, x - 1, y, x + 1, y, x, y - 1, x, y + 1);
const small = (F, x, y, R, C = [FIRE[1], FIRE[2], FIRE[2], FIRE[3], FIRE[4]]) => { F.part(); F.poly(star(x, y, R, R * 0.55, 8), C, { l: 0.2, bev: 0.35 }); F.part({ line: false, shadow: false }); F.ell(x, y, R * 0.4, R * 0.4, [0xffffff, FIRE[0], FIRE[1]], { flat: 0.6 }); };
const kugge = (F, x, y, R, C) => { F.part(); for (let i = 0; i < 8; i++) F.ell(x + Math.cos(i * PI / 4) * R, y + Math.sin(i * PI / 4) * R, 1, 1, C, { flat: 0.5 }); F.ell(x, y, R - 0.2, R - 0.2, C, { flat: 0.4 }); F.part({ shadow: false }); F.ell(x, y, R * 0.35, R * 0.35, IRON, { flat: 1, dl: -0.4 }); };

// ---------- motiven: T = färdighetens fem toner, ljus → mörk ----------
export const MOTIV = {
  // Väktaren
  wall(F, T) { skold(F, 8, 2, 7, 10, STEEL); skold(F, 1, 3, 9, 12, T); F.pxs(GOLD[1], 5, 5, 5, 6, 5, 7, 5, 8, 5, 9, 5, 10, 3, 7, 4, 7, 6, 7, 7, 7); F.px(5, 7, GOLD[0]); },
  bash(F) { small(F, 11.5, 4.5, 4.4); skold(F, 1, 4, 9, 11, STEEL); F.part({ shadow: false }); F.ell(5.4, 8, 1.8, 1.8, GOLD); },
  taunt(F, T) { F.part(); F.kedja([[1.8, 5, 0.7], [3, 9.4, 1.3], [6.6, 11, 2], [10, 8.4, 3]], BONE); F.part({ shadow: false }); F.cap(3.4, 11.4, 5, 8.2, 0.5, 0.5, GOLD); F.cap(7, 13, 6.6, 9, 0.6, 0.6, GOLD); F.part(); F.ell(11, 7, 2.2, 3.4, GOLD, { rot: 0.6, flat: 0.5 }); F.part({ shadow: false }); F.ell(11.6, 6.6, 1.2, 2.3, DARKW, { rot: 0.6, flat: 1, dl: -0.4 }); F.pxs(T[1], 14, 2, 13, 3, 15, 6, 14, 6, 10, 1, 10, 2); F.pxs(T[2], 12, 0, 15, 9, 8, 2); },
  shieldtoss(F, T) { F.part({ shadow: false }); for (const [y, x] of [[4, 0], [8, -1], [12, 1]]) F.cap(x, y, x + 4, y, 0.4, 0.5, T); F.part(); F.ell(9.4, 8, 5.4, 5.8, STEEL, { flat: 0.2 }); F.part({ shadow: false }); F.ell(9.4, 8, 3.6, 4, RED, { flat: 0.4 }); F.part({ shadow: false }); F.ell(9.4, 8, 1.6, 1.7, GOLD); },
  fortress(F, T) { F.part(); F.rect(2, 6, 4, 9, STEEL, { rund: 'x' }); F.rect(10, 6, 4, 9, STEEL, { rund: 'x' }); for (const x of [2, 5, 10, 13]) F.rect(x, 4, 1, 2, STEEL, { l: 0.3, bev: 0 }); skold(F, 4, 3, 8, 12, T); F.pxs(VIT, 6, 5); F.pxs(T[4], 8, 6, 8, 7, 8, 8, 8, 9, 8, 10, 7, 7, 9, 7); },
  titan(F, T) { F.part(); F.poly([[1, 13], [5, 10], [8, 12], [12, 9.6], [15, 13], [13, 15], [3, 15]], ROCK, { l: 0.2, bev: 0.35 }); F.part(); F.poly([[6.4, 2], [8, 0.4], [9.6, 2], [9.6, 11], [8, 13], [6.4, 11]], BLADE, { l: 0.35, bev: 0.35, f: (x) => (x > 7 ? -0.25 : 0.1) }); F.part(); F.cap(4, 4.6, 12, 4.6, 0.9, 0.9, T); F.px(8, 4, RED[1]); F.pxs(T[0], 3, 9, 13, 8, 1, 10); },
  // Gnistmagikern
  ember(F) { F.part({ shadow: false }); F.kedja([[9.4, 5.6, 3], [5.6, 9.6, 2], [2, 13.4, 0.5]], [FIRE[2], FIRE[3], FIRE[3], FIRE[4]]); F.part({ line: false }); F.ell(10, 5.4, 3.6, 3.6, [FIRE[0], FIRE[1], FIRE[2], FIRE[3]]); F.px(9, 4, 0xffffff); F.px(3, 8, FIRE[2]); F.px(8, 12, FIRE[2]); F.px(14, 10, FIRE[3]); },
  frost(F, T) { F.part(); F.poly([[13.6, 1.4], [14.4, 5], [7, 13], [3.6, 12.6], [3, 9]], T, { l: 0.25, bev: 0.45, f: (x, y) => (x + y > 16 ? -0.3 : 0.12) }); F.addLine(5, 11, 12, 4, 0.5); F.part(); F.poly([[3, 3], [5.6, 4.6], [3.6, 7.4], [1.6, 5.6]], T, { l: 0.4, bev: 0.3 }); F.px(12, 12, T[0]); F.px(13, 11, T[2]); },
  firewall(F) { F.part(); F.rect(1, 13, 14, 2, ROCK, { l: 0.2, bev: 0.3 }); laga(F, 3.4, 13.4, 9, 2.4); laga(F, 12, 13.4, 8.4, 2.4); laga(F, 7.6, 14, 13, 3.2); },
  chain(F, T) { F.part(); F.poly([[8, 0.6], [12, 0.6], [9, 5.4], [12.4, 5.4], [5, 15], [6.8, 8.6], [3.6, 8.6]], T, { l: 0.4, bev: 0.35 }); F.pxs(T[1], 13, 9, 14, 10, 13, 11, 14, 12, 2, 3, 1, 4, 2, 5, 1, 6); F.pxs(0xffffff, 9, 2, 8, 4, 7, 7); },
  blizzard(F, T) { F.part({ shadow: false }); for (let i = 0; i < 3; i++) { const a = i * PI / 3 + PI / 2, c = Math.cos(a), s = Math.sin(a); F.cap(7.5 - c * 6.4, 7.5 - s * 6.4, 7.5 + c * 6.4, 7.5 + s * 6.4, 0.7, 0.7, T); for (const d of [-1, 1]) for (const e of [-0.9, 0.9]) F.cap(7.5 + c * d * 4, 7.5 + s * d * 4, 7.5 + c * d * 4 + Math.cos(a + e) * d * 2.4, 7.5 + s * d * 4 + Math.sin(a + e) * d * 2.4, 0.5, 0.4, T); } F.part({ shadow: false }); F.ell(7.5, 7.5, 1.6, 1.6, [0xffffff, T[0], T[1], T[2]]); },
  meteor(F) { F.part({ shadow: false }); F.kedja([[6.4, 9.4, 3.6], [10.4, 5, 2.6], [14.4, 0.8, 0.5]], [FIRE[1], FIRE[2], FIRE[3], FIRE[4]]); F.kedja([[5, 7, 2], [7, 2.4, 0.5]], [FIRE[2], FIRE[3], FIRE[4]]); F.part(); F.ell(5.6, 10.2, 4.2, 4, ROCK); F.pxs(FIRE[2], 4, 9, 5, 10, 6, 10, 7, 11, 5, 12, 4, 12); F.pxs(FIRE[1], 6, 11, 8, 9); },
  // Prästen
  mend(F, T) { F.part(); F.poly([[6, 1.6], [10, 1.6], [10, 6], [14.4, 6], [14.4, 10], [10, 10], [10, 14.4], [6, 14.4], [6, 10], [1.6, 10], [1.6, 6], [6, 6]], T, { l: 0.25, bev: 0.45 }); F.pxs(VIT, 7, 3, 3, 7); gnista(F, 13, 3, T[0]); },
  ward(F, T) { F.part({ shadow: false }); ringen(F, 7.5, 7.5, 6.2, 0.7, T, 22); skold(F, 4, 3, 7, 9, [VIT, 0xfff0c0, 0xf0d080, 0xd0a048, 0x906828]); F.px(7, 6, VIT); F.pxs(0xffffff, 3, 3, 2, 5); },
  glow(F, T) { F.part({ shadow: false }); for (let i = 0; i < 8; i++) { const a = i * PI / 4, l = i % 2 ? 6.2 : 7.4; F.cap(7.5 + Math.cos(a) * 4, 7.5 + Math.sin(a) * 4, 7.5 + Math.cos(a) * l, 7.5 + Math.sin(a) * l, 0.9, 0.35, T); } F.part({ line: false }); F.ell(7.5, 7.5, 3.8, 3.8, [0xffffff, T[0], T[0], T[1], T[2]]); },
  cleanse(F, T) { F.part(); F.poly([[8, 0.6], [12, 8], [4, 8]], T, { l: 0.4, bev: 0.2 }); F.ell(7.5, 9.6, 4.6, 4.6, T); F.pxs(0xffffff, 5, 8, 5, 9, 6, 7); F.px(6, 12, T[0]); gnista(F, 13, 3, 0xffffff); gnista(F, 2, 4, T[0]); },
  rekindle(F) { F.part(); F.rect(5, 9, 6, 6, BONE, { rund: 'x' }); F.px(5, 10, BONE[0]); F.pxs(BONE[1], 4, 10, 4, 11); F.part({ shadow: false }); F.rect(7, 8, 1, 2, IRON, { l: -0.2, bev: 0 }); laga(F, 7.5, 8.6, 8, 2.6); F.pxs(FIRE[1], 2, 5, 13, 5, 12, 1, 3, 1); },
  lightpillar(F, T) { F.part({ shadow: false }); F.rect(4, 0, 8, 13, [0xffffff, T[0], T[0], T[1], T[2]], { rund: 'x', dl: 0.1 }); F.part({ shadow: false }); F.ell(7.5, 13, 6.4, 2, T, { flat: 0.6 }); F.pxs(0xffffff, 7, 2, 7, 3, 7, 4, 7, 5, 7, 6, 7, 7, 7, 8, 7, 9); F.pxs(T[1], 2, 9, 13, 8, 2, 4, 13, 3); },
  angel(F, T) { for (const d of [-1, 1]) { F.part(); for (let i = 0; i < 4; i++) F.cap(7.5 + d * 1.5, 7 + i * 1.3, 7.5 + d * (7 - i * 1.1), 3.4 + i * 3, 1.3, 0.7, BONE, { dl: d > 0 ? -0.12 : 0.12 }); } F.part(); F.ell(7.5, 7.4, 1.9, 2, SKIN); F.poly([[8, 8], [11, 15], [5, 15]], BONE, { l: 0.5, bev: 0.2 }); F.part({ shadow: false }); ringen(F, 7.5, 2.6, 2.2, 0.45, T, 14); },
  // Skälmen
  pilfer(F) { F.part(); F.ell(6, 10, 4.8, 4.4, LEATHER); F.part(); F.cap(4, 5, 8, 5, 1, 1, LEATHER, { dl: 0.15 }); F.part({ shadow: false }); F.cap(4, 6.4, 8, 6.4, 0.5, 0.5, GOLD); F.part(); F.ell(12, 11.6, 2.4, 2.4, GOLD, { flat: 0.4 }); F.px(12, 11, GOLD[0]); F.part(); F.ell(10.6, 4, 2, 2, GOLD, { flat: 0.4 }); F.px(10, 3, VIT); F.pxs(GOLD[4], 6, 9, 6, 10, 6, 11); },
  twin(F) { kniv(F, 13, 13.4, -PI * 0.75, 12); kniv(F, 2.4, 13.4, -PI * 0.25, 12); },
  venom(F, T) { kniv(F, 2.6, 13, -PI / 4, 11, [T[0], T[1], T[1], T[2], 0x3c6c28]); F.part(); F.ell(11.6, 9.4, 1.4, 1.8, [T[0], T[1], T[1], T[2]]); F.px(12, 7, T[1]); F.px(8, 11, T[1]); F.px(8, 13, T[1]); },
  knifefan(F, T) { for (const a of [-2.75, -2.15, -1.57, -0.99, -0.39]) kniv(F, 7.5, 13, a, 7.6, BLADE, [T[1], T[1], T[2]], T); },
  ambush(F, T) { huva(F, 6.6, 7.6, 1, PURP); F.pxs(0xffe070, 5, 7, 7, 7); kniv(F, 9, 14.4, -PI * 0.3, 7.4, [T[0], T[1], T[1], T[2]]); },
  thousand(F, T) { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2; F.part({ shadow: false }); F.cap(7.5 + Math.cos(a) * 2.6, 7.5 + Math.sin(a) * 2.6, 7.5 + Math.cos(a) * 7, 7.5 + Math.sin(a) * 7, 1.1, 0.3, i % 2 ? BLADE : [T[0], T[1], T[1], T[2]]); } F.part(); F.ell(7.5, 7.5, 2.2, 2.2, GOLD); F.px(7, 7, VIT); },
  // Jägaren
  aim(F) { F.part(); F.ell(6.4, 8.6, 5.8, 5.8, BONE, { flat: 0.6 }); F.part({ line: false, shadow: false }); F.ell(6.4, 8.6, 4, 4, RED, { flat: 0.7 }); F.part({ line: false, shadow: false }); F.ell(6.4, 8.6, 2.1, 2.1, BONE, { flat: 0.7 }); F.px(6, 8, RED[2]); pil(F, 14, 1, 7, 8, GOLD, { h: 2, b: 1.2 }); },
  volley(F) { pil(F, 6, 0.6, 2, 9.6); pil(F, 10.6, 1.6, 6.6, 12); pil(F, 14.4, 3, 11.4, 14); },
  snare(F, T) { pil(F, 2, 14, 13.4, 2.6, T); F.part({ shadow: false }); F.kedja([[4, 7, 0.7], [8, 5.4, 0.7], [10.4, 8.4, 0.7], [7, 11, 0.7], [4.6, 9, 0.6]], GREEN); F.ell(3, 5.4, 1.4, 0.9, GREEN, { rot: 0.6 }); F.ell(12, 11, 1.6, 1, GREEN, { rot: -0.5 }); },
  mark(F, T) { F.part({ shadow: false }); ringen(F, 7.5, 7.5, 4.8, 0.9, T, 20); for (let i = 0; i < 4; i++) { const a = i * PI / 2; F.cap(7.5 + Math.cos(a) * 4, 7.5 + Math.sin(a) * 4, 7.5 + Math.cos(a) * 7, 7.5 + Math.sin(a) * 7, 0.7, 0.5, T); } F.part({ shadow: false }); F.ell(7.5, 7.5, 1.7, 1.7, RED); F.px(7, 7, RED[0]); },
  ricochet(F, T) { F.part({ shadow: false }); F.kedja([[1.4, 3, 0.5], [6, 12, 0.7], [9, 5, 0.7]], T); smallg(F, 6, 13); F.part({ shadow: false }); F.kedja([[9, 5, 0.7], [11.6, 10.6, 0.7]], T); F.part(); F.poly([[14.6, 14.4], [9.6, 11.6], [13.6, 9]], BLADE, { l: 0.4, bev: 0.3 }); F.px(9, 3, T[0]); F.px(10, 2, T[1]); },
  starshot(F, T) { for (const [x, y, x2, y2] of [[1, 9.6, 6.6, 6.6], [6, 14.8, 9, 9.6], [1.4, 14.4, 8, 7.6]]) { F.part({ shadow: false }); F.kedja([[x, y, 0.3], [x2, y2, 1]], T); } F.part(); F.poly(star(10, 5.4, 5.6, 2.8), GOLD, { l: 0.4, bev: 0.4 }); F.pxs(VIT, 10, 3, 9, 4, 9, 5); },
  // Bärsärken
  roar(F, T) { F.part(); F.ell(6.4, 8, 5.6, 6.2, T); F.part({ shadow: false }); F.ell(6, 9, 3.6, 4, [0x5a1420, 0x3a0c16, 0x3a0c16], { flat: 1 }); F.pxs(VIT, 3, 6, 5, 6, 7, 6, 9, 6, 4, 7, 8, 7, 4, 12, 6, 12, 8, 12); F.part({ shadow: false }); F.ell(6, 11, 2, 1, RED, { flat: 0.6 }); for (const [x, h] of [[13, 2], [15, 4]]) for (let y = -h; y <= h; y++) F.px(x - Math.round(y * y * 0.12), 8 + y, T[1]); },
  cleave(F, T) { bagen(F, 6, 10, 7.6, -2.5, 0.2, 0.4, 1.3, T); F.part(); F.cap(3, 14, 9.6, 6, 0.8, 0.8, WOOD); F.part(); F.poly([[6.4, 4], [9.4, 1.6], [14, 5.4], [13.6, 10], [9.6, 8.6]], STEEL, { l: 0.3, bev: 0.4 }); },
  reckless(F, T) { small(F, 5, 11, 4.8, T); F.part(); F.cap(14.4, 1, 6, 9.4, 0.9, 0.9, WOOD); F.part(); F.poly([[3.6, 6.6], [7.4, 3.4], [12, 8], [8.4, 11.6]], STEEL, { l: 0.3, bev: 0.45 }); F.pxs(GOLD[1], 7, 7, 8, 8); F.pxs(T[1], 1, 6, 10, 14, 13, 12); },
  bloodthirst(F, T) { F.part(); F.poly([[8, 0.8], [12.4, 8.6], [3.6, 8.6]], T, { l: 0.35, bev: 0.2 }); F.ell(7.5, 9.8, 4.8, 4.6, T); F.pxs(0xffffff, 5, 8, 5, 9, 6, 6); F.part({ shadow: false }); F.poly([[5, 10], [7, 10], [6, 14]], BONE, { l: 0.6, bev: 0 }); F.poly([[9, 10], [11, 10], [10, 14]], BONE, { l: 0.4, bev: 0 }); },
  whirlwind(F, T) { for (const [y, w, d] of [[2.6, 6.4, 0], [5.6, 5, 1], [8.4, 3.8, 0], [11, 2.4, 1], [13.4, 1.2, 0]]) { F.part(); F.cap(7.5 - w + d, y, 7.5 + w * 0.8 + d, y - 0.6, 1.1, 0.8, T); } F.pxs(0xffffff, 3, 2, 5, 5); F.px(14, 8, T[1]); F.px(1, 9, T[1]); F.px(13, 12, T[2]); },
  mountain(F, T) { F.part(); F.poly([[8, 1], [15.4, 14.6], [0.6, 14.6]], ROCK, { l: 0.2, bev: 0.35, f: (x, y) => (x > 7 + (y > 8 ? 1 : 0) ? -0.3 : 0.15) }); F.pxs(VIT, 7, 2, 8, 3, 7, 3, 6, 4, 7, 4, 8, 4, 9, 4, 6, 5, 9, 5); F.pxs(T[2], 8, 6, 7, 7, 8, 8, 9, 9, 8, 10, 7, 11, 8, 12, 9, 13, 6, 12, 5, 13); F.pxs(T[1], 8, 7, 8, 9, 8, 11); },
  // Himlabarden
  quick(F, T) { for (let i = 0; i < 3; i++) { F.part({ shadow: false }); F.cap(0.6 + i * 0.6, 4 + i * 3.4, 4.4 + i * 0.3, 4 + i * 3.4, 0.3, 0.7, BONE); } noten(F, 7.4, 12.6, T, false); F.pxs(T[0], 13, 12, 14, 11); },
  hymn(F, T) { F.part(); F.rect(2, 7, 12, 7, T, { rund: 'x' }); F.part({ shadow: false }); F.rect(2, 6, 12, 2, GOLD, { l: 0.4, bev: 0.2 }); F.rect(2, 13, 12, 2, GOLD, { l: 0.1, bev: 0.2 }); F.pxs(BONE[0], 4, 9, 5, 11, 7, 11, 8, 9, 10, 11, 11, 9); F.part(); F.cap(2, 1, 7, 5, 0.6, 0.9, WOOD); F.cap(14, 1, 9, 5, 0.6, 0.9, WOOD); },
  lull(F, T) { F.part(); F.ell(6.4, 8.4, 5.8, 5.8, [0xffffff, 0xfff4c0, 0xf4d880, 0xd0a048]); const g = F.clip; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 9.2, y - 6.6) < 4.8) F.bort(x, y); F.clip = g; F.pxs(T[0], 9, 4, 10, 4, 11, 4, 10, 5, 9, 6, 10, 6, 11, 6); F.pxs(T[1], 13, 1, 14, 1, 14, 2, 13, 3, 14, 3); F.px(12, 11, T[1]); },
  offkey(F, T) { noten(F, 4, 12.4, T); F.pxs(INK, 8, 3, 9, 4, 8, 5, 9, 6); F.pxs(T[1], 14, 11, 13, 12, 14, 13, 1, 4, 2, 5, 1, 6); },
  verse(F, T) { noten(F, 5, 13, T); F.part(); F.ell(4, 4, 1.9, 1.9, RED); F.ell(1.6, 4, 1.9, 1.9, RED); F.poly([[0.4, 4.6], [5.6, 4.6], [3, 8.4]], RED, { l: 0.2, bev: 0 }); },
  encore(F, T) { bagen(F, 7.5, 8, 6.2, -0.5, 4.3, 0.8, 1, T); F.part(); F.poly([[9.6, 0.6], [15.4, 3], [11, 7.4]], T, { l: 0.45, bev: 0.3 }); F.part(); F.ell(6.4, 10, 2, 1.5, GOLD, { rot: -0.3 }); F.rect(8, 4, 1, 6, GOLD, { l: 0.3, bev: 0 }); F.px(9, 5, GOLD[1]); F.px(9, 6, GOLD[2]); },
  symphony(F, T) { F.part(); F.ell(4.6, 11, 3.6, 2.8, BONE); F.ell(8, 9.4, 4, 3.6, BONE); F.ell(11.6, 11.2, 3.4, 2.6, BONE, { dl: -0.1 }); noten(F, 5, 8, T); F.pxs(T[0], 1, 5, 14, 5, 2, 2); },
  // Alkemisten
  firebomb(F) { flaska(F, [FIRE[1], FIRE[2], FIRE[3], FIRE[3], FIRE[4]], { y: 2, kork: DARKW }); laga(F, 8, 4.4, 4.4, 1.6); },
  acid(F, T) { flaska(F, T); F.pxs(T[1], 9, 10, 7, 12, 10, 12); F.pxs(T[0], 13, 6, 14, 3, 2, 5); F.part(); F.ell(12.6, 13.4, 1.6, 1, T); },
  tonic(F, T) { flaska(F, T); F.pxs(VIT, 7, 9, 8, 9, 7, 10, 8, 10, 6, 10, 9, 10, 6, 11, 9, 11, 7, 11, 8, 11, 7, 12, 8, 12); },
  frostflask(F, T) { flaska(F, T, { kork: STEEL }); F.pxs(0xffffff, 7, 9, 7, 10, 7, 11, 6, 10, 8, 10, 9, 12); F.pxs(T[0], 1, 7, 2, 12, 13, 12, 14, 6); },
  smoke(F, T) { F.part({ line: false }); F.ell(10, 5, 3.6, 3, T); F.ell(13, 8, 2.4, 2, T, { dl: -0.15 }); F.ell(6.6, 3.4, 2.4, 2, T); F.part(); F.ell(5.8, 10.4, 4.4, 4.2, IRON); F.pxs(STEEL[0], 4, 8, 4, 9); F.part(); F.cap(8, 7, 9.4, 5.4, 0.8, 0.6, ROPE); F.px(10, 4, FIRE[1]); F.px(11, 4, FIRE[2]); },
  chainreact(F, T) { F.part({ shadow: false }); F.cap(4, 11.6, 8, 4, 0.5, 0.5, ROPE); F.cap(8, 4, 12, 12, 0.5, 0.5, ROPE); small(F, 7.6, 4, 3.8, T); small(F, 3.6, 11.4, 3.6); small(F, 12, 11.4, 3.6, [0xffd8ff, 0xd090f0, 0xa060d0, 0x6c3cb0, 0x40207c]); },
  sageflask(F, T) { F.part({ shadow: false }); F.kedja([[3.4, 6, 0.6], [1.4, 8.4, 0.6], [3.4, 11, 0.6]], GOLD); F.kedja([[11.6, 6, 0.6], [13.6, 8.4, 0.6], [11.6, 11, 0.6]], GOLD); flaska(F, [0xffd8ff, 0xd090f0, 0xa060d0, 0x6c3cb0, 0x40207c], { kork: GOLD }); gnista(F, 7, 10, 0xfff4b0); F.px(7, 10, 0xffffff); F.pxs(T[0], 2, 2, 13, 3); },
  // Harpuneraren
  javelin(F) { F.part(); F.cap(1.6, 14.4, 10, 6, 0.8, 0.8, WOOD); F.part({ shadow: false }); F.cap(8, 6.6, 9.6, 8.4, 0.9, 0.9, ROPE); F.part(); F.poly([[15, 1], [13.6, 6], [10.6, 7.4], [9, 5.6], [10.4, 2.6]], STEEL, { l: 0.35, bev: 0.4 }); F.addLine(11, 5, 14, 2, 0.4); },
  net(F, T) { F.part({ shadow: false }); for (let i = 0; i < 4; i++) { F.cap(2 + i * 3.7, 2 + (i % 3 ? 0.6 : 0), 1.4 + i * 3.9, 13 - (i % 3 ? 0 : 1), 0.5, 0.5, ROPE); F.cap(2, 2.4 + i * 3.4, 13.4, 2.4 + i * 3.4 + (i > 1 ? 0.6 : 0), 0.5, 0.5, ROPE); } for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13.4]]) { F.part(); F.ell(x, y, 1.4, 1.4, IRON); } void T; },
  reel(F) { F.part({ shadow: false }); F.kedja([[14.4, 1, 0.6], [11, 2.6, 0.6], [11.6, 5, 0.6], [8, 5.4, 0.6]], ROPE); F.part(); F.kedja([[7.6, 5, 0.9], [7.6, 10, 1.1], [5.6, 13, 1.1], [2.6, 11.6, 1], [2.4, 8.6, 0.4]], STEEL); F.cap(2.4, 9, 4.4, 10, 0.5, 0.3, STEEL); F.part(); ringen(F, 7.6, 4.4, 1.3, 0.5, STEEL, 10); },
  anchor(F) { F.part(); F.cap(7.5, 4.6, 7.5, 13, 1, 1.1, IRON, { dl: 0.25 }); F.cap(4, 6, 11, 6, 0.8, 0.8, IRON, { dl: 0.25 }); F.kedja([[1.8, 9, 0.6], [3, 12, 1], [7.5, 13.8, 1.2], [12, 12, 1], [13.2, 9, 0.6]], IRON, { dl: 0.2 }); F.part({ shadow: false }); ringen(F, 7.5, 2.8, 1.6, 0.6, GOLD, 12); F.pxs(STEEL[0], 7, 7, 7, 9, 3, 10); },
  tide(F, T) { F.part(); F.kedja([[1.6, 13, 1.8], [3.4, 7.4, 2.8], [7.6, 4, 2.6], [11.6, 5, 1.8], [12.6, 8, 0.8]], T); F.ell(4.4, 12, 4, 2.6, T); F.ell(10.6, 13, 4.4, 1.8, T, { dl: -0.1 }); F.pxs(0xffffff, 8, 2, 10, 2, 12, 4, 13, 6, 13, 8, 6, 3, 10, 11, 12, 11, 7, 11); F.px(14, 3, T[1]); },
  chainharpoon(F, T) { F.part({ shadow: false }); for (let i = 0; i < 4; i++) ringen(F, 2.2 + i * 2, 13.6 - i * 2, 1.1, 0.4, i % 2 ? IRON : STEEL, 8); F.part(); F.cap(8.4, 7.4, 12, 3.8, 0.8, 0.8, STEEL); F.poly([[15.2, 0.8], [13.8, 6], [11.4, 3.8]], T, { l: 0.35, bev: 0.3 }); F.poly([[15.2, 0.8], [10, 2.2], [12.2, 4.6]], T, { l: 0.5, bev: 0.3 }); },
  maelstrom(F, T) { F.part(); F.ell(7.5, 8.4, 7, 5.8, T, { flat: 0.5, f: (x, y, u, v) => { const a = Math.atan2(v * 1.2, u), d = Math.hypot(u, v * 1.2); return Math.sin(a * 2 + d * 1.5) * 0.42; } }); F.part({ shadow: false }); F.ell(7.5, 8.6, 1.7, 1.2, [0x1e4c84, 0x12305c, 0x12305c], { flat: 1 }); F.pxs(0xffffff, 2, 6, 4, 4, 11, 12, 13, 10); },
  // Skuggdansaren
  backstab(F, T) { huva(F, 5.4, 8.4, 0.95, SHADE); F.pxs(0xffffff, 4, 8, 6, 8); kniv(F, 14.6, 1.4, PI * 0.72, 8, BLADE, T); F.px(8, 12, RED[1]); F.px(8, 13, RED[2]); },
  vanish(F, T) { huva(F, 7.5, 6.6, 1, T); F.pxs(0xffffff, 6, 6, 8, 6); F.part({ line: false }); F.ell(3.6, 12.4, 3.4, 2, T, { dl: 0.2 }); F.ell(11, 12.8, 4, 2.2, T, { dl: 0.1 }); F.ell(7, 13.4, 3.6, 1.8, T, { dl: 0.25 }); },
  shadowstep(F, T) { for (const [x, y] of [[0, 0], [3.6, 1], [7, 2.4]]) { F.part({ shadow: false }); F.kedja([[7 + x, 0.8 + y, 0.3], [4.4 + x, 6 + y, 1.3], [1 + x, 11.4 + y, 0.3]], T); } F.pxs(0xffffff, 5, 5, 8, 6, 12, 7); },
  needle(F, T) { klinga(F, 2, 14, 14, 2, STEEL, 1.2); F.part({ shadow: false }); F.kedja([[12.6, 3.6, 0.5], [14.4, 7, 0.6], [11, 9.6, 0.6], [12.6, 13, 0.6], [8.4, 14.2, 0.4]], T); F.px(13, 3, INK); F.pxs(0xffffff, 3, 12, 2, 13); },
  dance(F, T) { bagen(F, 7.5, 7.5, 5.6, -2.6, 0.3, 0.3, 1.6, BLADE); bagen(F, 7.5, 7.5, 5.6, 0.55, 3.45, 0.3, 1.6, T); F.part(); F.cap(12.8, 9, 13, 11, 0.9, 0.9, GOLD); F.cap(2.2, 6, 2, 4, 0.9, 0.9, GOLD); F.px(7, 7, T[0]); F.px(8, 8, T[1]); },
  shadowclone(F, T) { huva(F, 10.6, 7, 0.9, T); F.pxs(T[0], 9, 7, 11, 7); huva(F, 5.4, 8.6, 1, SHADE); F.pxs(0xffe070, 4, 9, 6, 9); },
  midnight(F, T) { F.part(); F.ell(7.5, 7.5, 6.6, 6.6, [T[2], T[2], T[3], T[4], 0x140e2a], { flat: 0.3 }); F.part({ shadow: false }); F.ell(6.6, 7, 4, 4, [0xffffff, 0xfff4c0, 0xf4d880, 0xd0a048]); F.part({ line: false, shadow: false }); F.ell(8.6, 5.8, 3.4, 3.4, [T[3], T[3], T[3]], { flat: 1 }); F.pxs(VIT, 11, 4, 12, 10, 10, 12); F.part(); F.kedja([[14.6, 1.6, 0.3], [9, 8.6, 0.8], [1.6, 14.4, 0.3]], BLADE); },
  // Armborstskytten
  pierce(F, T) { F.part(); F.poly([[6, 2], [11, 1], [12, 13], [7, 15]], STEEL, { l: 0.2, bev: 0.35 }); F.pxs(INK, 8, 7, 9, 7, 8, 8, 9, 8, 10, 6, 7, 9, 10, 9); pil(F, 0.8, 9.6, 15, 6, T, { h: 3.4, b: 1.8 }); },
  trap(F) { F.part(); F.cap(1.6, 12.6, 13.4, 12.6, 1.4, 1.4, IRON, { dl: 0.2 }); for (const d of [-1, 1]) { F.part(); F.kedja([[7.5 + d * 6, 11.6, 1], [7.5 + d * 6.2, 7, 1], [7.5 + d * 3.4, 3.4, 0.9]], STEEL); for (let i = 0; i < 3; i++) F.poly([[7.5 + d * (5.6 - i * 0.6), 9.4 - i * 2.4], [7.5 + d * (5.6 - i * 0.6), 7.2 - i * 2.2], [7.5 + d * (2.4 - i * 0.5), 8.6 - i * 2.2]], BONE, { l: 0.5, bev: 0 }); } F.part(); F.ell(7.5, 12, 2, 1.2, RED); },
  spread(F) { pil(F, 7.5, 14.6, 1.6, 3.6, BLADE, { fj: false }); pil(F, 7.5, 14.6, 13.6, 3.6, BLADE, { fj: false }); pil(F, 7.5, 14.6, 7.5, 1, BLADE); },
  blastbolt(F) { small(F, 10.4, 5.2, 5); pil(F, 1.4, 14.2, 11, 4.6, IRON, { h: 3.4, b: 2 }); F.pxs(FIRE[1], 3, 5, 13, 12, 5, 2); },
  gizmo(F, T) { F.part(); F.poly([[1, 10], [5, 8], [5, 12]], T, { l: 0.1, bev: 0.3 }); F.part(); F.ell(7.6, 9.4, 4, 3.4, T); F.part(); F.ell(11.4, 5.6, 2.7, 2.6, T); F.poly([[13.4, 4.6], [15.8, 6.2], [13.4, 7]], IRON, { l: 0.3, bev: 0.2 }); F.px(12, 5, INK); F.px(11, 5, 0x9ad4cc); F.part(); F.kedja([[8.6, 7.6, 1.5], [5, 4, 1.1], [2.6, 1.6, 0.4]], BRASS, { dl: 0.1 }); F.part({ shadow: false }); F.ell(7.6, 10.4, 1.3, 1.3, IRON); F.pxs(IRON[1], 6, 13, 6, 14, 9, 13, 9, 14); },
  turret(F, T) { F.part(); F.cap(7, 9, 3, 14.4, 0.8, 0.7, WOOD); F.cap(7.6, 9, 12, 14.4, 0.8, 0.7, WOOD); F.cap(7.4, 9, 7.4, 14.6, 0.8, 0.7, WOOD); F.part(); F.rect(3, 5, 7, 5, T, { l: 0.25, bev: 0.35 }); F.part(); F.cap(9, 7, 14, 5.4, 1.2, 1, IRON, { dl: 0.2 }); F.px(15, 5, FIRE[1]); kugge(F, 5.6, 4.6, 2.6, GOLD); },
  masterwork(F, T) { F.part(); F.kedja([[2, 14, 2.4], [3.4, 9, 2.6], [6, 5.6, 2.8]], T, { f: (x, y) => ((x + y) % 3 ? 0 : -0.3) }); F.part(); F.cap(5, 3.6, 2, 0.8, 0.9, 0.4, BONE); F.cap(7.6, 3, 6.6, 0.4, 0.8, 0.4, BONE); F.part(); F.poly([[5, 3.6], [9, 3], [14, 5.4], [14, 7.4], [8, 8]], T, { l: 0.3, bev: 0.35 }); F.poly([[7, 8.6], [12.6, 9.6], [12, 11], [7, 10.6]], T, { l: 0, bev: 0.3 }); F.px(8, 5, 0x9ad4cc); F.px(9, 5, INK); F.pxs(FIRE[1], 13, 9, 14, 8, 15, 9); F.pxs(FIRE[2], 15, 10, 14, 10, 15, 11, 14, 11); F.pxs(BONE[0], 10, 8, 12, 8); },
};
const smallg = (F, x, y) => { F.part(); F.cap(x - 3.4, y + 1, x + 3.4, y + 1, 0.8, 0.8, ROCK); F.pxs(FIRE[1], x - 2, y - 1, x + 2, y - 1); };

// ritar motivet för en färdighet (T = tonernas sex heltal, ljus → mörk). null = inget motiv finns
export function ritaFardighet(id, T) {
  const f = MOTIV[id]; if (!f) return null;
  const F = Form(16, 16); f(F, T.slice(0, 5)); return F.bake();
}

// ======================================================================= KLASSERNAS OCH DE ÖVRIGA IKONERNA
Object.assign(IKON, {
  helm(F) { F.part(); F.kedja([[4, 3, 1.3], [8.6, 1.8, 1.6], [12.6, 4, 1.3], [13.4, 7.4, 0.6]], RED); F.part(); F.ell(7, 7.6, 5, 5, STEEL); F.rect(2, 8, 10, 6, STEEL, { rund: 'x' }); F.part({ shadow: false }); F.rect(2, 8, 8, 1, IRON, { l: -0.6, bev: 0 }); F.rect(5, 9, 1, 4, IRON, { l: -0.6, bev: 0 }); F.rect(2, 13, 10, 1, GOLD, { l: 0.3, bev: 0 }); F.pxs(GOLD[1], 5, 5, 5, 6, 5, 7); F.px(4, 5, STEEL[0]); },
  hat(F) { F.part(); F.ell(7.5, 12.4, 7, 2.2, PURP, { flat: 0.3 }); F.part(); F.kedja([[7, 10.4, 3.8], [7.6, 6, 2.6], [9.6, 2.8, 1.5], [12.6, 2.6, 0.5]], PURP); F.part({ shadow: false }); F.rect(4, 10, 8, 2, GOLD, { l: 0.3, bev: 0.2 }); F.px(7, 10, 0x9ad4cc); F.px(7, 11, 0x4f9d9a); F.pxs(GOLD[0], 6, 6, 9, 8); },
  hood(F) { huva(F, 7.8, 8.6, 1.16, r6(0x4e7a4a)); F.part({ shadow: false }); F.ell(7.2, 9.4, 2, 1.7, SKIN, { flat: 0.4, dl: -0.25 }); F.pxs(INK, 6, 9, 8, 9); F.rect(5, 11, 5, 2, WINE, { l: 0.2, bev: 0.2 }); },
  bow(F) { F.part({ shadow: false }); F.line(4, 2, 4, 13, BONE, 0.3); F.part(); F.kedja([[4, 1.4, 0.6], [8.6, 3.4, 1], [10.4, 7.5, 1.3], [8.6, 11.6, 1], [4, 13.6, 0.6]], WOOD); F.part({ shadow: false }); F.rect(9, 6, 3, 4, LEATHER, { l: 0.3, bev: 0.2 }); pil(F, 1.8, 7.5, 15, 7.5, BLADE, { h: 2.6, b: 1.6 }); },
  axe(F) { F.part(); F.cap(3.4, 14.4, 10, 3, 0.9, 0.9, WOOD); F.part(); F.poly([[8, 5.6], [5.6, 1.4], [1.6, 3.4], [1.4, 8], [5, 9.6]], STEEL, { l: 0.35, bev: 0.4 }); F.part(); F.poly([[9.4, 2.4], [13.4, 1.4], [14.8, 6], [12, 9.6], [8.6, 6.6]], STEEL, { l: 0.15, bev: 0.4 }); F.px(8, 5, GOLD[1]); F.px(9, 5, GOLD[2]); F.pxs(STEEL[0], 2, 4, 2, 5, 2, 6); },
  harp(F) { F.part({ shadow: false }); for (let i = 0; i < 4; i++) F.line(6 + i * 2, 3 + (i > 2 ? 1 : 0), 6 + i * 2, 12 - i * 2.2, BONE, 0.5); F.part(); F.kedja([[3.4, 2.4, 1.2], [3.6, 8, 1], [4.4, 13.4, 1.3]], GOLD); F.part(); F.kedja([[3.4, 2.4, 1.2], [7, 3, 0.9], [10, 1.6, 0.9], [13.4, 3, 1.1]], GOLD); F.part(); F.kedja([[13.4, 3.6, 1], [11, 9, 1], [4.8, 13.6, 1.2]], GOLD, { dl: -0.18 }); F.px(3, 2, VIT); },
  flask(F) { flaska(F, GREEN); F.pxs(GREEN[0], 8, 11, 9, 9, 7, 12); F.px(12, 4, GREEN[1]); F.px(13, 2, GREEN[0]); },
  harpoon(F) { F.part(); F.cap(2, 14, 10.6, 5.4, 0.9, 0.8, WOOD); F.part({ shadow: false }); F.kedja([[4, 13, 0.5], [7, 14, 0.5], [9, 11.6, 0.5], [12, 13, 0.4]], ROPE); F.part(); F.poly([[15.2, 0.8], [14, 7.6], [11.6, 5]], STEEL, { l: 0.15, bev: 0.4 }); F.poly([[15.2, 0.8], [8.4, 2], [11, 4.6]], STEEL, { l: 0.45, bev: 0.4 }); },
  dagger(F) { kniv(F, 2.6, 13.4, -PI / 4, 11.4, BLADE, PURP, r5(0x3a2c5c)); F.px(3, 13, PURP[0]); F.px(12, 3, 0xffffff); F.pxs(PURP[1], 12, 10, 13, 9); },
  crossbow(F) { F.part({ shadow: false }); F.line(5, 3, 7, 9, BONE, 0.4); F.line(12, 10, 7, 9, BONE, 0.3); F.part(); F.kedja([[4.6, 2.4, 0.6], [8.6, 2.6, 1], [12.4, 6.6, 1], [12.8, 10.6, 0.6]], STEEL); F.part(); F.cap(2.4, 13.6, 11, 4.4, 1.3, 1, WOOD); F.part(); F.poly([[15, 0.8], [13.6, 4.6], [11.2, 2.4]], BLADE, { l: 0.4, bev: 0.3 }); F.cap(11, 4.6, 13, 2.8, 0.5, 0.5, WOOD); F.px(6, 10, GOLD[1]); F.px(7, 9, GOLD[0]); },
  risk(F) { F.part(); F.cap(4.6, 11, 13.6, 2, 1.2, 0.4, BLADE); F.cap(3, 8.6, 6.8, 12.4, 0.8, 0.8, GOLD); F.cap(1.8, 14, 4, 11.8, 0.9, 0.9, LEATHER); F.part(); F.cap(10.4, 11, 1.4, 2, 1.2, 0.4, BLADE); F.cap(12, 8.6, 8.2, 12.4, 0.8, 0.8, GOLD); F.cap(13.2, 14, 11, 11.8, 0.9, 0.9, LEATHER); },
  eye(F) { F.part(); F.poly([[0.8, 8], [4.6, 4], [11.4, 4], [15.2, 8], [11.4, 12], [4.6, 12]], BONE, { l: 0.5, bev: 0.15 }); F.part({ shadow: false }); F.ell(7.5, 7.5, 3.2, 3.2, r6(0x4f9d9a), { flat: 0.3 }); F.part({ line: false, shadow: false }); F.ell(7.5, 7.5, 1.4, 1.6, [INK, INK, INK], { flat: 1 }); F.px(6, 6, 0xffffff); F.pxs(DARKW[2], 3, 2, 7, 1, 8, 1, 12, 2); },
  shell(F) { F.part(); F.rect(6, 11, 4, 3, GOLD, { l: 0.1, bev: 0.3 }); F.part(); F.ell(7.5, 7, 6.4, 5.8, r6(0xf0a890), { f: (x, y) => { const a = Math.atan2(y - 14, x - 7.5); return Math.sin(a * 14) * 0.24; } }); F.pxs(VIT, 4, 3, 7, 2, 3, 6); },
  snow(F) { MOTIV.blizzard(F, [0xffffff, 0xe4f6ff, 0xb0dcf8, 0x78b0e4, 0x4878b4]); },
  paw(F) { const C = r6(0x9a6a44); F.part(); F.ell(7.5, 10.6, 4.2, 3.4, C); for (const [x, y, r] of [[2.8, 6.8, 0.4], [5.6, 3.6, 0.15], [9.6, 3.6, -0.15], [12.4, 6.8, -0.4]]) { F.part(); F.ell(x, y, 1.6, 2.1, C, { rot: -r }); } F.part({ line: false, shadow: false }); F.ell(7.5, 11, 2.4, 1.7, r5(0xf0b8a0), { flat: 0.4 }); },
  news(F) { F.part(); F.poly([[1, 4], [15, 3], [15, 11.6], [1, 12.6]], RED, { l: 0.25, bev: 0.35 }); F.part({ shadow: false }); F.poly(star(7.4, 7.4, 4, 1.7), GOLD, { l: 0.4, bev: 0.35 }); F.px(7, 5, VIT); },
});
