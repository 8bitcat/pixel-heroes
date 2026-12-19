// Stridens effekter (Carl 18 dec: «coola effekter … vi måste kunna se spells … buff eller shield runt gubbarna»).
// Allt är pixelgrafik ritad i kod: kluster i 3–5 toner, mörk kontur där det hjälper, heltalslägen, ingen utjämning.
// strid.js lägger effekter i en lista ({ k, x, y, t, d, … }) och ritar dem med drawFx. Auror kring figurerna ritas
// med auraBack/auraFront så länge buffen är aktiv, och cutIn ritar genombrottets bild av hjälten.
import { text, textW } from './font.js';
import { drawHeroAt, bust } from './stridshjalte.js';

const OUT = '#2a1c1e', VIT = '#fff8ec';
export const TON = {
  fire: ['#fff8d0', '#ffe070', '#ffa838', '#e85a24', '#a02c1c', '#4a1c1c'],
  ice: ['#ffffff', '#d0f4ff', '#8cd4f4', '#4c98d8', '#2c5ca8', '#1c2c5c'],
  bolt: ['#ffffff', '#fff8a0', '#ffd840', '#e89c20', '#8c5c20', '#3c3470'],
  holy: ['#ffffff', '#fff8d0', '#ffe488', '#e8b048', '#9c6c28', '#5c3c1c'],
  heal: ['#f4ffd0', '#c8f888', '#7cd450', '#3c9c3c', '#1c6030', '#143c24'],
  dark: ['#f8e0ff', '#dca8f8', '#a868e0', '#6c3cb0', '#40207c', '#22123c'],
  venom: ['#f0ffb0', '#b8ec58', '#74b83c', '#7a4ca8', '#4a2470', '#2a143c'],
  ink: ['#9098c0', '#5c608c', '#34345c', '#201c34', '#16121e', '#0c0a12'],
  earth: ['#f0d8a8', '#c89c60', '#946434', '#643c20', '#3c2416', '#22140e'],
  steel: ['#ffffff', '#e4ecf8', '#a8bcd8', '#6c84ac', '#44547c', '#2a3050'],
  blood: ['#fff0e0', '#ffc0a0', '#f07858', '#c83c3c', '#84202c', '#48141c'],
  water: ['#f0ffff', '#b8ecf8', '#6cc4e4', '#3e9ad0', '#2a70b0', '#1e4c84'],
  gold: ['#ffffff', '#fff0a0', '#f6d050', '#d8a030', '#a87020', '#5c3c14'],
  dust: ['#f4ecd8', '#d8c8a8', '#b0a080', '#847458', '#5c5040', '#3c342c'],
  spore: ['#fcffd0', '#e8f080', '#b8c850', '#7c9038', '#4c5c28', '#2c341c'],
  rose: ['#ffe8f0', '#ffb0c8', '#f07898', '#c04870', '#84284c', '#4c1430'],
  acid: ['#f8ffc0', '#d8f460', '#a0d838', '#5ca02c', '#2c6428', '#16341c'],
  smoke: ['#f0ece8', '#d0c8c8', '#a09aa4', '#6c6878', '#44404c', '#28242c'],
  shade: ['#e8e0ff', '#b0a0e8', '#7460c0', '#48388c', '#2a2058', '#140e2a'],
  brass: ['#ffffff', '#ffe8a0', '#e8b850', '#b88030', '#7c5020', '#40280c'],
};
export const BUFF_TON = { protect: 'water', brave: 'blood', haste: 'gold', regen: 'heal', taunt: 'fire', guard: 'steel', weak: 'dark', sleep: 'ice', poison: 'venom', stun: 'bolt', slow: 'steel', shadow: 'shade', burn: 'fire', cover: 'steel', angel: 'holy', bunch: 'dust', clone: 'shade', turret: 'brass' };
const PI = Math.PI, TAU = PI * 2;
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const hs = (i, s = 0) => { let n = (Math.imul(i | 0, 374761393) + Math.imul(s | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = (k) => 1 - (1 - k) * (1 - k);
const al = (c, a) => { c.globalAlpha = a < 0.2 ? 0.2 : a < 0.45 ? 0.4 : a < 0.7 ? 0.65 : 1; };   // platta steg, ingen mjuk toning
function disc(c, cx, cy, r, col) {
  cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r); c.fillStyle = col;
  if (r <= 0) { c.fillRect(cx, cy, 1, 1); return; }
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r + r * 0.8 - y * y)); c.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
}
function ell(c, cx, cy, rx, ry, col) {
  cx = Math.round(cx); cy = Math.round(cy); rx = Math.round(rx); ry = Math.max(1, Math.round(ry)); c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + ry * 0.6)))); c.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
}
// kula i toner med kontur: T = ramp ljus → mörk
function blob(c, cx, cy, r, T, o = 1) {
  r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy);
  if (r <= 0) { R(c, cx, cy, 1, 1, T[2]); return; }
  if (o) disc(c, cx, cy, r + 1, T[5] || OUT);
  disc(c, cx, cy, r, T[3]); if (r > 1) disc(c, cx - (r > 3 ? 1 : 0), cy - 1, r - 1, T[2]); if (r > 2) disc(c, cx - 1, cy - 1, r - 2, T[1]); if (r > 3) disc(c, cx - 1, cy - 2, r - 4, T[0]); else if (r > 1) R(c, cx - 1, cy - 1, 1, 1, T[0]);
}
function ring(c, cx, cy, rx, ry, col, o = {}) {
  const n = o.n || Math.max(8, Math.ceil((rx + ry) * 3.3)), sz = o.sz || 1, gap = o.gap || 1, ph = o.ph || 0, a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU; c.fillStyle = col;
  for (let i = 0; i < n; i++) { if (gap > 1 && (i % gap)) continue; const a = a0 + (a1 - a0) * i / n + ph; c.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), sz, sz); }
}
function line(c, x0, y0, x1, y1, col, th = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = th >> 1; c.fillStyle = col;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, th, th);
}
// fyruddig gnista med vit kärna
function spark(c, x, y, r, col, core = '#ffffff') {
  x = Math.round(x); y = Math.round(y); r = Math.round(r);
  if (r <= 0) { R(c, x, y, 1, 1, col); return; }
  R(c, x - r, y, r * 2 + 1, 1, col); R(c, x, y - r, 1, r * 2 + 1, col);
  if (r > 2) { R(c, x - 1, y - 1, 3, 3, col); R(c, x - 1, y, 3, 1, core); R(c, x, y - 1, 1, 3, core); } else R(c, x, y, 1, 1, core);
}
function diamond(c, x, y, rx, ry, col) { x = Math.round(x); y = Math.round(y); c.fillStyle = col; for (let d = -ry; d <= ry; d++) { const w = Math.round(rx * (1 - Math.abs(d) / (ry + 0.5))); c.fillRect(x - w, y + d, w * 2 + 1, 1); } }
// kristall/spets från (bx, by) i riktningen (dx, dy): ljus sida, mörk sida, vit rygg, mörk kontur
function shard(c, bx, by, dx, dy, len, wid, T) {
  const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; const px = -dy, py = dx;
  for (let pass = 0; pass < 2; pass++) for (let s = 0; s <= len; s++) {
    const k = s / Math.max(1, len), w = wid * (k < 0.3 ? 0.45 + k / 0.3 * 0.55 : (1 - k) / 0.7), cx = bx + dx * s, cy = by + dy * s;
    if (!pass) { for (let q = -w - 1; q <= w + 1; q += 0.5) R(c, cx + px * q, cy + py * q, 1, 1, T[5]); if (s === len) R(c, cx + dx, cy + dy, 1, 1, T[5]); }
    else for (let q = -w; q <= w; q += 0.5) R(c, cx + px * q, cy + py * q, 1, 1, Math.abs(q) < 0.4 ? T[0] : (q * (px < 0 || (px === 0 && py < 0) ? 1 : -1)) > 0 ? T[1] : T[3]);
  }
}
// droppformad låga som står upp från (x, y)
function flame(c, x, y, h, T, seed, t) {
  const fl = Math.floor(t * 14 + seed) % 3;
  for (let i = 0; i < h; i++) { const k = i / h, w = Math.round((k < 0.35 ? 0.5 + k * 1.4 : (1 - k) * 1.5) * h * 0.34), sway = Math.round(Math.sin(k * 3 + fl * 2 + seed) * k * 1.6); R(c, x - w - 1 + sway, y - i, w * 2 + 3, 1, T[4]); }
  for (let i = 0; i < h; i++) { const k = i / h, w = Math.round((k < 0.35 ? 0.5 + k * 1.4 : (1 - k) * 1.5) * h * 0.34), sway = Math.round(Math.sin(k * 3 + fl * 2 + seed) * k * 1.6); R(c, x - w + sway, y - i, w * 2 + 1, 1, T[3]); if (w > 1) R(c, x - w + 1 + sway, y - i, w * 2 - 1, 1, T[2]); if (w > 2 && k < 0.6) R(c, x - w + 2 + sway, y - i, w * 2 - 3, 1, k < 0.3 ? T[0] : T[1]); }
}
// blixt mellan två punkter: mörk kant, gul, vit kärna, hackig bana som byts några gånger i sekunden
function lightning(c, xa, ya, xb, yb, seed, th, T) {
  const len = Math.hypot(xb - xa, yb - ya), n = Math.max(2, Math.round(len / 7)), nx = -(yb - ya) / (len || 1), ny = (xb - xa) / (len || 1), pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, j = i === 0 || i === n ? 0 : (hs(i, seed) - 0.5) * 12; pts.push([xa + (xb - xa) * k + nx * j, ya + (yb - ya) * k + ny * j]); }
  const pass = (col, w) => { for (let i = 0; i < n; i++) line(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, w); };
  if (th > 1) pass(T[5], th + 2); pass(T[2], th); if (th > 1) pass(T[0], Math.max(1, th - 2));
  return pts;
}
// not: huvud, skaft och flagga
function note(c, x, y, col, dub) {
  x = Math.round(x); y = Math.round(y);
  R(c, x - 1, y - 1, 5, 4, OUT); R(c, x + 2, y - 8, 3, 9, OUT); R(c, x + 3, y - 8, 4, 4, OUT);
  R(c, x, y, 3, 2, col); R(c, x + 3, y - 7, 1, 8, col); R(c, x + 4, y - 7, 2, 2, col);
  if (dub) { R(c, x + 6, y - 6, 4, 9, OUT); R(c, x + 4, y - 2, 4, 4, OUT); R(c, x + 5, y - 1, 3, 2, col); R(c, x + 7, y - 5, 1, 5, col); R(c, x + 4, y - 7, 4, 1, col); }
}
function coin(c, x, y, fr) { x = Math.round(x); y = Math.round(y); const w = fr % 2 ? 1 : 2; R(c, x - w, y - 2, w * 2 + 1, 5, OUT); R(c, x - w + 1 - (w === 1 ? 1 : 0), y - 1, w * 2 - 1 + (w === 1 ? 2 : 0), 3, '#f6d050'); R(c, x - (w === 2 ? 1 : 0), y - 1, 1, 1, '#fff0a0'); R(c, x + (w === 2 ? 1 : 0), y + 1, 1, 1, '#d8a030'); }
// pil eller harpun med spetsen i (x, y) och riktningen (dx, dy)
function arrowSpr(c, x, y, dx, dy, harp) {
  const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; const L = harp ? 12 : 9;
  line(c, x - dx * L, y - dy * L, x + dx, y + dy, OUT, 3);
  line(c, x - dx * L, y - dy * L, x - dx * 2, y - dy * 2, harp ? '#6c84ac' : '#c98e52', 1);
  line(c, x - dx * 2, y - dy * 2, x, y, '#ffffff', 1); R(c, x - dx * 2 - dy, y - dy * 2 + dx, 1, 1, '#a8bcd8'); R(c, x - dx * 2 + dy, y - dy * 2 - dx, 1, 1, '#a8bcd8');
  if (!harp) { R(c, x - dx * L - dy, y - dy * L + dx, 1, 1, '#e8604c'); R(c, x - dx * L + dy, y - dy * L - dx, 1, 1, '#e8604c'); R(c, x - dx * (L - 1), y - dy * (L - 1), 1, 1, '#ff9a84'); }
}
const arcPos = (e, k) => [e.x + (e.x1 - e.x) * k, e.y + (e.y1 - e.y) * k - Math.sin(k * PI) * (e.arc || 0)];
// partiklar som sprängs utåt från (x, y) med tyngd
function burst(c, x, y, t, n, sp, T, seed, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = hs(i, seed) * TAU, v = sp * (0.45 + hs(i, seed + 1) * 0.75), life = (o.life || 0.4) * (0.6 + hs(i, seed + 2) * 0.5); if (t > life) continue;
    const k = t / life, px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t * (o.sq || 1) - (o.up || 0) * t + (o.g ?? 120) * t * t;
    const col = T[k < 0.3 ? 1 : k < 0.6 ? 2 : 3], big = (o.big || 0) && i % 3 === 0 && k < 0.6;
    if (o.out) R(c, px - 1, py - 1, big ? 4 : 3, big ? 4 : 3, T[5]);
    R(c, px, py, big ? 2 : 1, big ? 2 : 1, col); if (o.tail) R(c, px - Math.cos(a) * 2, py - Math.sin(a) * 2, 1, 1, T[3]);
  }
}
// rökmoln i raster (varannan bildpunkt), för slutet av explosioner
function smoke(c, x, y, r, col, ph = 0) { x = Math.round(x); y = Math.round(y); r = Math.round(r); c.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r + r - dy * dy)); for (let dx = -w; dx <= w; dx++) if ((dx + dy + ph) & 1) c.fillRect(x + dx, y + dy, 1, 1); } }

// ======================================================================= EFFEKTERNA
// x0, y0 = scenens övre vänstra hörn. E = { top, w, h } (scenens kant, för blixtar och pelare uppifrån)
export function drawFx(c, e, x0, y0, E) {
  const t = e.t; if (t < 0) return;
  const x = x0 + e.x, y = y0 + e.y, d = e.d || 0.6, k = cl(t / d), T = TON[e.ton] || e.T || TON.steel, top = y0;
  switch (e.k) {
    case 'arc': {   // vapnets svep: en skära som är tjockast i mitten, vit ytterkant och färgad insida
      const k1 = cl(t / 0.07), k0 = cl((t - 0.08) / 0.13), r = e.r, n = Math.ceil(r * Math.abs(e.a1 - e.a0) * 1.4), sy = e.sy || 1;
      for (let i = Math.floor(k0 * n); i <= k1 * n; i++) {
        const q = i / n, a = e.a0 + (e.a1 - e.a0) * q, th = Math.round(1 + Math.sin(q * PI) * (e.th || 5) * (1 - k0 * 0.6)), cs = Math.cos(a), sn = Math.sin(a) * sy;
        R(c, x + cs * (r + 1), y + sn * (r + 1), 1, 1, T[4]);
        for (let j = 0; j < th; j++) R(c, x + cs * (r - j), y + sn * (r - j), 1, 1, j === 0 ? T[0] : j < th * 0.45 ? T[1] : j < th * 0.8 ? T[2] : T[3]);
      }
      if (k1 >= 1 && t < 0.16) { const a = e.a1; spark(c, x + Math.cos(a) * r, y + Math.sin(a) * r * sy, 2, T[1]); }
      break;
    }
    case 'hit': {   // träff: vit stjärnsmäll, strålar och gnistor
      const big = e.big ? 1.5 : 1;
      if (t < 0.06) { diamond(c, x, y, Math.round(7 * big), Math.round(7 * big), T[5] || OUT); diamond(c, x, y, Math.round(6 * big), Math.round(6 * big), T[1]); diamond(c, x, y, Math.round(4 * big), Math.round(4 * big), '#ffffff'); }
      else if (t < 0.2) {
        const q = (t - 0.06) / 0.14, r0 = (3 + q * 9) * big, r1 = (8 + q * 10) * big;
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + (e.seed || 0), cs = Math.cos(a), sn = Math.sin(a), l1 = i % 2 ? r1 * 0.7 : r1; line(c, x + cs * r0, y + sn * r0, x + cs * l1, y + sn * l1, T[5] || OUT, 3); line(c, x + cs * r0, y + sn * r0, x + cs * l1, y + sn * l1, i % 2 ? T[2] : T[0], 1); }
        if (q < 0.5) spark(c, x, y, Math.round(3 * big), T[1]);
      }
      burst(c, x, y, t, e.big ? 12 : 7, 85 * big, T, (e.seed || 0) * 7 + 3, { life: 0.32, tail: 1, g: 160 });
      break;
    }
    case 'bigimpact': {   // tung smäll: vit skiva, ring som växer, strålar och grus
      if (t < 0.07) { disc(c, x, y, 11, T[5]); disc(c, x, y, 10, T[1]); disc(c, x, y, 7, '#ffffff'); }
      else { const q = cl((t - 0.07) / 0.3), r = 8 + eo(q) * 18; if (q < 1) { ring(c, x, y, r, r * 0.8, T[5], { sz: 3 }); ring(c, x, y, r, r * 0.8, q < 0.5 ? T[0] : T[2], { sz: q < 0.6 ? 2 : 1, gap: q > 0.7 ? 2 : 1 }); }
        if (q < 0.6) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4, r0 = 5 + q * 16, r1 = 13 + q * 22; line(c, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, T[5], 3); line(c, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, T[1], 1); } }
      burst(c, x, y, t, 14, 110, T, 31, { life: 0.42, big: 1, out: 1, g: 200 });
      break;
    }
    case 'claw': {   // tre klor river snett
      const dir = e.dir || 1;
      for (let i = 0; i < 3; i++) {
        const ti = t - i * 0.03; if (ti < 0) continue; const k1 = cl(ti / 0.06), k0 = cl((ti - 0.12) / 0.12), L = 16, ox = (i - 1) * 6 * dir, oy = (1 - i) * 3;
        for (let s = Math.floor(k0 * L); s <= k1 * L; s++) { const q = s / L, w = Math.round(Math.sin(q * PI) * 2), px = x + ox + (s - L / 2) * 0.75 * dir, py = y + oy + (s - L / 2) * 0.95; R(c, px - w - 1, py, w * 2 + 3, 1, T[5]); R(c, px - w, py, w * 2 + 1, 1, w > 1 ? T[0] : T[2]); if (w > 1) R(c, px + w * dir, py, 1, 1, T[3]); }
      }
      burst(c, x, y, t - 0.05, 5, 60, T, 5, { life: 0.25 });
      break;
    }
    case 'xslash': {   // två långa hugg i kors
      for (let i = 0; i < 2; i++) {
        const ti = t - i * 0.05; if (ti < 0) continue; const k1 = cl(ti / 0.05), k0 = cl((ti - 0.1) / 0.14), L = e.len || 26, sg = (i ? -1 : 1) * (e.flip ? -1 : 1);
        for (let s = Math.floor(k0 * L); s <= k1 * L; s++) { const q = s / L, w = Math.round(Math.sin(q * PI) * 1.6), px = x + (s - L / 2) * sg, py = y + (s - L / 2) * 0.7; R(c, px, py - w - 1, 1, w * 2 + 3, T[5]); R(c, px, py - w, 1, w * 2 + 1, w ? T[0] : T[1]); if (w) R(c, px, py + w, 1, 1, T[2]); }
      }
      break;
    }
    case 'punch': {   // knytnävens fartstreck
      for (let i = 0; i < 4; i++) { const L = (10 + i * 3) * (1 - k), yy = y - 5 + i * 3; if (L > 1) { R(c, x - L, yy, L, 1, i % 2 ? T[1] : T[0]); } }
      break;
    }
    case 'arrow': {   // pil eller harpun som flyger
      const kq = e.back ? 1 - k : k, [px, py] = arcPos(e, kq), [qx, qy] = arcPos(e, Math.max(0, kq - 0.05));   // back = harpunen halas hem i linan
      const dx = px - qx || (e.x1 - e.x), dy = py - qy || (e.y1 - e.y);
      if (e.harp) line(c, x, y, x0 + px, y0 + py, '#d8c8ac', 1);
      const n = Math.hypot(dx, dy) || 1; for (let i = 0; i < 3; i++) R(c, x0 + px - dx / n * (12 + i * 4), y0 + py - dy / n * (12 + i * 4), 2, 1, i ? '#d8c8ac' : '#ffffff');
      arrowSpr(c, x0 + px, y0 + py, dx, dy, e.harp);
      break;
    }
    case 'flask': {   // alkemistens flaska snurrar i en båge; brygden lyser i sin färg
      const [px, py] = arcPos(e, k), fx = Math.round(x0 + px), fy = Math.round(y0 + py), big = e.big ? 1 : 0, fr = Math.floor(t * 16) % 4;
      for (let i = 1; i < 4; i++) { const kk = k - i * 0.06; if (kk > 0) { const [tx, ty] = arcPos(e, kk); R(c, x0 + tx, y0 + ty, i > 1 ? 1 : 2, i > 1 ? 1 : 2, T[i < 2 ? 1 : 3]); } }
      const nx = [0, 1, 0, -1][fr], ny = [-1, 0, 1, 0][fr], r = 3 + big;
      disc(c, fx, fy, r + 1, OUT); R(c, fx + nx * (r + 2) - 1, fy + ny * (r + 2) - 1, 3, 3, OUT); R(c, fx + nx * (r + 1) - 1, fy + ny * (r + 1) - 1, 3, 3, OUT);
      disc(c, fx, fy, r, T[2]); R(c, fx + 1, fy + 1, r - 1, r - 1, T[3]); R(c, fx - r + 1, fy - 1, r, 1, T[0]); R(c, fx - 1, fy - r + 1, 2, 1, '#d0f4ff');
      R(c, fx + nx * (r + 1), fy + ny * (r + 1), 1, 1, '#d0f4ff'); R(c, fx + nx * (r + 2), fy + ny * (r + 2), 1, 1, '#c98e52');
      break;
    }
    case 'smokepuff': {   // rökpuff: klot som väller ut, tunnas ut i raster och stiger
      const g = eo(cl(t / 0.12)), fade = cl((d - t) / (d * 0.55)), R0 = e.r || 9, n = e.n || 6;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + (e.seed || 0), rr = R0 * 0.75 * g, px = x + Math.cos(a) * rr * 1.3 + Math.sin(t * 4 + i), py = y + Math.sin(a) * rr * 0.8 - t * 14, br = Math.round(R0 * (0.5 + hs(i, 3) * 0.3) * g * (0.45 + fade * 0.55));
        if (br < 1) continue;
        if (fade < 0.55) smoke(c, px, py, br, T[i % 2 ? 2 : 3], i); else { disc(c, px, py, br + 1, T[5]); disc(c, px, py, br, T[3]); disc(c, px - 1, py - 1, Math.max(0, br - 2), T[2]); if (br > 3) R(c, px - br / 2, py - br / 2, 2, 1, T[1]); }
      }
      break;
    }
    case 'knife': {   // kastkniv som snurrar
      const [px, py] = arcPos(e, k), fx = Math.round(x0 + px), fy = Math.round(y0 + py), a = t * 34 * (e.dir || 1), dx = Math.cos(a), dy = Math.sin(a);
      for (let i = 1; i < 4; i++) { const kk = k - i * 0.08; if (kk > 0) { const [tx, ty] = arcPos(e, kk); R(c, x0 + tx, y0 + ty, 2, 1, i < 2 ? '#ffffff' : T[2]); } }
      line(c, fx - dx * 5, fy - dy * 5, fx + dx * 5, fy + dy * 5, OUT, 3); line(c, fx - dx * 4, fy - dy * 4, fx - dx, fy - dy, '#8a5a3c', 1); line(c, fx, fy, fx + dx * 4, fy + dy * 4, e.ton ? T[1] : '#e4ecf8', 1); R(c, fx + dx * 4, fy + dy * 4, 1, 1, '#ffffff');
      break;
    }
    case 'bult': {   // armborstets bult: rak och snabb, med en ljus strimma efter sig
      const X1 = x0 + e.x1, Y1 = y0 + e.y1, px = x + (X1 - x) * k, py = y + (Y1 - y) * k, n = Math.hypot(X1 - x, Y1 - y) || 1, ux = (X1 - x) / n, uy = (Y1 - y) / n, L = Math.min(44, n * k);
      line(c, px - ux * L, py - uy * L, px - ux * 8, py - uy * 8, T[1], 1); line(c, px - ux * 8, py - uy * 8, px + ux, py + uy, OUT, 3); line(c, px - ux * 7, py - uy * 7, px - ux * 2, py - uy * 2, '#c98e52', 1); line(c, px - ux * 2, py - uy * 2, px, py, '#ffffff', 1);
      R(c, px - ux * 7 - uy, py - uy * 7 + ux, 1, 1, T[2]); R(c, px - ux * 7 + uy, py - uy * 7 - ux, 1, 1, T[2]);
      break;
    }
    case 'net': {   // nätet vecklar ut sig i luften och lägger sig över målet
      const fl = e.fly || 0.3, q = cl(t / fl), [px, py] = arcPos(e, q), sag = q >= 1 ? Math.min(4, (t - fl) * 30) : 0, cx = x0 + px, cy = y0 + py + sag, r = Math.round(3 + eo(q) * (e.r || 13)), fade = cl((d - t) / 0.2);
      al(c, fade);
      for (let i = -3; i <= 3; i++) { const u = i * r / 3.3, wd = Math.round(Math.sqrt(1 - (i / 3.3) ** 2) * r); line(c, cx - wd, cy + u, cx + wd, cy + u, OUT, 1); line(c, cx + u, cy - wd, cx + u, cy + wd, OUT, 1); }
      for (let i = -3; i <= 3; i++) { const u = i * r / 3.3, wd = Math.round(Math.sqrt(1 - (i / 3.3) ** 2) * r); for (let j = -wd; j <= wd; j += 2) { R(c, cx + j, cy + u, 1, 1, i % 2 ? T[1] : T[2]); R(c, cx + u, cy + j, 1, 1, i % 2 ? T[2] : T[1]); } }
      ring(c, cx, cy, r, r, T[3]);
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4 + (q < 1 ? t * 9 : 0); R(c, cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r - 1, 3, 3, OUT); R(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, '#a8bcd8'); }
      c.globalAlpha = 1;
      break;
    }
    case 'rope': {   // linan mellan harpuneraren och bytet (fn ger bytets läge just nu)
      const p1 = e.fn ? e.fn() : [e.x1, e.y1], xb = x0 + p1[0], yb = y0 + p1[1], n = 10, sagg = (e.sag ?? 6) * (1 - k);
      let lx = x, ly = y; for (let i = 1; i <= n; i++) { const q = i / n, qx = x + (xb - x) * q, qy = y + (yb - y) * q + Math.sin(q * PI) * sagg; line(c, lx, ly, qx, qy, i % 2 ? '#d8c8ac' : '#b0a080', 1); lx = qx; ly = qy; }
      arrowSpr(c, xb, yb, xb - x, yb - y, true);
      break;
    }
    case 'wave': {   // flodvåg som rullar över planen
      const wx = x + (x0 + e.x1 - x) * k, H = e.h || 34, env = Math.min(1, k * 5) * (k > 0.8 ? (1 - k) * 5 : 1);
      ell(c, wx + 30, y + 1, 34, 2, T[4]);
      for (let i = -3; i < 64; i++) {   // en mjuk vågrygg, en bildpunkt i taget: brant front med kam som välter över, lång rygg bakom
        const u = Math.max(0, i) / 64, hh = Math.round(H * env * Math.sin(Math.min(1, (i + 4) / 11) * PI / 2) * Math.pow(1 - u, 0.75) + Math.sin(t * 16 + i * 0.35) * 1.5); if (hh < 2) continue;
        const bx = Math.round(wx) + i, top = y - hh;
        R(c, bx, top - 1, 1, hh + 2, T[5]); R(c, bx, top, 1, hh, T[3]);
        R(c, bx, top, 1, Math.max(2, Math.round(hh * 0.45)), T[2]); R(c, bx, top, 1, i < 14 ? 3 : 2, T[0]);
        if ((i + Math.floor(t * 30)) % 9 < 5 && hh > 9) R(c, bx, top + 4 + (i % 3), 1, 1, T[1]);
        if (i % 7 === 3 && hh > 12) R(c, bx, y - Math.round(hh * 0.4), 1, Math.round(hh * 0.3), T[4]);
      }
      { const ch = Math.round(H * env); if (ch > 8) { for (let j = 0; j < 4; j++) { const cx = Math.round(wx) + 2 - j * 3, cy = y - ch + 1 + j * j; disc(c, cx, cy, 4 - (j > 2), T[5]); } for (let j = 0; j < 4; j++) { const cx = Math.round(wx) + 2 - j * 3, cy = y - ch + 1 + j * j; disc(c, cx, cy, 3 - (j > 2), j % 2 ? T[1] : T[0]); } } }
      for (let i = 0; i < 8; i++) { const ph = (t * 3 + i * 0.31) % 1; R(c, wx - 4 - ph * 12 + i * 3, y - H * env * (0.4 + hs(i, 2) * 0.7) - ph * 8, 2, 2, ph < 0.5 ? T[0] : T[1]); }
      break;
    }
    case 'geyser': {   // vattenpelaren som slår upp under bytet (rapporten a110): fyra blå toner, skum, droppar och en våg över marken
      const up = eo(cl(t / 0.14)), fade = cl((d - t) / 0.3), H = Math.round((e.h || 90) * up * (0.35 + 0.65 * fade)), hw = Math.max(6, Math.round(Math.min(30, (e.w || 22) * 0.36) * (0.6 + 0.4 * fade))), X = Math.round(x), top = y - H;
      // pölen pelaren står i
      ell(c, X, y + 1, hw * (1.9 + k), 4, T[5]); ell(c, X, y + 1, hw * (1.8 + k), 3, T[4]); ell(c, X, y, hw * (1.3 + k * 0.8), 2, T[1]);
      // pelaren, en rad i taget: bred fot, smal midja som böljar uppåt, ljus vänsterkant och mörk högerkant
      const half = (v) => Math.max(2, Math.round(hw * (0.72 + 0.75 * Math.pow(1 - v, 5) + 0.1 * Math.sin(v * 8 - t * 16) + 0.12 * v)));
      for (let yy = top; yy <= y; yy++) {
        const v = (y - yy) / Math.max(1, H), hf = half(v), sw = Math.round(Math.sin(v * 5 + t * 9) * 1.5 * v), l = X - hf + sw, wd = hf * 2 + 1;
        R(c, l - 1, yy, wd + 2, 1, T[5]);
        const a1 = Math.round(wd * 0.26), a2 = Math.round(wd * 0.72);
        R(c, l, yy, a1, 1, T[2]); R(c, l + a1, yy, a2 - a1, 1, T[3]); R(c, l + a2, yy, wd - a2, 1, T[4]);
        if (v > 0.06 && v < 0.9) R(c, l + Math.max(1, Math.round(wd * 0.14)), yy, hf > 9 ? 2 : 1, 1, T[1]);   // glansen
      }
      // strimmor som rusar uppåt i vattnet
      const hmin = Math.round(hw * 0.6);
      for (let i = -hmin; i <= hmin; i++) { if (hs(i + 60, 3) < 0.6) continue; const ci = i < -hmin * 0.45 ? 1 : i < hmin * 0.45 ? 2 : 3, ph = Math.floor(t * 150 + hs(i + 60, 5) * 40) % 24; for (let yy = top + 6 + (24 - ph) % 24; yy < y - 12; yy += 24) R(c, X + i, yy, 1, 7, T[ci]); }
      // skummet i toppen: vita klot som bubblar
      if (H > 8) {
        const n = Math.max(4, Math.round(hw / 3)), P = [];
        for (let j = 0; j < n; j++) { const u = n > 1 ? j / (n - 1) * 2 - 1 : 0; P.push([X + Math.round(u * hw * 0.95), Math.round(top + 2 + u * u * 4 + Math.sin(t * 18 + j * 1.9) * 2), 3 + (j % 2) + (hw > 20 ? 1 : 0)]); }
        for (const [px, py, r] of P) disc(c, px, py, r + 1, T[5]);
        for (const [px, py, r] of P) disc(c, px, py, r, T[1]);
        for (const [px, py, r] of P) disc(c, px - 1, py - 1, r - 1, VIT);
      }
      // skum kring foten
      for (let j = 0; j < 6; j++) { const px = X + Math.round((j / 5 * 2 - 1) * (hw * 1.5 + 3)), py = y - 1 + (j % 2) - Math.round(Math.abs(Math.sin(t * 14 + j * 2.1)) * 2); disc(c, px, py, 3, T[5]); disc(c, px, py, 2, j % 2 ? VIT : T[0]); }
      // dropparna: kastas ut från toppen och faller i en båge, med ett litet plask när de landar
      for (let j = 0; j < 14; j++) {
        const t0 = 0.06 + hs(j, 11) * 0.32, tt = t - t0; if (tt < 0) continue;
        const vx = (hs(j, 12) - 0.5) * (90 + hw * 3), vy = 60 + hs(j, 13) * 90, px = Math.round(X + vx * tt), py = Math.round(y - (e.h || 90) * 0.9 - vy * tt + 190 * tt * tt);
        if (py >= y) { const land = (vy + Math.sqrt(vy * vy + 4 * 190 * (e.h || 90) * 0.9)) / 380; if (tt - land < 0.09) { R(c, px - 2, y - 1, 5, 1, T[0]); R(c, px - 3, y - 2, 1, 1, T[1]); R(c, px + 3, y - 2, 1, 1, T[1]); } continue; }
        R(c, px - 1, py - 1, 3, 4, T[5]); R(c, px, py, 1, 2, T[1]); R(c, px, py - 1, 1, 1, j % 3 ? T[2] : VIT);
      }
      // vågen som rullar ut över marken åt båda hållen: brant front med skumkam, lång rygg bakom
      const wk = cl((t - 0.1) / (d - 0.12)), wr = e.r || 70;
      if (wk > 0 && wk < 1) for (const sd of [-1, 1]) {
        const wx = X + sd * (hw * 1.5 + 2 + wk * wr), h0 = Math.round(11 * (1 - wk) + 2);
        for (let i = 0; i < 18; i++) {
          const hh = Math.round(h0 * Math.sin(cl((i + 1) / 4) * PI / 2) * (1 - i / 18) + Math.sin(t * 16 + i * 0.5) * 0.6); if (hh < 1) continue;
          const bx = Math.round(wx - sd * i); R(c, bx, y - hh - 1, 1, hh + 2, T[5]); R(c, bx, y - hh, 1, hh, i < 9 ? T[3] : T[4]); R(c, bx, y - hh, 1, Math.min(hh, i < 4 ? 2 : 1), i < 4 ? VIT : T[0]); if (hh > 4) R(c, bx, y - hh + 2 + (i % 2), 1, 1, T[2]);
        }
        R(c, wx + sd * 2 - (sd < 0 ? 1 : 0), y - 1, 2, 1, T[0]); R(c, wx + sd * 5, y - 3 - (Math.floor(t * 20) % 2), 1, 1, VIT);
      }
      break;
    }
    case 'trap': {   // rävsaxen landar, står gapande och smäller igen
      const snap = e.snap ?? 0.3, open = t < snap; al(c, cl((d - t) / 0.15));
      R(c, x - 9, y, 19, 3, OUT); R(c, x - 8, y + 1, 17, 1, T[3]); R(c, x - 1, y - 1, 3, 3, T[1]);
      for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const bx = x + sd * (2 + i * 2), h = open ? 2 : 6 + (i % 2), ox = open ? sd * Math.round(i * 1.4 + 2) : 0; R(c, bx + ox - 1, y - h - 1, 3, h + 2, OUT); R(c, bx + ox, y - h, 1, h, i % 2 ? T[0] : T[2]); }
      if (!open && t - snap < 0.12) spark(c, x, y - 6, 5, T[1]);
      c.globalAlpha = 1;
      break;
    }
    case 'bird': {   // urverksfågeln: mässingskropp, vingar som slår och en nyckel i ryggen
      const fl = e.fly || 0.3, out = d - 0.3, X1 = x0 + e.x1, Y1 = y0 + e.y1; let bx, by;
      if (t < fl) { const q = eo(t / fl); bx = x + (X1 - x) * q + 8 * q; by = y + (Y1 - 4 - y) * q - Math.sin(q * PI) * 16; }
      else if (t < out) { const ph = ((t - fl) / (e.peck || 0.2)) % 1; bx = X1 + 8 - (ph < 0.3 ? ph / 0.3 * 8 : (1 - ph) * 8 / 0.7); by = Y1 - 4 + Math.sin(t * 20) * 1.5; }
      else { const q = (t - out) / 0.3; bx = X1 + 8 + q * 30; by = Y1 - 4 - q * q * 70; }
      bx = Math.round(bx); by = Math.round(by); const fw = Math.floor(t * 18) % 2;
      R(c, bx - 4, by - 3, 9, 7, OUT); R(c, bx - 3, by - 2, 7, 5, T[2]); R(c, bx - 3, by - 2, 7, 1, T[1]); R(c, bx - 3, by + 2, 7, 1, T[4]);
      R(c, bx - 7, by - 1, 4, 3, OUT); R(c, bx - 6, by, 3, 1, T[1]); R(c, bx - 2, by - 1, 1, 1, '#e8604c');
      if (fw) { R(c, bx - 1, by - 8, 6, 6, OUT); R(c, bx, by - 7, 4, 5, T[1]); R(c, bx + 1, by - 7, 1, 4, T[0]); } else { R(c, bx - 1, by + 1, 6, 6, OUT); R(c, bx, by + 2, 4, 4, T[3]); }
      R(c, bx + 4, by - 2, 3, 1, OUT); R(c, bx + 6, by - 4 + fw, 3, 4, OUT); R(c, bx + 7, by - 3 + fw, 1, 2, T[0]);
      break;
    }
    case 'gear': {   // kugghjul som snurrar (och kan flyga i väg)
      const r = e.r || 8, a0 = t * (e.sp || 6), gx = x + (e.vx || 0) * t, gy = y + (e.vy || 0) * t + (e.g || 0) * t * t; al(c, Math.min(cl(t / 0.1), cl((d - t) / 0.2)));
      for (let i = 0; i < 8; i++) { const a = a0 + i * PI / 4; R(c, gx + Math.cos(a) * (r + 1) - 1, gy + Math.sin(a) * (r + 1) - 1, 3, 3, OUT); }
      disc(c, gx, gy, r + 1, OUT); for (let i = 0; i < 8; i++) { const a = a0 + i * PI / 4; R(c, gx + Math.cos(a) * (r + 1), gy + Math.sin(a) * (r + 1), 1, 1, T[2]); }
      disc(c, gx, gy, r, T[3]); disc(c, gx - 1, gy - 1, r - 1, T[2]);
      if (r > 4) { for (let i = 0; i < 4; i++) { const a = a0 + i * PI / 2; line(c, gx, gy, gx + Math.cos(a) * (r - 2), gy + Math.sin(a) * (r - 2), T[4], 1); } disc(c, gx, gy, Math.round(r * 0.3), T[5]); R(c, gx - r + 2, gy - Math.round(r / 2), 2, 1, T[0]); } else R(c, gx, gy, 1, 1, T[5]);
      c.globalAlpha = 1;
      break;
    }
    case 'eclipse': {   // förmörkelsen: scenen mörknar och en svart skiva glider över solen, bara kransen lyser
      // e.dark = hur mörk scenen blir som mest (0–1). Den får aldrig bli helt svart: marken, figurerna och siffrorna ska
      // synas. al() rundar 0,7 upp till 1, så mörkret sätts här i egna platta steg. Striden tonar redan ner scenen för
      // Legendary och genombrott, och skickar därför ett lägre värde.
      const r = e.r || 15, q = eo(cl(t / 0.5)), fade = cl((d - t) / 0.35);
      if (E) { const k = Math.min(q, fade); c.globalAlpha = (e.dark ?? 0.6) * (k < 0.3 ? 0.35 : k < 0.7 ? 0.7 : 1); R(c, x0 - 4, E.top, E.w + 8, E.h, '#120c1e'); }
      al(c, fade); disc(c, x, y, r + 3, T[3]); disc(c, x, y, r + 1, T[1]); disc(c, x, y, r, '#fff8d0');
      if (q > 0.6) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.6, L = r + 5 + (i % 3) * 3 + Math.sin(t * 8 + i) * 2; R(c, x + Math.cos(a) * L, y + Math.sin(a) * L, i % 2 ? 2 : 1, i % 2 ? 2 : 1, i % 3 ? T[1] : T[0]); }
      disc(c, x + (1 - q) * (r * 2 + 4), y - (1 - q) * 6, r, '#120c1e'); c.globalAlpha = 1;
      break;
    }
    case 'stuck': {   // pil som sitter kvar i marken en stund
      const dx = -0.45, dy = 0.9; al(c, 1 - cl((t - d + 0.15) / 0.15)); arrowSpr(c, x, y, dx, dy, false); c.globalAlpha = 1;
      break;
    }
    case 'rainarrow': {   // pil som faller snett uppifrån höger och fastnar
      const fall = e.fall || 0.16;
      if (t < fall) { const q = t / fall, px = x + (1 - q) * 45, py = y - (1 - q) * 90; for (let i = 1; i < 4; i++) R(c, px + i * 4, py - i * 8, 1, 3, i < 2 ? '#ffffff' : T[1]); arrowSpr(c, px, py, -0.45, 0.9, false); }
      else { al(c, 1 - cl((t - d + 0.15) / 0.15)); arrowSpr(c, x, y, -0.45, 0.9, false); c.globalAlpha = 1; if (t - fall < 0.1) { R(c, x - 3, y + 1, 2, 1, T[1]); R(c, x + 2, y + 1, 2, 1, T[1]); R(c, x - 1, y - 2 - (t - fall) * 30, 1, 1, T[0]); } }
      break;
    }
    case 'circle': {   // magisk cirkel på marken under den som trollar
      const gin = cl(t / 0.12), gout = cl((d - t) / 0.12), g = Math.min(gin, gout), rx = Math.round((e.r || 17) * (0.4 + 0.6 * eo(gin))), ry = Math.round(rx * 0.34), sp = t * 3;
      ring(c, x, y, rx + 1, ry + 1, T[5], { sz: 1, gap: g < 1 ? 2 : 1 });
      ring(c, x, y, rx, ry, T[2], { gap: g < 0.6 ? 2 : 1 }); ring(c, x, y, rx - 4, ry - 1, T[1], { n: 24, gap: 2, ph: -sp });
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + sp, cx = x + Math.cos(a) * (rx - 2), cy = y + Math.sin(a) * (ry - 0.5); R(c, cx - 1, cy, 3, 1, T[0]); R(c, cx, cy - 1, 1, 3, T[1]); }
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - sp * 0.7; line(c, x + Math.cos(a) * (rx - 5), y + Math.sin(a) * (ry - 1.5), x + Math.cos(a + 2.1) * (rx - 5), y + Math.sin(a + 2.1) * (ry - 1.5), T[3], 1); }
      if (g >= 1) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 1, ph = (t * 1.8 + i * 0.37) % 1, cx = x + Math.cos(a) * rx * 0.85, cy = y + Math.sin(a) * ry * 0.85 - ph * 18; R(c, cx, cy, 1, ph < 0.5 ? 3 : 2, ph < 0.6 ? T[1] : T[2]); }
      break;
    }
    case 'charge': {   // kraft samlas i vapnets spets
      const n = e.n || 9, R0 = e.r || 15;
      for (let i = 0; i < n; i++) { const ph = (t * 2.6 + i / n) % 1, a = i / n * TAU + ph * 2.4, r = R0 * (1 - ph); if (t < i * 0.02) continue; R(c, x + Math.cos(a) * r, y + Math.sin(a) * r, ph > 0.6 ? 2 : 1, ph > 0.6 ? 2 : 1, ph > 0.7 ? T[0] : T[2]); R(c, x + Math.cos(a - 0.3) * (r + 2), y + Math.sin(a - 0.3) * (r + 2), 1, 1, T[3]); }
      const g = Math.round(1 + k * (e.g || 3) + (Math.floor(t * 20) % 2));
      al(c, 0.4); disc(c, x, y, g + 2, T[2]); c.globalAlpha = 1; diamond(c, x, y, g, g, T[1]); diamond(c, x, y, Math.max(0, g - 2), Math.max(0, g - 2), '#ffffff');
      break;
    }
    case 'castflash': { const r = Math.round(7 * (1 - k)); spark(c, x, y, r + 2, T[2]); spark(c, x, y, r, T[0]); ring(c, x, y, 4 + k * 10, 4 + k * 10, T[1], { gap: k > 0.5 ? 2 : 1 }); break; }
    case 'ball': {   // eldklot eller annan kula med svans
      const [px, py] = arcPos(e, k), r = e.r || 4;
      for (let i = 6; i >= 1; i--) { const kk = k - i * 0.055; if (kk < 0) continue; const [tx, ty] = arcPos(e, kk), wob = Math.sin(t * 40 + i) * 1.2; if (i > 4) smoke(c, x0 + tx, y0 + ty + wob, 2, T[4], i); else blob(c, x0 + tx, y0 + ty + wob, Math.max(1, r - i), [T[1], T[2], T[3], T[4], T[4], T[5]], 0); }
      for (let i = 0; i < 4; i++) { const kk = k - hs(i, 9) * 0.3; if (kk > 0) { const [tx, ty] = arcPos(e, kk); R(c, x0 + tx + (hs(i, 2) - 0.5) * 8, y0 + ty + (k - kk) * 40, 1, 1, T[2]); } }
      blob(c, x0 + px, y0 + py, r + (Math.floor(t * 24) % 2), T);
      break;
    }
    case 'explode': {   // smäll: vit kärna, kluster av klot som växer och krymper, glöd och rök
      const big = e.big ? 1.35 : 1;
      if (t < 0.05) { disc(c, x, y, 13 * big, T[5]); disc(c, x, y, 12 * big, T[1]); disc(c, x, y, 8 * big, '#ffffff'); break; }
      const q = cl((t - 0.05) / (d - 0.05));
      if (q > 0.4) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5, r = (10 + q * 16) * big; al(c, 1.3 - q); smoke(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 - q * 12, Math.round(6 * big * (1.2 - q * 0.5)), T[5], i); c.globalAlpha = 1; }
      if (q < 0.5) for (let i = 0; i < 10; i++) {   // lågor som slår ut som strålar
        const a = i / 10 * TAU + 0.3, r0 = (5 + q * 14) * big, L = Math.round((1 - q * 2) * (10 + (i % 3) * 5) * big), cs = Math.cos(a), sn = Math.sin(a) * 0.9;
        for (let s = 0; s < L; s++) { const w = Math.max(0, Math.round((1 - s / L) * 2.4)), px = x + cs * (r0 + s), py = y + sn * (r0 + s); R(c, px - w - 1, py - w - 1, w * 2 + 3, w * 2 + 3, T[4]); }
        for (let s = 0; s < L; s++) { const w = Math.max(0, Math.round((1 - s / L) * 2.4)), px = x + cs * (r0 + s), py = y + sn * (r0 + s); R(c, px - w, py - w, w * 2 + 1, w * 2 + 1, s < L * 0.35 ? T[1] : s < L * 0.7 ? T[2] : T[3]); }
      }
      if (q < 0.75) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + hs(i, 3), r = (5 + eo(q / 0.75) * 17) * big, br = Math.round((8 - q * 9 + hs(i, 4) * 2) * big); if (br > 0) blob(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85 - q * 6, br, i % 2 ? T : ['#ffffff', T[0], T[1], T[2], T[3], T[5]]); }
      if (q < 0.45) blob(c, x, y, Math.round((11 - q * 20) * big), ['#ffffff', '#ffffff', T[0], T[1], T[2], T[5]]);
      ring(c, x, y, (14 + q * 20) * big, (11 + q * 15) * big, q < 0.4 ? T[0] : T[3], { gap: q > 0.5 ? 3 : 1, sz: q < 0.3 ? 2 : 1 });
      burst(c, x, y, t - 0.05, e.big ? 22 : 16, 100 * big, T, 17, { life: d - 0.05, up: 40, g: 130, big: 1 });
      break;
    }
    case 'iceform': {   // iskristaller växer fram kring målet
      const g = eo(k);
      for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.5, L = Math.round((9 + (i % 2) * 6 + (i === 2 ? 5 : 0)) * g); if (L > 1) shard(c, x + (i - 2) * 5, y + 12, Math.cos(a), Math.sin(a), L, 2 + (i === 2 ? 1 : 0), T); }
      for (let i = 0; i < 8; i++) { const ph = (t * 3 + i / 8) % 1, a = i / 8 * TAU; R(c, x + Math.cos(a) * 18 * (1 - ph), y + Math.sin(a) * 14 * (1 - ph), 1, 1, i % 2 ? T[0] : T[2]); }
      break;
    }
    case 'iceshatter': {   // kristallerna spricker: skärvor flyger, frostdimma och glitter
      if (t < 0.05) { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.5, L = 10 + (i % 2) * 6 + (i === 2 ? 5 : 0); shard(c, x + (i - 2) * 5, y + 12, Math.cos(a), Math.sin(a), L, 3 + (i === 2 ? 1 : 0), ['#ffffff', '#ffffff', '#ffffff', T[1], T[2], T[3]]); } break; }
      const q = cl((t - 0.05) / (d - 0.05));
      for (let i = 0; i < 12; i++) { const a = hs(i, 5) * TAU, v = 50 + hs(i, 6) * 60, tt = t - 0.05, px = x + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt * 0.8 - 20 * tt + 150 * tt * tt, sz = (i % 3) + 1; if (q > 0.6 + hs(i, 7) * 0.4) continue; diamond(c, px, py, sz, sz + 1, T[5]); diamond(c, px, py, sz - 1, sz, i % 2 ? T[1] : T[2]); R(c, px, py - 1, 1, 1, T[0]); }
      ring(c, x, y + 4, 8 + q * 16, 5 + q * 8, T[1], { gap: q > 0.4 ? 3 : 2 });
      for (let i = 0; i < 4; i++) if (Math.floor(t * 16 + i) % 3 === 0) spark(c, x + (hs(i, 8) - 0.5) * 30, y + (hs(i, 9) - 0.5) * 26, 2, T[1]);
      break;
    }
    case 'bolt': {   // blixt från himlen ner i målet
      const fr = Math.floor(t / 0.045), late = t > 0.2;
      if (late && fr % 2) break;
      const sx = x + (hs(fr, e.seed || 1) - 0.5) * 30;
      const pts = lightning(c, sx, top - 4, x, y + 6, fr * 7 + (e.seed || 0), late ? 1 : 3, T);
      if (!late) { const m = pts[Math.floor(pts.length / 2)]; lightning(c, m[0], m[1], m[0] + (hs(fr, 3) - 0.5) * 40, m[1] + 22, fr + 40, 1, T); }
      if (t < 0.12) { disc(c, x, y + 6, 6, T[5]); disc(c, x, y + 6, 5, T[1]); disc(c, x, y + 6, 3, '#ffffff'); }
      ring(c, x, y + 10, 6 + k * 18, 2 + k * 5, T[1], { gap: k > 0.5 ? 2 : 1 });
      burst(c, x, y + 6, t, 8, 90, T, 3, { life: 0.3, tail: 1 });
      break;
    }
    case 'zapline': {   // blixt mellan två figurer
      const fr = Math.floor(t / 0.045); if (t > 0.18 && fr % 2) break;
      lightning(c, x, y, x0 + e.x1, y0 + e.y1, fr * 5 + (e.seed || 0), t > 0.18 ? 1 : 3, T);
      if (t < 0.12) spark(c, x0 + e.x1, y0 + e.y1, 5, T[1]);
      break;
    }
    case 'crackle': {   // små gnistor som sprakar kring en figur
      for (let i = 0; i < 5; i++) { const fr = Math.floor(t / 0.05) + i * 3, a = hs(fr, i) * TAU, r = (e.r || 12) * (0.6 + hs(fr, i + 9) * 0.5), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; lightning(c, px, py, px + (hs(fr, 4) - 0.5) * 10, py + (hs(fr, 5) - 0.5) * 10, fr, 1, T); }
      break;
    }
    case 'pillar': {   // ljuspelare uppifrån
      const g = Math.min(cl(t / 0.08), cl((d - t) / 0.2)), w = Math.round((e.w || 16) * g), base = y;
      if (w > 0) {
        al(c, 0.4); R(c, x - w / 2, top, w, base - top, T[3]); al(c, 0.65); R(c, x - w * 0.32, top, Math.max(1, Math.round(w * 0.64)), base - top, T[2]); c.globalAlpha = 1; R(c, x - w * 0.14, top, Math.max(1, Math.round(w * 0.28)), base - top, T[0]);
        for (let yy = top; yy < base; yy += 2) { R(c, x - w / 2 - 1, yy + (Math.floor(t * 20) % 2), 1, 1, T[2]); R(c, x + w / 2, yy + 1 - (Math.floor(t * 20) % 2), 1, 1, T[2]); }
      }
      ell(c, x, base, w * 0.9 + 2, 3, T[2]); ell(c, x, base, w * 0.6, 2, T[0]);
      ring(c, x, base, 8 + k * 16, 3 + k * 4, T[1], { gap: k > 0.5 ? 2 : 1 });
      for (let i = 0; i < 7; i++) { const ph = (t * 1.6 + i * 0.31) % 1, px = x + (hs(i, 2) - 0.5) * (w + 10), py = base - ph * 46; spark(c, px, py, ph < 0.5 ? 2 : 1, T[1]); }
      break;
    }
    case 'healglow': {   // läkning: grönt sken kring hjälten, ring vid fötterna och plus som stiger
      const g = Math.min(cl(t / 0.1), cl((d - t) / 0.25)), base = y + 20;
      al(c, 0.3 * g + 0.05); for (let i = 0; i < 44; i++) { const w = Math.round(13 * Math.sin((i + 2) / 48 * PI) ** 0.6); R(c, x - w, base - i, w * 2, 1, T[2]); } c.globalAlpha = 1;
      ring(c, x, base, 5 + eo(k) * 13, 2 + eo(k) * 4, T[2], { gap: k > 0.6 ? 2 : 1, sz: k < 0.4 ? 2 : 1 }); ring(c, x, base, 3 + eo(k) * 9, 1 + eo(k) * 3, T[0], { gap: 2 });
      for (let i = 0; i < 8; i++) { const st = i * 0.06, ph = (t - st) / 0.55; if (ph < 0 || ph > 1) continue; const px = x + (hs(i, 11) - 0.5) * 26, py = base - 2 - ph * 44, r = ph < 0.7 ? 2 : 1; R(c, px - r - 1, py - 1, r * 2 + 3, 3, T[4]); R(c, px - 1, py - r - 1, 3, r * 2 + 3, T[4]); R(c, px - r, py, r * 2 + 1, 1, T[1]); R(c, px, py - r, 1, r * 2 + 1, T[1]); R(c, px, py, 1, 1, '#ffffff'); }
      break;
    }
    case 'revbeam': {   // ljusstråle som lyfter den fallna
      const g = Math.min(cl(t / 0.2), cl((d - t) / 0.25)), w = Math.round(22 * g), base = y;
      al(c, 0.35); R(c, x - w / 2, top, w, base - top, T[3]); al(c, 0.6); R(c, x - w * 0.3, top, Math.round(w * 0.6), base - top, T[1]); c.globalAlpha = 1; R(c, x - 1, top, 3, base - top, '#ffffff');
      ell(c, x, base, w * 0.8 + 2, 4, T[2]); ell(c, x, base, w * 0.5, 2, '#ffffff');
      for (let i = 0; i < 10; i++) { const ph = (t * 1.3 + i * 0.23) % 1, px = x + Math.sin(ph * 7 + i) * (w * 0.5), py = base - ph * 60; if (i % 3) spark(c, px, py, ph < 0.6 ? 2 : 1, T[1]); else { R(c, px - 1, py, 3, 1, T[0]); R(c, px, py + 1, 2, 1, T[2]); } }
      if (t > d * 0.45 && t < d * 0.45 + 0.12) { spark(c, x, base - 20, 9, T[2]); spark(c, x, base - 20, 6, T[0]); }
      break;
    }
    case 'sigil': {   // förbannelsens märke: ring med öga som sluter sig om målet
      const gin = cl(t / 0.12), close = cl((t - 0.38) / 0.2), r = Math.round((e.r || 11) * (0.5 + 0.5 * eo(gin)) * (1 - close * 0.6)), sp = t * 2.5;
      if (close < 1) {
        ring(c, x, y, r + 1, r + 1, T[5], { sz: 2 }); ring(c, x, y, r, r, T[2]); ring(c, x, y, r + 3, r + 3, T[3], { n: 16, gap: 2, ph: sp });
        for (let i = 0; i < 3; i++) { const a = PI / 2 + i * TAU / 3 + sp * 0.4, b = a + TAU / 3; line(c, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, T[1], 1); }
        R(c, x - 3, y - 1, 7, 3, T[5]); R(c, x - 2, y, 5, 1, T[0]); R(c, x - 1, y - 1, 3, 3, T[1]); R(c, x, y, 1, 1, T[5]);
      } else { const q = cl((t - 0.58) / (d - 0.58)); for (let i = 0; i < 6; i++) { const px = x + (hs(i, 3) - 0.5) * 20, py = y + 6 - q * 26 - hs(i, 4) * 8; al(c, 1.2 - q); smoke(c, px + Math.sin(q * 6 + i) * 2, py, 3, i % 2 ? T[3] : T[4], i); } c.globalAlpha = 1; if (q < 0.3) { spark(c, x, y, 6, T[2]); spark(c, x, y, 3, T[0]); } }
      break;
    }
    case 'buffburst': {   // en buff landar: ring som drar ihop sig, ljusstreck och gnistor uppåt
      const r = 22 - eo(k) * 12, base = y + 20;
      if (k < 0.7) { ring(c, x, y, r + 1, r * 1.25 + 1, T[5], { gap: 2 }); ring(c, x, y, r, r * 1.25, k < 0.3 ? T[0] : T[2], { gap: k > 0.5 ? 2 : 1, sz: k < 0.3 ? 2 : 1 }); }
      for (let i = 0; i < 6; i++) { const px = x - 12 + i * 5, ph = cl((t - i * 0.03) / 0.35); if (ph <= 0 || ph >= 1) continue; const h = Math.round(Math.sin(ph * PI) * 12); R(c, px, base - ph * 34 - h, 1, h, i % 2 ? T[1] : T[2]); }
      for (let i = 0; i < 6; i++) { const ph = cl((t - 0.1 - i * 0.04) / 0.4); if (ph <= 0 || ph >= 1) continue; spark(c, x + (hs(i, 21) - 0.5) * 28, base - 6 - ph * 38, ph < 0.6 ? 2 : 1, T[1]); }
      break;
    }
    case 'buffend': {   // en buff tar slut: ringen vidgas och faller i bitar
      const r = 10 + eo(k) * 14;
      ring(c, x, y, r, r * 1.2, T[3], { gap: k > 0.4 ? 3 : 2 });
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, px = x + Math.cos(a) * (10 + k * 8), py = y + Math.sin(a) * 12 + k * k * 26; if (k < 0.5 + hs(i, 2) * 0.5) { R(c, px, py, 2, 1, T[3]); R(c, px, py + 1, 1, 1, T[4]); } }
      break;
    }
    case 'notes': {   // noter som seglar från barden till målet
      for (let i = 0; i < 3; i++) { const kk = cl((t - i * 0.07) / (d - 0.14)); if (kk <= 0 || kk >= 1) continue; const px = e.x + (e.x1 - e.x) * kk, py = e.y + (e.y1 - e.y) * kk - Math.sin(kk * PI) * 14 + Math.sin(kk * 9 + i * 2) * 3; note(c, x0 + px, y0 + py, i === 1 ? T[0] : T[1], i === 1); }
      break;
    }
    case 'bignote': {   // not som virvlar ut från barden och stiger
      const a = (e.a || 0) + t * 2.2, r = 6 + t * 34, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.5 - t * 22; al(c, 1.2 - k); note(c, px, py, e.i % 2 ? T[0] : T[1], e.i % 3 === 0); c.globalAlpha = 1; if (Math.floor(t * 12) % 2) R(c, px - 3, py + 4, 1, 1, T[2]);
      break;
    }
    case 'shout': {   // rop: bågar som går ut åt vänster (eller hela ringar)
      for (let i = 0; i < 3; i++) { const q = cl((t - i * 0.08) / (d - 0.16)); if (q <= 0 || q >= 1) continue; const r = 6 + eo(q) * (e.r || 26); const o = e.full ? {} : { a0: PI * 0.72, a1: PI * 1.28, n: Math.ceil(r * 1.2) }; ring(c, x, y, r + 1, r + 1, T[5], { ...o, sz: 2 }); ring(c, x, y, r, r, q < 0.5 ? T[1] : T[3], { ...o, gap: q > 0.7 ? 2 : 1, sz: q < 0.4 ? 2 : 1 }); }
      break;
    }
    case 'ringwave': {   // ringar som breder ut sig över hela scenen
      const r = eo(k) * (e.r || 120);
      ring(c, x, y, r + 2, (r + 2) * 0.5, T[5], { sz: 2, gap: 2 }); ring(c, x, y, r, r * 0.5, k < 0.5 ? T[0] : T[2], { sz: k < 0.6 ? 2 : 1, gap: k > 0.75 ? 2 : 1 }); ring(c, x, y, r - 4, (r - 4) * 0.5, T[3], { gap: 3 });
      break;
    }
    case 'shock': {   // stötvåg längs marken
      const r = eo(k) * (e.r || 60);
      ell(c, x, y, r * 0.3 * (1 - k), 2, T[1]);
      ring(c, x, y, r + 1, (r + 1) * 0.3, T[5], { sz: 2 }); ring(c, x, y, r, r * 0.3, k < 0.4 ? T[0] : T[2], { sz: k < 0.6 ? 2 : 1, gap: k > 0.75 ? 2 : 1 });
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, h = Math.round((1 - k) * (5 + hs(i, 2) * 5)); R(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3 - h, 1, h, T[1]); }
      break;
    }
    case 'guardup': {   // försvar: en sköld blänker till framför hjälten
      const g = cl(t / 0.08), W = Math.round(7 * g), H = 9;
      for (let i = -H; i <= H; i++) { const w = i < 2 ? W : Math.round(W * (1 - (i - 2) / (H - 1))); if (w <= 0) continue; R(c, x - w - 1, y + i, w * 2 + 3, 1, T[5]); }
      for (let i = -H + 1; i < H; i++) { const w = i < 2 ? W : Math.round(W * (1 - (i - 2) / (H - 1))); if (w <= 0) continue; al(c, k < 0.5 ? 0.9 : 0.5); R(c, x - w, y + i, w * 2 + 1, 1, T[3]); R(c, x - w, y + i, Math.max(1, w), 1, T[2]); c.globalAlpha = 1; }
      const sw = Math.round(-H + k * H * 2.6); for (let i = 0; i < 3; i++) R(c, x - W + 1 + i, y + sw - i, Math.max(1, W), 1, T[0]);
      if (t < 0.2) { spark(c, x - 3, y - 5, 4, T[1]); }
      burst(c, x, y, t, 5, 50, T, 2, { life: 0.3 });
      break;
    }
    case 'potion': {   // flaskan kastas i en båge
      const [px, py] = arcPos(e, k), fx = Math.round(x0 + px), fy = Math.round(y0 + py);
      R(c, fx - 3, fy - 2, 7, 7, OUT); R(c, fx - 1, fy - 5, 3, 4, OUT); R(c, fx - 2, fy - 1, 5, 5, '#e8604c'); R(c, fx - 2, fy - 1, 5, 2, '#d0f4ff'); R(c, fx - 2, fy, 1, 2, '#ff9a84'); R(c, fx, fy - 4, 1, 3, '#d8c8ac'); R(c, fx, fy - 5, 1, 1, '#c98e52');
      if (Math.floor(t * 20) % 2) R(c, fx + 4, fy + 4, 1, 1, '#ff9a84');
      break;
    }
    case 'dust': {   // dammoln vid fötterna
      for (let i = 0; i < 4; i++) { const dir = (i % 2 ? 1 : -1) * (e.dir || 1), px = x + dir * (2 + k * (8 + i * 3)), py = y - k * (2 + i) - (i > 1 ? 2 : 0), r = Math.round((3 + (i % 2)) * (1 - k * 0.7)); if (r > 0) { al(c, 1.1 - k); disc(c, px, py, r, T[2]); disc(c, px - 1, py - 1, Math.max(0, r - 1), T[1]); c.globalAlpha = 1; } }
      break;
    }
    case 'streak': {   // fartstreck efter en rusning
      for (let i = 0; i < 6; i++) { const yy = y - 14 + i * 5 + (hs(i, 3) * 3 | 0), L = (e.len || 40) * (0.5 + hs(i, 4) * 0.5), q = cl(t / d + hs(i, 5) * 0.3), xa = e.x + (e.x1 - e.x) * q; const w = Math.round(L * (1 - q)); if (w > 0) R(c, x0 + Math.min(xa, xa - Math.sign(e.x1 - e.x) * w), yy, w, 1, i % 2 ? '#ffffff' : T[1]); }
      break;
    }
    case 'coins': {   // mynt som hoppar ur fickan och flyger till tjuven
      for (let i = 0; i < 5; i++) { const kk = cl((t - i * 0.05) / (d - 0.25)); if (kk <= 0 || kk >= 1) continue; const px = e.x + (e.x1 - e.x) * kk + (hs(i, 2) - 0.5) * 10 * (1 - kk), py = e.y + (e.y1 - e.y) * kk - Math.sin(kk * PI) * (18 + i * 4); coin(c, x0 + px, y0 + py, Math.floor(t * 14 + i)); }
      break;
    }
    case 'sting': {   // gadden: ett snabbt stick rakt igenom och droppar av gift
      const k1 = cl(t / 0.06), k0 = cl((t - 0.1) / 0.1), L = 26;
      for (let s = Math.floor(k0 * L); s <= k1 * L; s++) { const q = s / L, px = x - 14 + s, py = y - 5 + s * 0.4, w = q > 0.75 ? 0 : 1; R(c, px, py - w - 1, 1, w * 2 + 3, T[5]); R(c, px, py - w, 1, w * 2 + 1, q > 0.6 ? T[0] : T[1]); }
      for (let i = 0; i < 7; i++) { const tt = t - 0.06; if (tt < 0) break; const a = -PI / 2 + (hs(i, 3) - 0.5) * 2.4, v = 40 + hs(i, 4) * 50, px = x + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt + 170 * tt * tt; if (tt < 0.3) { R(c, px - 1, py - 1, 3, 3, T[5]); R(c, px, py, 1, 1, i % 2 ? T[1] : T[2]); } }
      break;
    }
    case 'roots': {   // rötter bryter upp ur marken och griper om hjälten
      const g = Math.min(eo(cl(t / 0.14)), cl((d - t) / 0.16));
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1, bx = x + side * (5 + (i >> 1) * 6), H = Math.round((16 + (i >> 1) * 8) * g), pts = [];
        for (let s = 0; s <= H; s++) { const q = s / 24; pts.push([bx - side * Math.sin(q * 2.6) * 7 + Math.sin(t * 9 + i + s * 0.3) * 0.6, y - s, Math.max(0.6, 2.6 - q * 2.2)]); }
        for (const [px, py, r] of pts) R(c, px - r - 1, py, Math.round(r * 2) + 3, 1, T[5]);
        for (const [px, py, r] of pts) { R(c, px - r, py, Math.round(r * 2) + 1, 1, T[3]); R(c, px - r, py, Math.max(1, Math.round(r)), 1, T[2]); }
        if (H > 8) { const p = pts[Math.floor(H * 0.6)]; R(c, p[0] + side * 2, p[1], 2, 1, T[5]); R(c, p[0] - side * 3, p[1] - 3, 3, 2, '#3c9c3c'); R(c, p[0] - side * 3, p[1] - 3, 2, 1, '#7cd450'); }
      }
      ell(c, x, y + 1, 12 * g, 2, T[4]);
      burst(c, x, y, t, 9, 60, T, 7, { life: 0.35, up: 50, g: 220, big: 1 });
      break;
    }
    case 'rocks': {   // klippspetsar skjuter upp under fienden
      const g = Math.min(eo(cl(t / 0.1)), cl((d - t) / 0.2));
      for (let i = 0; i < 4; i++) { const bx = x - 12 + i * 8 + (hs(i, 2) * 3 | 0), H = Math.round((12 + hs(i, 3) * 14) * g), lean = (i - 1.5) * 0.18; if (H > 1) shard(c, bx, y + 2, lean, -1, H, 3 + (i % 2), T); }
      ell(c, x, y + 2, 16 * g, 2, T[5]);
      burst(c, x, y, t, 12, 90, T, 11, { life: 0.45, up: 70, g: 260, big: 1, out: 1 });
      break;
    }
    case 'crack': {   // marken spricker från hjälten mot fienderna, glöd i springan
      const g = cl(t / 0.22), fade = cl((d - t) / 0.25), len = Math.hypot(e.x1 - e.x, e.y1 - e.y), n = Math.max(2, Math.round(len / 6)), m = Math.round(n * g); let px = x, py = y;
      for (let i = 1; i <= m; i++) {
        const q = i / n, qx = x + (e.x1 - e.x) * q, qy = y + (e.y1 - e.y) * q + (i === n ? 0 : (hs(i, e.seed || 1) - 0.5) * 7), w = fade < 1 ? 1 : 2 + (i % 3 === 0 ? 1 : 0);
        line(c, px, py, qx, qy, T[5], w + 2); line(c, px, py, qx, qy, fade > 0.5 ? (Math.floor(t * 16 + i) % 3 ? T[2] : T[0]) : T[3], Math.max(1, w - 1));
        if (fade >= 1 && i % 2 === 0) { const h = 2 + Math.round(hs(i + Math.floor(t * 12), 3) * 5); R(c, qx, qy - h - 2, 1, h, T[1]); }
        px = qx; py = qy;
      }
      break;
    }
    case 'tongue': {   // en lång tunga snärtar ut och dras tillbaka
      const ext = t < 0.12 ? t / 0.12 : t < 0.2 ? 1 : cl(1 - (t - 0.2) / (d - 0.2)), tx = x + (x0 + e.x1 - x) * ext, ty = y + (y0 + e.y1 - y) * ext, n = 12;
      let px = x, py = y; const pts = [[x, y]];
      for (let i = 1; i <= n; i++) { const q = i / n; pts.push([x + (tx - x) * q, y + (ty - y) * q + Math.sin(q * PI) * 5 * ext + Math.sin(q * 8 + t * 30) * 1.2]); }
      for (let i = 0; i < n; i++) line(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], T[5], 5);
      for (let i = 0; i < n; i++) line(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], T[2], 3);
      for (let i = 0; i < n; i++) line(c, pts[i][0], pts[i][1] - 1, pts[i + 1][0], pts[i + 1][1] - 1, T[1], 1);
      blob(c, tx, ty, 3, T); void px; void py;
      break;
    }
    case 'spores': {   // sporer driver som ett moln från svampen över hjältarna
      for (let i = 0; i < 30; i++) {
        const st = hs(i, 2) * 0.35, q = cl((t - st) / (d - st - 0.1)); if (q <= 0) continue;
        const px = e.x + (e.x1 - e.x + (hs(i, 3) - 0.5) * (e.sw || 70)) * eo(q), py = e.y + (e.y1 - e.y + (hs(i, 4) - 0.5) * (e.sh || 60)) * eo(q) - Math.sin(q * PI) * 16 + Math.sin(t * 5 + i) * 2;
        al(c, 1.25 - q);
        if (i % 4 === 0) { disc(c, x0 + px, y0 + py, 3, T[4]); disc(c, x0 + px, y0 + py, 2, T[2]); R(c, x0 + px - 1, y0 + py - 1, 1, 1, T[0]); }
        else { R(c, x0 + px - 1, y0 + py - 1, 3, 3, T[4]); R(c, x0 + px, y0 + py, 1, 1, i % 2 ? T[1] : T[0]); }
      }
      c.globalAlpha = 1;
      break;
    }
    case 'frostwind': {   // en kall vind med snö och isflisor
      for (let i = 0; i < 22; i++) {
        const st = hs(i, 2) * 0.5, q = ((t / d) * 1.6 - st); if (q <= 0 || q >= 1) continue;
        const px = e.x + (e.x1 - e.x) * q, py = e.y + (e.y1 - e.y) * q + (hs(i, 3) - 0.5) * 22 * (0.3 + q) + Math.sin(q * 10 + i) * 2, L = 3 + (i % 3) * 2;
        if (i % 4 === 0) spark(c, x0 + px, y0 + py, 2, T[1]); else { R(c, x0 + px - 1, y0 + py - 1, L + 2, 3, T[4]); R(c, x0 + px, y0 + py, L, 1, i % 2 ? T[0] : T[1]); }
      }
      break;
    }
    case 'lob': {   // en klump som kastas i hög båge och droppar på vägen
      const [px, py] = arcPos(e, k);
      for (let i = 1; i < 4; i++) { const kk = k - i * 0.07; if (kk > 0) { const [tx, ty] = arcPos(e, kk); R(c, x0 + tx - 1, y0 + ty - 1, 3, 3, T[5]); R(c, x0 + tx, y0 + ty, 1, 1, T[2]); } }
      blob(c, x0 + px, y0 + py, e.r || 3, T);
      break;
    }
    case 'splat': {   // klumpen slår ner: krona av droppar och en pöl vid fötterna
      const base = y + 20, q = eo(k);
      al(c, k > 0.7 ? 0.5 : 1); ell(c, x, base, 4 + q * 9, 1 + q * 2, T[5]); ell(c, x, base, 3 + q * 8, q * 2, T[3]); c.globalAlpha = 1; R(c, x - 3, base - 1, 2, 1, T[1]);
      for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.33, v = 55 + hs(i, 2) * 30, px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 190 * t * t; if (py < base && t < 0.4) { R(c, px - 1, py - 1, 3, 3, T[5]); R(c, px, py, 1, 1, i % 2 ? T[1] : T[2]); R(c, px, py - 1, 1, 1, T[0]); } }
      if (t < 0.1) blob(c, x, y, 5 - t * 30, T);
      for (let i = 0; i < 3; i++) { const ph = (t * 2 + i * 0.4) % 1, bx = x - 6 + i * 6; if (t > 0.15) { ring(c, bx, base - 2 - ph * 8, 1.5, 1.5, T[1], { n: 6 }); } }
      break;
    }
    case 'inkcloud': {   // bläckmoln som breder ut sig och rinner av
      const g = eo(cl(t / 0.18)), fade = cl((d - t) / 0.3);
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, r = (4 + (i % 3) * 3) * g, px = x + Math.cos(a) * r * 1.5 + Math.sin(t * 3 + i) * 1.5, py = y + Math.sin(a) * r, br = Math.round((7 + (i % 2) * 2) * g * (0.5 + fade * 0.5)); if (fade < 0.6) smoke(c, px, py, br, T[2], i); else { disc(c, px, py, br + 1, T[5]); disc(c, px, py, br, T[3]); disc(c, px - 1, py - 2, Math.max(0, br - 3), T[2]); } }
      if (fade >= 0.6) { disc(c, x, y, Math.round(8 * g), T[3]); R(c, x - 5, y - 5, 3, 1, T[0]); R(c, x - 6, y - 4, 1, 2, T[0]); }
      for (let i = 0; i < 5; i++) { const px = x - 12 + i * 6, h = Math.round(cl(t - 0.15 - i * 0.03, 0, 0.4) * 40); if (h > 0) { R(c, px, y + 6, 1, h, T[4]); R(c, px - 1, y + 6 + h, 3, 2, T[4]); } }
      break;
    }
    case 'breath': {   // eldsprut: en ström av eldklot som vidgas från gapet
      const dx = e.x1 - e.x, dy = e.y1 - e.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      for (let i = 0; i < 46; i++) {
        const st = i / 46 * (d - 0.3), life = 0.3, q = (t - st) / life; if (q <= 0 || q >= 1) continue;
        const sp = (hs(i, 2) - 0.5) * 2, off = sp * (4 + q * 22), px = e.x + dx * q + nx * off, py = e.y + dy * q + ny * off - q * q * 6, r = Math.round(1 + q * 5 * (1 - Math.abs(sp) * 0.4));
        if (q > 0.8) { al(c, 0.65); smoke(c, x0 + px, y0 + py, r, T[5], i); c.globalAlpha = 1; }
        else blob(c, x0 + px, y0 + py, r, q < 0.25 ? ['#ffffff', T[0], T[1], T[2], T[3], T[4]] : q < 0.55 ? T : [T[1], T[2], T[3], T[4], T[4], T[5]], q < 0.55 ? 0 : 0);
      }
      if (t < d - 0.3) { disc(c, x, y, 3 + (Math.floor(t * 20) % 2), T[1]); disc(c, x, y, 1, '#ffffff'); }
      break;
    }
    case 'burn': {   // små lågor som slickar målet
      for (let i = 0; i < 3; i++) { const h = Math.round((7 + i * 2) * Math.min(cl(t / 0.08), cl((d - t) / 0.2))); if (h > 1) flame(c, x - 8 + i * 8, y + 14 - (i === 1 ? 4 : 0), h, T, i * 3, t); }
      break;
    }
    case 'beam': {   // bred ljusstråle från kolossen över hjältarna
      const g = Math.min(cl(t / 0.07), cl((d - t) / 0.18)), w = Math.round((e.w || 14) * g), xa = x, xb = x0 + e.x1, ya = y, yb = y0 + e.y1, n = Math.ceil(Math.abs(xb - xa));
      for (let i = 0; i <= n; i += 1) { const q = i / n, px = xa + (xb - xa) * q, py = ya + (yb - ya) * q, ww = Math.round(w * (0.7 + q * 0.5)); if (ww <= 0) continue; al(c, 0.4); R(c, px, py - ww / 2 - 2, 1, ww + 4, T[3]); al(c, 0.65); R(c, px, py - ww / 2, 1, ww, T[2]); c.globalAlpha = 1; R(c, px, py - ww * 0.28, 1, Math.max(1, Math.round(ww * 0.56)), T[0]); if ((i + Math.floor(t * 60)) % 9 === 0) R(c, px, py - ww / 2 - 3, 2, 1, T[1]); }
      disc(c, xa, ya, w * 0.6 + 2, T[2]); disc(c, xa, ya, w * 0.4, '#ffffff');
      for (let i = 0; i < 8; i++) { const q = (t * 3 + i / 8) % 1; spark(c, xa + (xb - xa) * q, ya + (yb - ya) * q + (hs(i, 2) - 0.5) * (w + 10), 2, T[1]); }
      break;
    }
    case 'fallstar': {   // stjärna som faller snett och lämnar en svans
      const fall = e.fall || 0.22;
      if (t < fall) {
        const q = t / fall, px = x + (1 - q) * (e.dx ?? 50), py = y - (1 - q) * 110, r = e.big ? 5 : 3, ddx = (e.dx ?? 50) / 110;
        for (let i = 1; i < 7; i++) { const tx = px + i * 5 * ddx, ty = py - i * 5; R(c, tx - (i < 3 ? 1 : 0), ty, i < 3 ? 3 : 1, 3, i < 2 ? T[0] : i < 4 ? T[1] : T[3]); if (e.big) R(c, tx - 3 + (i % 2) * 6, ty + 1, 1, 2, T[2]); }
        spark(c, px, py, r + 2, T[5]); spark(c, px, py, r + 1, T[2]); spark(c, px, py, r, T[0]); R(c, px - 1, py - 1, 3, 3, '#ffffff');
      } else {
        const q = cl((t - fall) / (d - fall)), r = (e.big ? 14 : 8) * eo(q);
        if (q < 0.25) { disc(c, x, y, e.big ? 8 : 5, T[1]); disc(c, x, y, e.big ? 5 : 3, '#ffffff'); }
        ring(c, x, y, 4 + r, 3 + r * 0.7, q < 0.5 ? T[0] : T[2], { gap: q > 0.5 ? 2 : 1, sz: q < 0.3 ? 2 : 1 });
        for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, r0 = 3 + q * 10; if (q < 0.7) spark(c, x + Math.cos(a) * r0, y + Math.sin(a) * r0, q < 0.4 ? 2 : 1, T[1]); }
        burst(c, x, y, t - fall, e.big ? 10 : 5, 70, T, (e.seed || 0) + 5, { life: 0.3, g: 80 });
      }
      break;
    }
    case 'halo': {   // gloria som sänker sig över hjälten
      const g = Math.min(cl(t / 0.12), cl((d - t) / 0.2)), yy = y - 6 + eo(cl(t / 0.3)) * 6, rx = Math.round(9 * g);
      if (rx > 1) { ring(c, x, yy + 1, rx + 1, 3, T[5], { sz: 2 }); ring(c, x, yy, rx, 2, T[2], { sz: 2 }); ring(c, x, yy, rx, 2, T[0], { a0: PI, a1: TAU }); if (Math.floor(t * 10) % 2) spark(c, x - rx, yy - 1, 2, T[1]); else spark(c, x + rx - 1, yy, 2, T[1]); }
      break;
    }
    case 'feather': {   // ljusfjäder som dalar
      const px = x + Math.sin(t * 5 + (e.seed || 0)) * 6, py = y + t * 26; al(c, 1.2 - k); R(c, px - 2, py - 1, 5, 3, T[4]); R(c, px - 1, py, 3, 1, T[0]); R(c, px + 1, py - 1, 1, 1, T[1]); c.globalAlpha = 1;
      break;
    }
    case 'ghost': {   // efterbild av en hjälte
      const a = 1 - k; c.save(); c.globalAlpha = a > 0.6 ? 0.6 : a > 0.3 ? 0.4 : 0.2; drawHeroAt(c, e.u, x, y, e.skugga ? { pose: e.pose, flip: e.flip, skugga: true } : { pose: e.pose, flip: e.flip, tint: e.col }); c.restore();
      break;
    }
    case 'shadowcopy': {   // skuggkopian (a207): kliver ur röken, tar sats, hugger samma hugg och blåser bort i rök. (x, y) = fötterna
      const S = TON.shade, dir = e.flip ? 1 : -1, IN = 0.08, HIT = e.hit ?? 0.2, OUT0 = Math.min(d - 0.18, HIT + 0.16);
      const pose = t < IN + 0.05 ? 11 : t < HIT - 0.03 ? 12 : 13, fx = Math.round(x + dir * (t < HIT ? (t / HIT) * 5 : 5));
      if (t < OUT0 + 0.06) ell(c, fx, y + 1, 9, 2, S[5]);   // skuggan på marken
      if (t < OUT0) {
        c.save(); al(c, t < IN ? t / IN : 1); drawHeroAt(c, e.u, fx, y, { pose, flip: e.flip, skugga: true }); c.restore();
        if (t < IN + 0.04) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.6, r = 6 + t * 70; smoke(c, fx + Math.cos(a) * r, y - 18 + Math.sin(a) * r * 0.9, 3, S[i % 2 ? 3 : 4], i); }
      } else {   // blåser bort: figuren tonas i platta steg och röken driver bakåt och uppåt
        const q = cl((t - OUT0) / (d - OUT0));
        c.save(); al(c, 0.9 - q); drawHeroAt(c, e.u, fx - dir * Math.round(q * 3), y - Math.round(q * 2), { pose: 13, flip: e.flip, skugga: true }); c.restore();
        for (let i = 0; i < 9; i++) { const px = fx - dir * (q * (10 + i * 3)) + (i % 3 - 1) * 5, py = y - 4 - i * 4 - q * (8 + (i % 3) * 6), r = Math.max(1, Math.round((4 + (i % 2) * 2) * (1 - q * 0.5))); al(c, 1.2 - q); if (q < 0.35) { disc(c, px, py, r, S[4]); disc(c, px - 1, py - 1, Math.max(0, r - 2), S[3]); } else smoke(c, px, py, r, S[i % 2 ? 3 : 4], i); }
        c.globalAlpha = 1;
      }
      break;
    }
    case 'rankspark': {   // rangen syns i träffen (a213, s202): rang IV en krans gnistor i en andra färg, rang V en guldglimt, stjärnorna stiger
      // rang IV: silvergnistor (som en silvermedalj före rang V:s guld); is- och stålfärdigheter får lila så att kransen syns mot deras egen träff
      // rang V: kransen blir guld
      const T2 = e.lvl >= 2 ? TON.gold : e.ton === 'ice' || e.ton === 'steel' || e.ton === 'water' ? TON.shade : TON.steel, G = TON.gold, sd = e.seed || 0;
      if (k < 0.8) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + sd, r = 12 + eo(k / 0.8) * 22; spark(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85, k < 0.45 ? 3 : k < 0.65 ? 2 : 1, T2[1], T2[0]); }
      burst(c, x, y, t, 8, 75, T2, sd * 3 + 11, { life: 0.36, tail: 1, g: 90 });
      if (e.lvl >= 2) {   // guldglimten: en stor fyruddig stjärna som blänker till snett ovanför träffen, och tre små efter
        // (till höger om träffen, efter den vita blixten, så att skadesiffran inte döljer den)
        const gk = cl((t - 0.12) / 0.34); if (t > 0.12 && gk < 1) { const r = Math.round(Math.sin(gk * PI) * 9); spark(c, x + 22, y - 2, r + 1, G[4]); spark(c, x + 22, y - 2, r, G[1]); }
        for (let i = 0; i < 3; i++) { const q = cl((t - 0.2 - i * 0.08) / 0.22); if (q > 0 && q < 1) spark(c, x + [-20, 18, -12][i], y + [6, 14, -6][i], Math.round(Math.sin(q * PI) * 4), G[1]); }
      }
      for (let i = 0; i < (e.st | 0); i++) {   // stjärnorna efter rang V: en guldstjärna per stjärna stiger ur träffen
        const q = cl((t - 0.14 - i * 0.04) / (d - 0.2)); if (q <= 0 || q >= 1 || (q > 0.75 && Math.floor(t * 20 + i) % 2)) continue;
        star5(c, x - (e.st - 1) * 4 + i * 8 - 2, y + 14 - Math.round(eo(q) * 12), G);   // under skadesiffran, så att den inte döljer dem
      }
      break;
    }
    case 'mghost': { const a = 1 - k; c.save(); c.globalAlpha = a > 0.6 ? 0.5 : a > 0.3 ? 0.35 : 0.2; c.drawImage(e.im, Math.round(x), Math.round(y)); c.restore(); break; }
    case 'shatter': {   // ett besegrat monster: vit blixt, sedan faller det sönder i bitar
      const im = e.im, W = im.width, H = im.height, bx = Math.round(x), by = Math.round(y), S = W > 44 ? 7 : 5;
      if (t < 0.09) { c.drawImage(e.white, bx, by); break; }
      const tt = t - 0.09, q = cl(tt / (d - 0.09)), cx = W / 2, cy = H * 0.55;
      for (let j = 0; j < H; j += S) for (let i = 0; i < W; i += S) {
        const id = i * 31 + j * 17, vx = ((i + S / 2 - cx) / cx) * 62 + (hs(id, 1) - 0.5) * 34, vy = ((j + S / 2 - cy) / cy) * 40 - 44 - hs(id, 2) * 34, life = 0.5 + hs(id, 3) * 0.5;
        if (q > life) continue;
        const a = (life - q) / life; c.globalAlpha = a > 0.5 ? 1 : a > 0.25 ? 0.65 : 0.35;
        const sh = a < 0.4 ? 1 : 0; c.drawImage(hs(id, 4) < 0.2 && q < 0.25 ? e.white : im, i + sh, j + sh, S - sh * 2, S - sh * 2, Math.round(bx + i + sh + vx * tt), Math.round(by + j + sh + vy * tt + 190 * tt * tt), S - sh * 2, S - sh * 2);
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 8; i++) { const a = hs(i, 9) * TAU, r = 6 + tt * 60 * (0.5 + hs(i, 8)); if (q < 0.5) spark(c, bx + cx + Math.cos(a) * r, by + cy + Math.sin(a) * r * 0.8, q < 0.25 ? 2 : 1, i % 2 ? VIT : T[1]); }
      if (q < 0.5) ring(c, bx + cx, by + H - 3, 6 + q * W, 2 + q * 5, T[1], { gap: 2 });
      break;
    }
    case 'twinkle': {   // segerglitter kring en hjälte
      for (let i = 0; i < 5; i++) { const ph = (t * 1.4 + i * 0.2) % 1, a = hs(i + Math.floor(t * 1.4 + i * 0.2) * 7, 3) * TAU, r = 12 + hs(i, 4) * 10, s = ph < 0.25 ? 1 : ph < 0.5 ? 3 : ph < 0.75 ? 2 : 0; if (s) spark(c, x + Math.cos(a) * r, y - 4 + Math.sin(a) * r * 1.2, s, i % 2 ? T[1] : T[2]); }
      break;
    }
    // ---------- 19 dec: kistan (m103). Nästa steg (sällsynthet, s111) skalar med e.lvl 0–3 och byter e.ton ----------
    case 'glint': {   // en liten blänk (lås, klinga)
      spark(c, x, y, Math.round((k < 0.5 ? k : 1 - k) * 6), T[1]);
      break;
    }
    case 'lootglow': {   // skenet bakom ett föremål som visas upp: strålar som vrider sig, en skiva och gnistor
      const lvl = e.lvl | 0, n = 8 + lvl * 2, g = eo(cl(t / 0.3)), a0 = t * 0.9;
      for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, L = Math.round((i % 2 ? 9 : 15) * g + lvl * 3), cs = Math.cos(a), sn = Math.sin(a); for (let s = 10; s < 10 + L; s += 2) R(c, x + cs * s, y + sn * s, s < 15 ? 2 : 1, s < 15 ? 2 : 1, i % 2 ? T[2] : T[1]); }
      al(c, 0.4); disc(c, x, y, Math.round(10 * g), T[2]); c.globalAlpha = 1; ring(c, x, y, 10 * g, 10 * g, T[1], { gap: 2, ph: -t });
      for (let i = 0; i < 5 + lvl * 2; i++) { const ph = (t * 1.2 + i * 0.23) % 1, a = hs(i + Math.floor(t * 1.2 + i * 0.23) * 5, 7) * TAU, r = 13 + hs(i, 2) * 12; if (ph < 0.6) spark(c, x + Math.cos(a) * r, y + Math.sin(a) * r, ph < 0.3 ? 2 : 1, i % 2 ? T[0] : T[1]); }
      break;
    }
    case 'tone': {   // bardens ton: en not som flyger, med ljudvågor efter sig (a101)
      const [px, py] = arcPos(e, k), dir = e.x1 < e.x ? 1 : -1;
      for (let i = 1; i < 4; i++) { const kk = k - i * 0.1; if (kk <= 0) continue; const [qx, qy] = arcPos(e, kk); ring(c, x0 + qx + dir * 2, y0 + qy - 2, 2 + i, 3 + i * 2, T[i < 2 ? 1 : i < 3 ? 2 : 3], { a0: dir > 0 ? -0.9 : PI - 0.9, a1: dir > 0 ? 0.9 : PI + 0.9, n: 8 + i * 3 }); }
      note(c, x0 + px - 3, y0 + py + 2 + Math.round(Math.sin(t * 34) * 1.5), T[1], true);
      break;
    }
    case 'shieldwall': {   // sköldmuren: en hög sköld slår upp ur marken framför hjälten, blänker och tonar bort (a103). (x, y) = sköldens fot
      const up = eo(cl(t / 0.1)), fade = cl((d - t) / 0.25), H = 30, W = 7, GD = TON.gold, n = Math.round(H * up), top = Math.round(y) - n;
      const wd = (i) => (i < 3 ? W - (2 - i) : i < H * 0.55 ? W : Math.max(0, Math.round(W * (1 - (i - H * 0.55) / (H * 0.45)))));
      al(c, fade);
      for (let i = 0; i < n; i++) R(c, x - wd(i) - 1, top + i - (i ? 0 : 1), wd(i) * 2 + 3, i ? 1 : 2, T[5]);
      for (let i = 0; i < n; i++) { const w = wd(i); R(c, x - w, top + i, w * 2 + 1, 1, T[3]); R(c, x - w, top + i, Math.max(1, w), 1, T[2]); R(c, x - w, top + i, 1, 1, GD[1]); R(c, x + w, top + i, 1, 1, GD[3]); if (i === 0) R(c, x - w, top, w * 2 + 1, 1, GD[1]); }
      if (n > 14) { disc(c, x, top + 10, 3, GD[4]); disc(c, x, top + 10, 2, GD[2]); R(c, x - 1, top + 9, 1, 1, GD[0]); }
      const sw = Math.round(-6 + ((t - 0.1) / 0.3) * (H + 10)); if (t > 0.1 && t < 0.4) for (let i = 0; i < 3; i++) { const yy = sw - i; if (yy > 0 && yy < n - 2) R(c, x - wd(yy) + 1, top + yy, Math.max(1, wd(yy) * 2 - 1), 1, T[0]); }
      c.globalAlpha = 1;
      if (t < 0.25) { spark(c, x - 4, top + 3, 3, T[1]); burst(c, x, y, t, 7, 55, TON.dust, 3, { life: 0.3, up: 30, g: 200 }); }
      break;
    }
    case 'target': {   // jägarmärket: en måltavla snäpper fast på fienden (miss = den glider av och tonar bort) (a103)
      const g = cl(t / 0.14), r = Math.round(20 - eo(g) * 11), fade = cl((d - t) / 0.2), ox = e.miss ? Math.round(t * t * 160) : 0, oy = e.miss ? Math.round(t * t * 90) : 0;
      al(c, fade); bullseye(c, x + ox, y + oy, r, T); c.globalAlpha = 1;
      if (!e.miss && t > 0.14 && t < 0.3) { for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; spark(c, x + Math.cos(a) * 14, y + Math.sin(a) * 14, 2, T[0]); } }
      break;
    }
    case 'stars': {   // stjärnor slås ur fienden och snurrar över huvudet (sköldslaget, a102)
      const n = e.n || 4, out = eo(cl(t / 0.15)), fade = cl((d - t) / 0.2);
      for (let i = 0; i < n; i++) { const a = t * 7 + i / n * TAU, sn = Math.sin(a), px = x + Math.cos(a) * 14 * out, py = y - out * 4 + sn * 4 * out, r = fade < 0.5 ? 1 : sn > -0.2 ? 3 : 2; spark(c, px, py, r + 1, T[5]); spark(c, px, py, r, sn > -0.2 ? T[2] : T[3]); }
      break;
    }
    case 'sight': {   // siktet: en ring med fyra streck som sluter sig om målet och låser (siktat skott, a102)
      const lock = e.lock ?? d * 0.7, g = cl(t / lock), r = Math.round(22 - eo(g) * 13), on = t >= lock, col = on ? T[0] : T[1], a0 = (1 - g) * 1.2;
      if (on && Math.floor((t - lock) / 0.05) % 2) break;
      ring(c, x, y, r + 1, r + 1, T[5], { sz: 2, gap: on ? 1 : 2 }); ring(c, x, y, r, r, col, { gap: on ? 1 : 2 });
      for (let i = 0; i < 4; i++) { const a = a0 + i * PI / 2, cs = Math.cos(a), sn = Math.sin(a); line(c, x + cs * (r - 3), y + sn * (r - 3), x + cs * (r + 4), y + sn * (r + 4), T[5], 3); line(c, x + cs * (r - 3), y + sn * (r - 3), x + cs * (r + 4), y + sn * (r + 4), col, 1); }
      R(c, x - 1, y - 1, 3, 3, T[5]); R(c, x, y, 1, 1, on ? '#ff5a4c' : T[1]);
      break;
    }
    case 'trail': {   // ljusspår efter ett snabbt skott: en rak strimma som tunnas ut bakifrån
      const X1 = x0 + e.x1, Y1 = y0 + e.y1, q = cl(t / d), n = Math.ceil(Math.hypot(X1 - x, Y1 - y) / 2);
      for (let i = Math.floor(q * n); i <= n; i++) { const s = i / n, px = x + (X1 - x) * s, py = y + (Y1 - y) * s; if (q < 0.4) R(c, px, py - 1, 2, 3, T[3]); R(c, px, py, 2, 1, s > q + 0.3 ? T[0] : T[1]); }
      break;
    }
    // ---------- rullarnas färdigheter (s102–s104) och sällsyntheternas påbyggnad (s111) ----------
    case 'shieldspin': {   // väktarens sköld snurrar i en båge (Sköldkast)
      const [ax, ay] = arcPos(e, k), px = x0 + ax, py = y0 + ay, w = [6, 4, 2, 4][Math.floor(t * 24) % 4];
      for (let i = 1; i <= 4; i++) { const [qx, qy] = arcPos(e, Math.max(0, k - i * 0.07)); R(c, x0 + qx - 2, y0 + qy, 5, 1, T[Math.min(4, i)]); }
      ell(c, px, py, w + 1, 8, T[5]); ell(c, px, py, w, 7, T[3]); ell(c, px - 1, py - 1, Math.max(1, w - 2), 5, T[2]); R(c, px - 1, py - 1, 2, 2, TON.gold[2]); R(c, px - 1, py - 5, 1, 3, T[0]);
      break;
    }
    case 'flamewall': {   // eldvägg: lågor slår upp i rad längs marken
      const n = Math.max(3, Math.round(Math.abs(e.x1 - e.x) / 7)), H = e.h || 22;
      for (let i = 0; i < n; i++) { const q = i / (n - 1), up = cl((t - q * 0.25) / 0.12), dn = cl((d - t) / 0.3), h = Math.round(H * Math.min(up, dn) * (0.7 + hs(i, 3) * 0.5)); if (h > 2) flame(c, Math.round(x + (e.x1 - e.x) * q), Math.round(y + (hs(i, 5) - 0.5) * 6), h, T, i * 2, t); }
      break;
    }
    case 'meteor': {   // meteoren faller snett över hela bilden med eldsvans
      const fall = e.fall || 0.45, q = cl(t / fall), sx = x + 150, sy = y - 190, r = e.r || 8; if (t > fall) break;
      const px = sx + (x - sx) * q * q, py = sy + (y - sy) * q * q;
      for (let i = 14; i >= 1; i--) { const qq = Math.max(0, q - i * 0.035), tx = sx + (x - sx) * qq * qq, ty = sy + (y - sy) * qq * qq, rr = Math.max(1, Math.round(r * (1 - i / 16))); if (i > 8) { al(c, 0.4); smoke(c, tx, ty, rr + 1, T[4], i); c.globalAlpha = 1; } else disc(c, tx + (hs(i, Math.floor(t * 30)) - 0.5) * 4, ty, rr, i > 5 ? T[3] : i > 2 ? T[2] : T[1]); }
      disc(c, px, py, r + 2, T[5]); disc(c, px, py, r + 1, T[3]); disc(c, px - 1, py - 1, r - 1, '#6c4a3c'); disc(c, px - 2, py - 2, r - 3, '#8c6850'); R(c, px + 1, py + 2, 3, 2, '#3c2a26'); R(c, px - 4, py + 1, 2, 2, '#3c2a26');
      disc(c, px - r + 1, py + r - 2, 3, T[1]); R(c, px - r, py + r - 2, 2, 2, T[0]);
      break;
    }
    case 'blizz': {   // isstorm: snö och isflisor far snett över hela scenen
      if (!E) break; const g = Math.min(cl(t / 0.15), cl((d - t) / 0.25)), n = Math.round((e.n || 40) * g);
      for (let i = 0; i < n; i++) { const ph = (t * (0.9 + hs(i, 1) * 0.8) + hs(i, 2)) % 1, px = x0 + E.w * (1.1 - ph * 1.3) + hs(i, 3) * 30, py = E.top + hs(i, 4) * E.h * 0.9 + ph * 40; if (i % 5 === 0) shard(c, px, py, -2, 1, 5, 1.2, T); else { R(c, px, py, i % 3 ? 1 : 2, 1, T[i % 2]); if (i % 4 === 0) R(c, px + 2, py - 1, 3, 1, T[2]); } }
      break;
    }
    case 'vortex': {   // virvel på marken: ringar som snurrar, skum i kanten (Malströmmen)
      const g = Math.min(eo(cl(t / 0.25)), cl((d - t) / 0.3)), rx = Math.round((e.r || 40) * g), ry = Math.round(rx * 0.3); if (rx < 4) break;
      ell(c, x, y, rx, ry, T[5]); ell(c, x, y, rx - 1, Math.max(1, ry - 1), T[4]);
      for (let j = 0; j < 4; j++) { const r1 = rx * (1 - j * 0.22), a0 = t * (5 + j * 2) + j; ring(c, x, y, r1, r1 * 0.3, T[j % 2 ? 2 : 3], { a0, a1: a0 + PI * 1.3, sz: j ? 1 : 2 }); ring(c, x, y, r1 - 2, (r1 - 2) * 0.3, T[0], { a0: a0 + PI * 1.1, a1: a0 + PI * 1.3 }); }
      ell(c, x, y, Math.max(1, rx * 0.14), Math.max(1, ry * 0.2), T[5]);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - t * 3, ph = (t * 2 + i * 0.3) % 1; R(c, x + Math.cos(a) * rx, y + Math.sin(a) * ry - ph * 7, 1, 2, T[0]); }
      break;
    }
    case 'tornado': {   // virvelvind kring hjälten: band som snurrar runt och stiger
      const g = Math.min(cl(t / 0.1), cl((d - t) / 0.2)), H = e.h || 44, R0 = e.r || 20;
      for (let j = 0; j < 6; j++) { const yy = y - j * (H / 6), rr = R0 * (0.5 + j * 0.12) * g, a0 = t * 16 + j * 1.1; if (rr < 2) continue; ring(c, x, yy, rr, rr * 0.28, T[j % 2 ? 1 : 2], { a0, a1: a0 + PI * 1.2, sz: 2 }); ring(c, x, yy, rr, rr * 0.28, T[0], { a0: a0 + PI, a1: a0 + PI * 1.25, sz: 2 }); }
      break;
    }
    case 'seraph': {   // skyddsängeln: en gestalt av ljus med vingar sänker sig över gruppen
      const g = Math.min(eo(cl(t / 0.35)), cl((d - t) / 0.4)), yy = Math.round(y - (1 - eo(cl(t / 0.5))) * 40 + Math.sin(t * 3) * 2), fl = Math.sin(t * 5) * 3;
      al(c, g);
      for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const L = 22 - i * 3, wy = yy - 6 + i * 4 + (i < 2 ? -fl : fl * 0.3) * (1 - i / 5); for (let q = 0; q < L; q++) { const px = x + sd * (5 + q), py = wy - Math.sin(q / L * PI) * (5 - i) + q * 0.25; R(c, px, py, 1, 3, q > L - 4 ? T[2] : i % 2 ? T[1] : T[0]); if (q === L - 1) R(c, px + sd, py + 1, 1, 2, T[3]); } }
      disc(c, x, yy - 12, 4, T[0]); R(c, x - 4, yy - 8, 9, 16, T[0]); R(c, x - 5, yy, 11, 10, T[1]); R(c, x - 6, yy + 8, 13, 4, T[1]); R(c, x - 3, yy - 6, 2, 12, '#ffffff');
      ring(c, x, yy - 19, 5, 2, T[2], { sz: 1 }); ring(c, x, yy - 19, 5, 2, T[0], { gap: 2 });
      c.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + i * 0.17) % 1; R(c, x - 26 + i * 10 + Math.sin(ph * 6 + i) * 3, yy + 6 + ph * 40, 2, 1, T[1]); }
      break;
    }
    case 'anchor': {   // ankaret i kedja: svingas i en hög båge och slår ner (Ankarslag)
      const q = cl(t / (e.fly || 0.3)), [ax, ay] = arcPos(e, q * q), px = Math.round(x0 + ax), py = Math.round(y0 + ay);
      const n = Math.ceil(Math.hypot(px - x, py - y) / 4); for (let i = 0; i <= n; i++) { const u = i / Math.max(1, n), cx = x + (px - x) * u, cy = y + (py - y) * u + Math.sin(u * PI) * (q < 1 ? -6 : 4); R(c, cx - 1, cy - 1, 3, 3, T[5]); R(c, cx, cy, 1, 1, i % 2 ? T[1] : T[3]); }
      R(c, px - 2, py - 9, 5, 17, T[5]); R(c, px - 7, py + 3, 15, 5, T[5]); R(c, px - 5, py - 7, 11, 3, T[5]);
      R(c, px - 1, py - 8, 3, 15, T[3]); R(c, px - 1, py - 8, 1, 15, T[1]); R(c, px - 4, py - 6, 9, 1, T[2]); R(c, px - 6, py + 4, 13, 2, T[3]); R(c, px - 6, py + 4, 13, 1, T[1]); R(c, px - 7, py + 2, 2, 3, T[2]); R(c, px + 6, py + 2, 2, 3, T[3]); ring(c, px, py - 10, 2, 2, T[1], { n: 8 });
      break;
    }
    case 'chain': {   // kedja genom flera punkter (Kedjeharpun): växer fram länk för länk och dras åt
      const P = e.pts, tot = P.length - 1, g = cl(t / (e.grow || 0.25)) * tot, fade = cl((d - t) / 0.2);
      for (let sg = 0; sg < tot; sg++) { const q = cl(g - sg); if (q <= 0) break; const [xa, ya] = P[sg], [xb, yb] = P[sg + 1], N = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / 3)), n = Math.ceil(N * q); for (let i = 0; i <= n; i++) { const u = i / N, cx = x0 + xa + (xb - xa) * u, cy = y0 + ya + (yb - ya) * u + Math.sin(u * PI) * (e.sag || 3) * fade; if (fade < 0.5 && i % 2) continue; R(c, cx - 1, cy - 1, 3, 3, T[5]); R(c, cx, cy, 1, 1, i % 2 ? T[1] : T[3]); } }
      break;
    }
    case 'dragon': {   // mässingsdraken (Mästerverket): hals i leder, huvud med käke som öppnas, ånga ur nacken
      const g = Math.min(eo(cl(t / 0.35)), cl((d - t) / 0.3)), hx = Math.round(x + (1 - g) * 110), hy = Math.round(y - (1 - g) * 30 + Math.sin(t * 4) * 2), open = e.open && t > e.open && t < d - 0.35 ? 4 : 1;
      for (let i = 7; i >= 1; i--) { const sx = hx + 6 + i * 9 + Math.sin(t * 3 + i * 0.7) * 2, sy = hy - i * i * 0.9 + 3; disc(c, sx, sy, 6, T[5]); disc(c, sx, sy, 5, T[3]); disc(c, sx - 1, sy - 1, 3, T[2]); R(c, sx - 1, sy - 6, 2, 2, T[1]); R(c, sx - 1, sy + 3, 3, 1, T[4]); }
      R(c, hx - 14, hy - 7, 26, 9, T[5]); R(c, hx - 13, hy - 6, 24, 7, T[3]); R(c, hx - 13, hy - 6, 24, 2, T[2]); R(c, hx - 12, hy - 6, 8, 1, T[1]); R(c, hx - 15, hy - 3, 3, 3, T[5]); R(c, hx - 14, hy - 2, 2, 1, T[4]);
      R(c, hx - 12, hy + 1 + open, 20, 4, T[5]); R(c, hx - 11, hy + 1 + open, 18, 2, T[4]); for (let i = 0; i < 4; i++) { R(c, hx - 11 + i * 4, hy + 1, 1, 2, '#fff8ec'); R(c, hx - 9 + i * 4, hy + open, 1, 2, '#fff8ec'); }
      R(c, hx + 1, hy - 5, 3, 3, OUT); R(c, hx + 2, hy - 4, 1, 1, open > 1 ? '#ff6a3c' : '#ffe070');
      R(c, hx + 6, hy - 11, 3, 5, T[5]); R(c, hx + 10, hy - 12, 3, 6, T[5]); R(c, hx + 7, hy - 10, 1, 3, T[1]); R(c, hx + 11, hy - 11, 1, 4, T[1]);
      for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i * 0.33) % 1; al(c, ph < 0.5 ? 0.65 : 0.4); smoke(c, hx + 16 + i * 3, hy - 12 - ph * 16, 2 + Math.round(ph * 3), '#f0ece8', i); } c.globalAlpha = 1;
      break;
    }
    case 'emberfall': {   // gnistor som faller kvar efter en Legendary (tre färger)
      const n = e.n || 26, W = e.w || 120, T2 = TON[e.ton2] || TON.gold;
      for (let i = 0; i < n; i++) { const st = hs(i, 1) * 0.3, life = 0.5 + hs(i, 2) * 0.5, q = (t - st) / life; if (q <= 0 || q >= 1) continue; if (q > 0.7 && (i + Math.floor(t * 20)) % 2) continue; R(c, x + (hs(i, 3) - 0.5) * W + Math.sin(q * 5 + i) * 3, y - 50 + hs(i, 4) * 30 + q * q * 60, 1, q < 0.4 ? 2 : 1, i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? T[1] : T2[2]); }
      break;
    }
    case 'scar': {   // spåret som ligger kvar en tur efter en Legendary: sprucken mark, brinnande ring, is, ljus eller mörker
      const g = Math.min(cl(t / 0.2), cl((d - t) / 0.4)), rx = Math.round(e.r || 30), ry = Math.round(rx * 0.26), sk = e.s; if (g <= 0) break;
      al(c, g);
      if (sk === 'crack') { for (let j = 0; j < 6; j++) { let px = x, py = y; const a = j / 6 * TAU + 0.4; for (let i = 1; i <= 5; i++) { const qx = x + Math.cos(a + (hs(i, j) - 0.5) * 0.5) * rx * i / 5, qy = y + Math.sin(a) * ry * i / 5 + (hs(i, j + 9) - 0.5) * 2; line(c, px, py, qx, qy, T[5], i < 3 ? 2 : 1); if (i < 3 && Math.floor(t * 3 + j) % 3 === 0) R(c, qx, qy, 1, 1, T[2]); px = qx; py = qy; } } }
      else if (sk === 'fire') { ring(c, x, y, rx, ry, T[4], { sz: 2 }); ring(c, x, y, rx, ry, T[2], { gap: 2, ph: t }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, h = 4 + Math.round(hs(i, Math.floor(t * 8)) * 4); if (Math.sin(a) > -0.4) flame(c, Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), h, T, i, t); } }
      else if (sk === 'ice') { ell(c, x, y, rx, ry, T[4]); ell(c, x - 2, y - 1, rx - 3, Math.max(1, ry - 2), T[3]); ell(c, x - 4, y - 1, rx * 0.5, Math.max(1, ry * 0.4), T[2]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; shard(c, x + Math.cos(a) * rx * 0.8, y + Math.sin(a) * ry * 0.8, Math.cos(a) * 0.4, -1, 5 + (i % 2) * 3, 1.5, T); } if (Math.floor(t * 2) % 3 === 0) spark(c, x - rx * 0.3, y - 1, 2, T[0]); }
      else { const D = sk === 'dark'; ring(c, x, y, rx, ry, T[D ? 4 : 2], { sz: 1 }); ring(c, x, y, rx - 4, Math.max(1, ry - 1), T[D ? 3 : 1], { gap: 2, ph: -t * 0.8 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * (D ? -0.6 : 0.6), px = x + Math.cos(a) * (rx - 2), py = y + Math.sin(a) * (ry - 0.5); if (D) smoke(c, px, py - 2, 2, T[4], i); else spark(c, px, py, i % 2 ? 2 : 1, T[1]); } for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i * 0.25) % 1; R(c, x - rx * 0.6 + i * rx * 0.4, y - ph * 14, 1, 2, T[D ? 2 : 0]); } }
      c.globalAlpha = 1;
      break;
    }
    case 'sleepz': {   // Z som stiger (vaggvisa, sporer)
      for (let i = 0; i < 3; i++) { const ph = cl((t - i * 0.12) / (d - 0.3)); if (ph <= 0 || ph >= 1) continue; zed(c, x + 4 + i * 4 + Math.sin(ph * 6) * 2, y - 8 - ph * 20, i === 2 ? 2 : 1, T); }
      break;
    }
  }
}
// liten femuddig guldstjärna (5×6) med mörk kontur: stjärnrangen (s202). (x, y) = övre vänstra hörnet
export function star5(c, x, y, G = TON.gold) {
  x = Math.round(x); y = Math.round(y);
  R(c, x + 1, y - 1, 3, 3, OUT); R(c, x - 1, y + 1, 7, 2, OUT); R(c, x, y + 3, 5, 2, OUT); R(c, x - 1, y + 4, 2, 2, OUT); R(c, x + 4, y + 4, 2, 2, OUT);
  R(c, x + 2, y, 1, 2, G[0]); R(c, x, y + 2, 5, 1, G[1]); R(c, x + 1, y + 3, 3, 1, G[2]); R(c, x + 1, y + 2, 1, 1, G[0]); R(c, x, y + 4, 1, 1, G[2]); R(c, x + 4, y + 4, 1, 1, G[3]);
}
// måltavla: röd ring, vit ring, röd mitt och fyra siktstreck utanför
function bullseye(c, x, y, r, T) {
  x = Math.round(x); y = Math.round(y);
  ring(c, x, y, r + 1, r + 1, T[5], { sz: 2 }); ring(c, x, y, r, r, T[3], { sz: 2 }); if (r > 5) ring(c, x, y, r - 3, r - 3, VIT); disc(c, x, y, Math.max(1, Math.round(r * 0.3)), T[5]); disc(c, x, y, Math.max(0, Math.round(r * 0.3) - 1), T[2]); R(c, x, y, 1, 1, VIT);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { R(c, x + dx * (r + 2) - (dx ? (dx > 0 ? 0 : 3) : 1), y + dy * (r + 2) - (dy ? (dy > 0 ? 0 : 3) : 1), dx ? 4 : 3, dy ? 4 : 3, T[5]); R(c, x + dx * (r + 3) - (dx < 0 ? 1 : 0), y + dy * (r + 3) - (dy < 0 ? 1 : 0), dx ? 2 : 1, dy ? 2 : 1, VIT); }
}
// det lilla jägarmärket som sitter kvar över en märkt fiende
export function markIcon(c, x, y, t) {
  const T = TON.blood; x = Math.round(x); y = Math.round(y + Math.sin(t * 4) * 1.5);
  disc(c, x, y, 5, T[5]); disc(c, x, y, 4, T[3]); disc(c, x, y, 3, VIT); disc(c, x, y, 1, T[3]); R(c, x, y, 1, 1, T[1]);
  R(c, x - 1, y + 6, 3, 2, T[5]); R(c, x, y + 6, 1, 3, T[3]);
}
// ---------- buffarna som små ikoner (rapporten a107): en mörk bricka i buffens färg med ett tecken på 5×5 ----------
const BUFF_GLYPH = {
  protect: ['#####', '#####', '#####', '.###.', '..#..'], guard: ['#####', '#...#', '#...#', '.#.#.', '..#..'],
  brave: ['....#', '...#.', '#.#..', '.#...', '#.#..'], haste: ['#.#..', '.#.#.', '..#.#', '.#.#.', '#.#..'],
  regen: ['..#..', '..#..', '#####', '..#..', '..#..'], taunt: ['.###.', '.###.', '..#..', '.....', '..#..'],
  weak: ['..#..', '..#..', '#####', '.###.', '..#..'], slow: ['#####', '.###.', '..#..', '.###.', '#####'],
  sleep: ['#####', '...#.', '..#..', '.#...', '#####'], poison: ['..#..', '.###.', '#####', '#####', '.###.'],
  stun: ['..#..', '.###.', '#####', '.###.', '#.#.#'], shadow: ['.###.', '##...', '#....', '##...', '.###.'],
  burn: ['..#..', '.##..', '.###.', '#####', '.###.'], cover: ['#.#.#', '#####', '#####', '.###.', '..#..'], angel: ['.###.', '#...#', '.###.', '.....', '..#..'],
  bunch: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], clone: ['##.##', '##.##', '.....', '##.##', '##.##'], turret: ['#####', '..###', '.###.', '.###.', '#####'],
};
export const BUFF_W = 8;   // en ikon är 7 bred, plus 1 i mellanrum
export function buffIcon(c, b, x, y) {
  const g = BUFF_GLYPH[b]; if (!g) return false;
  const T = TON[BUFF_TON[b]] || TON.steel; x = Math.round(x); y = Math.round(y);
  R(c, x + 1, y, 5, 7, OUT); R(c, x, y + 1, 7, 5, OUT);
  R(c, x + 1, y + 1, 5, 5, T[4]); R(c, x + 1, y + 1, 5, 1, T[3]); R(c, x + 1, y + 1, 1, 5, T[3]);   // ljuset uppifrån vänster
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (g[j][i] === '#') R(c, x + 1 + i, y + 1 + j, 1, 1, j < 2 ? T[0] : T[1]);
  return true;
}
function zed(c, x, y, big, T) {
  x = Math.round(x); y = Math.round(y); const s = big > 1 ? 5 : 3;
  R(c, x - 1, y - 1, s + 2, s + 2, T[5]);
  R(c, x, y, s, 1, T[0]); R(c, x, y + s - 1, s, 1, T[0]); for (let i = 1; i < s - 1; i++) R(c, x + s - 1 - i, y + i, 1, 1, T[1]);
}

// ======================================================================= AUROR (så länge buffen är aktiv)
// (x, y) = fötterna, s = { w, h } figurens storlek, t = tiden (med figurens egen förskjutning)
export function auraBack(c, b, x, y, s, t) {
  const T = TON[BUFF_TON[b]] || TON.steel, cy = y - s.h / 2;
  if (b === 'brave') {   // röd kraft som stiger bakom hjälten
    ell(c, x, y, s.w * 0.72, 3, T[4]); ell(c, x, y, s.w * 0.52, 2, T[3]);
    for (let i = 0; i < 8; i++) { const ph = (t * 1.5 + i * 0.37) % 1, px = Math.round(x - s.w * 0.62 + (i / 7) * s.w * 1.24), h = Math.round(6 + Math.sin(ph * PI) * 10), py = Math.round(y - ph * (s.h + 6)); al(c, ph > 0.7 ? 0.6 : 1); R(c, px - 2, py - h + 2, 5, h - 2, T[4]); R(c, px - 1, py - h, 3, h, T[4]); R(c, px - 1, py - h + 3, 3, h - 4, T[3]); R(c, px, py - h + 1, 1, h - 2, i % 2 ? T[2] : T[1]); if (ph < 0.5) R(c, px, py - h + 1, 1, 3, T[0]); }
    c.globalAlpha = 1;
  } else if (b === 'taunt') {   // pulserande röd ring kring fötterna
    const p = (t * 1.6) % 1, r = s.w * 0.5 + p * 7;
    ring(c, x, y, r, r * 0.3, T[3], { gap: p > 0.6 ? 2 : 1, sz: p < 0.5 ? 2 : 1 }); ring(c, x, y, s.w * 0.5, s.w * 0.15, T[2]);
  } else if (b === 'haste') {   // fartstreck bakom
    for (let i = 0; i < 6; i++) { const ph = (t * 2.4 + i * 0.27) % 1, yy = Math.round(y - 4 - i * (s.h / 6.2)), L = Math.round(6 + (1 - ph) * 12), px = Math.round(x + s.w * 0.4 + ph * 14); R(c, px, yy, L, 1, ph < 0.4 ? T[0] : T[1]); R(c, px + 2, yy + 1, L - 2, 1, T[3]); }
  } else if (b === 'shadow') {   // gömd: skuggrök som stiger kring fötterna
    ell(c, x, y, s.w * 0.7, 3, T[5]);
    for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + i * 0.29) % 1, px = x - s.w * 0.6 + (i / 5) * s.w * 1.2 + Math.sin(t * 3 + i) * 2, py = y - ph * s.h * 0.8, r = Math.round(4 * (1 - ph)); if (r > 0) smoke(c, px, py, r + 1, T[ph < 0.5 ? 4 : 3], i); }
  } else if (b === 'protect') {   // sköldbubblans bakre halva
    const rx = s.w * 0.62, ry = s.h * 0.56;
    al(c, 0.2); ell(c, x, cy - 1, rx, ry, T[3]); c.globalAlpha = 1;
  }
}
export function auraFront(c, b, x, y, s, t) {
  const T = TON[BUFF_TON[b]] || TON.steel, cy = y - s.h / 2, top = y - s.h;
  if (b === 'protect') {   // skimrande bubbla: kant, glans uppe till vänster och sexkanter som vandrar
    const rx = s.w * 0.62, ry = s.h * 0.56, n = Math.ceil((rx + ry) * 2.2), sh = t * 1.2;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, hl = Math.cos(a - sh) > 0.86 || Math.cos(a - sh + PI) > 0.95, px = x + Math.cos(a) * rx, py = cy - 1 + Math.sin(a) * ry; if (hl) { R(c, px, py, 2, 1, T[0]); } else if (i % 2 === (Math.floor(t * 3) & 1)) R(c, px, py, 1, 1, a > PI * 0.9 && a < PI * 1.7 ? T[1] : T[2]); }
    for (let i = 0; i < 5; i++) R(c, x - rx * 0.62 + i, cy - ry * 0.62 - i, 1, 1, T[0]); R(c, x - rx * 0.5, cy - ry * 0.3, 1, 2, T[1]);
    const hp = Math.floor(t * 1.5) % 3, hx = x + [-0.3, 0.35, 0.05][hp] * rx, hy = cy + [0.25, -0.2, 0.45][hp] * ry, ph = (t * 1.5) % 1;
    if (ph < 0.6) { al(c, ph < 0.3 ? 0.65 : 0.4); R(c, hx - 1, hy - 2, 3, 1, T[1]); R(c, hx - 1, hy + 2, 3, 1, T[1]); R(c, hx - 3, hy - 1, 1, 3, T[1]); R(c, hx + 3, hy - 1, 1, 3, T[1]); R(c, hx - 2, hy - 2, 1, 1, T[1]); R(c, hx + 2, hy - 2, 1, 1, T[1]); R(c, hx - 2, hy + 2, 1, 1, T[1]); R(c, hx + 2, hy + 2, 1, 1, T[1]); c.globalAlpha = 1; }
  } else if (b === 'guard') {   // sköldblänk framför
    const gx = Math.round(x - s.w * 0.55 - 2), gy = Math.round(cy), H = 8;
    for (let i = -H; i <= H; i++) { const w = i < 2 ? 5 : Math.round(5 * (1 - (i - 2) / (H - 1))); if (w <= 0) continue; if (i === -H || i === H || true) { R(c, gx - w, gy + i, 1, 1, T[1]); R(c, gx + w, gy + i, 1, 1, T[3]); } if (i === -H) R(c, gx - w, gy + i, w * 2 + 1, 1, T[1]); al(c, 0.3); R(c, gx - w + 1, gy + i, w * 2 - 1, 1, T[2]); c.globalAlpha = 1; }
    const sw = Math.round(((t * 0.9) % 1) * (H * 3) - H * 1.5); for (let i = 0; i < 2; i++) if (Math.abs(sw + i) < H - 2) R(c, gx - 3, gy + sw - i, 6, 1, T[0]);
  } else if (b === 'regen') {   // gröna plus som stiger sakta
    ring(c, x, y, s.w * 0.55, s.w * 0.17, T[3], { gap: (Math.floor(t * 3) & 1) + 1 });
    for (let i = 0; i < 6; i++) { const ph = (t * 0.7 + i * 0.167) % 1, px = x + Math.round(Math.sin(i * 2.4 + 1) * s.w * 0.6), py = Math.round(y - 3 - ph * (s.h + 2)), r = ph > 0.12 && ph < 0.82 ? 1 : 0; if (r) { R(c, px - 2, py - 1, 5, 3, T[4]); R(c, px - 1, py - 2, 3, 5, T[4]); R(c, px - 1, py, 3, 1, T[1]); R(c, px, py - 1, 1, 3, T[1]); } else R(c, px, py, 1, 1, T[2]); }
  } else if (b === 'taunt') {   // ilskemärke vid huvudet
    const px = Math.round(x + s.w * 0.42), py = Math.round(top + 4 + ((Math.floor(t * 4) % 2) ? 1 : 0));
    R(c, px - 4, py - 4, 9, 9, 'rgba(0,0,0,0)'); for (const [dx, dy, w, h] of [[-3, -1, 3, 1], [-1, -3, 1, 3], [1, -1, 3, 1], [1, -3, 1, 3], [-3, 1, 3, 1], [-1, 1, 1, 3], [1, 1, 3, 1], [1, 1, 1, 3]]) { R(c, px + dx - 1, py + dy - 1, w + 2, h + 2, T[5]); }
    for (const [dx, dy, w, h] of [[-3, -1, 3, 1], [-1, -3, 1, 3], [1, -1, 3, 1], [1, -3, 1, 3], [-3, 1, 3, 1], [-1, 1, 1, 3], [1, 1, 3, 1], [1, 1, 1, 3]]) R(c, px + dx, py + dy, w, h, T[3]);
  } else if (b === 'haste') {   // gula gnistor vid fötterna
    const ph = Math.floor(t * 8) % 4; R(c, x - s.w * 0.4 + ph * 3, y - 1, 2, 1, T[1]); R(c, x + s.w * 0.2 - ph * 2, y + 1, 2, 1, T[0]);
    for (let i = 0; i < 2; i++) { const p2 = (t * 2 + i * 0.5) % 1, yy = top + 8 + i * 14; R(c, x - s.w * 0.6 - 2 + p2 * 4, yy, 3, 1, T[0]); R(c, x - s.w * 0.6 - 3 + p2 * 4, yy + 1, 2, 1, T[2]); }
  } else if (b === 'brave') {   // glöd som lossnar uppåt framför
    for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i * 0.33) % 1, px = x - s.w * 0.4 + i * s.w * 0.4 + Math.sin(ph * 6 + i) * 2; R(c, px, y - 6 - ph * s.h, 1, 1, ph < 0.5 ? T[1] : T[2]); }
  } else if (b === 'poison') {   // giftbubblor som stiger
    for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i * 0.33) % 1, px = x - s.w * 0.3 + i * s.w * 0.3 + Math.sin(ph * 5 + i) * 2, py = top + 8 - ph * 14, r = ph < 0.8 ? 2 : 3; if (ph < 0.8) { ring(c, px, py, r, r, T[5], { n: 12, sz: 2 }); ring(c, px, py, r, r, i % 2 ? T[2] : T[3], { n: 12 }); R(c, px - 1, py - 1, 1, 1, T[0]); } else { R(c, px - 3, py, 1, 1, T[2]); R(c, px + 3, py, 1, 1, T[2]); R(c, px, py - 3, 1, 1, T[2]); } }
    R(c, x - 2, y - 1, 4, 1, T[3]);
  } else if (b === 'sleep') {   // Zzz
    for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i * 0.33) % 1; zed(c, x + s.w * 0.25 + ph * 8 + Math.sin(ph * 6) * 2, top + 6 - ph * 16, ph > 0.5 ? 2 : 1, T); }
  } else if (b === 'stun') {   // stjärnor som snurrar över huvudet
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3, px = x + Math.cos(a) * Math.min(12, s.w * 0.45), py = top + 1 + Math.sin(a) * 3; if (Math.sin(a) > -0.3) { spark(c, px, py, 3, T[5]); spark(c, px, py, 2, T[2]); } else R(c, px, py, 1, 1, T[3]); }
  } else if (b === 'slow') {   // blå pilar nedåt och tunga droppar
    for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i * 0.5) % 1, px = Math.round(x - s.w * 0.45 + i * s.w * 0.9), py = Math.round(cy - 6 + ph * 12); al(c, ph > 0.7 ? 0.5 : 1); R(c, px - 3, py - 1, 7, 3, T[5]); R(c, px - 2, py, 5, 3, T[5]); R(c, px - 1, py + 2, 3, 2, T[5]); R(c, px - 2, py, 5, 1, T[2]); R(c, px - 1, py + 1, 3, 1, T[2]); R(c, px, py + 2, 1, 1, T[1]); c.globalAlpha = 1; }
    const p = Math.floor(t * 2) % 2; R(c, x - 5, y + p, 3, 1, T[3]); R(c, x + 3, y + 1 - p, 3, 1, T[3]);
  } else if (b === 'burn') {   // brinner: två små lågor som slickar figuren
    flame(c, Math.round(x - s.w * 0.25), Math.round(y - s.h * 0.25), 7, T, 1, t); flame(c, Math.round(x + s.w * 0.2), Math.round(y - s.h * 0.55), 6, T, 4, t);
    const ph = (t * 1.3) % 1; R(c, x + Math.sin(t * 5) * 3, top + 2 - ph * 8, 1, 1, ph < 0.5 ? T[1] : T[3]);
  } else if (b === 'angel') {   // skyddsängeln: en gloria som svävar över huvudet
    const hy = Math.round(top - 4 + Math.sin(t * 3) * 1.5); ring(c, x, hy + 1, 6, 2, T[4], { sz: 1 }); ring(c, x, hy, 6, 2, T[1], { sz: 1 }); ring(c, x, hy, 6, 2, T[0], { gap: 3, ph: t * 2 });
  } else if (b === 'bunch') {   // hopdragna: en kedja runt fötterna
    const rx = s.w * 0.55, n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.8, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * rx * 0.28; if (Math.sin(a) < -0.5) continue; R(c, px - 1, py - 1, 3, 3, OUT); R(c, px, py, 1, 1, i % 2 ? TON.steel[1] : TON.steel[3]); }
  } else if (b === 'turret') {   // urverkstornet står bredvid skytten: fot, kropp, pipa åt vänster och ett kugghjul som tickar
    const tx = Math.round(x + s.w * 0.75), ty = Math.round(y), fr = Math.floor(t * 6) % 2;
    R(c, tx - 5, ty - 3, 11, 4, OUT); R(c, tx - 4, ty - 10, 9, 8, OUT); R(c, tx - 10, ty - 9, 7, 4, OUT);
    R(c, tx - 4, ty - 2, 9, 2, T[4]); R(c, tx - 4, ty - 2, 9, 1, T[3]); R(c, tx - 3, ty - 9, 7, 7, T[3]); R(c, tx - 3, ty - 9, 7, 2, T[2]); R(c, tx - 3, ty - 9, 2, 7, T[2]); R(c, tx - 2, ty - 8, 1, 1, T[0]);
    R(c, tx - 9, ty - 8, 6, 2, T[4]); R(c, tx - 9, ty - 8, 6, 1, TON.steel[1]);
    R(c, tx, ty - 6, 3, 3, OUT); R(c, tx + (fr ? 0 : 1), ty - 6 + (fr ? 1 : 0), fr ? 3 : 1, fr ? 1 : 3, T[1]); R(c, tx + 1, ty - 5, 1, 1, T[0]);
  } else if (b === 'weak') {   // sprucken sköld och lila pil ner
    const px = Math.round(x - s.w * 0.4), py = Math.round(top + 5 + Math.sin(t * 4) * 1.5);
    R(c, px - 4, py - 4, 9, 7, T[5]); R(c, px - 3, py + 3, 7, 2, T[5]); R(c, px - 2, py + 5, 5, 1, T[5]); R(c, px - 1, py + 6, 3, 1, T[5]);
    R(c, px - 3, py - 3, 7, 6, T[3]); R(c, px - 2, py + 3, 5, 2, T[3]); R(c, px - 1, py + 5, 3, 1, T[3]); R(c, px - 3, py - 3, 3, 4, T[2]);
    R(c, px, py - 3, 1, 2, T[5]); R(c, px - 1, py - 1, 1, 2, T[5]); R(c, px, py + 1, 1, 2, T[5]); R(c, px + 1, py + 3, 1, 2, T[5]);
    const ph = (t * 1.1) % 1; R(c, px + 6, py - 2 + ph * 5, 1, 4, T[1]); R(c, px + 5, py + 1 + ph * 5, 3, 1, T[1]); R(c, px + 6, py + 2 + ph * 5, 1, 1, T[1]);
  }
}

// ======================================================================= GENOMBROTTETS BILD AV HJÄLTEN
// Ett färgat band glider in över scenen med hjältens byst och genombrottets namn, fartstreck bakom.
export function cutIn(c, x, y, w, t, T, hero, name) {
  const IN = 0.14, OUT_T = 0.78, END = 0.92; if (t >= END) return;
  const kin = eo(cl(t / IN)), kout = cl((t - OUT_T) / (END - OUT_T)), H = 54, hh = Math.round(H * (t < IN ? kin : 1 - kout * kout));
  if (hh < 2) return;
  const y0 = Math.round(y + (H - hh) / 2);
  c.save(); c.beginPath(); c.rect(x, y0, w, hh); c.clip();
  R(c, x, y, w, H, T[4]);
  for (let i = 0; i < H; i += 2) R(c, x, y + i, w, 1, i < H * 0.5 ? T[3] : T[4]);
  R(c, x, y + 6, w, H - 12, T[3]); R(c, x, y + 12, w, H - 24, T[2]);
  for (let i = 0; i < 14; i++) { const sp = 260 + hs(i, 2) * 320, L = 14 + hs(i, 3) * 40, yy = y + 3 + Math.floor(hs(i, 4) * (H - 6)), px = x + w - ((t * sp + hs(i, 5) * w * 2) % (w + L * 2)) + L; R(c, px, yy, L, 1, i % 3 ? T[1] : T[0]); if (i % 4 === 0) R(c, px + 2, yy + 1, L * 0.6, 1, T[2]); }
  const bx = Math.round(x + w - 58 + (1 - kin) * 90 - (t - IN) * 14 - kout * kout * 140), by = y + 4;
  for (let i = 0; i < 3; i++) R(c, bx + 44 + i * 9, by + 6 + i * 13, 26 - i * 6, 2, T[1]);
  bust(c, hero, bx, by, 48);
  const tx = Math.round(x + 8 - (1 - kin) * 80 + (t - IN) * 10 - kout * kout * 100), sc = textW(name, 2) <= w - 70 ? 2 : 1;
  text(c, name, tx, y + (sc === 2 ? 20 : 24), { color: '#ffffff', outline: T[5], scale: sc });
  R(c, tx, y + (sc === 2 ? 38 : 34), Math.min(w - 76, textW(name, sc)), 1, T[0]);
  c.restore();
  R(c, x, y0 - 2, w, 1, T[5]); R(c, x, y0 - 1, w, 1, T[0]); R(c, x, y0 + hh, w, 1, T[0]); R(c, x, y0 + hh + 1, w, 1, T[5]);
}
// ring av ljus vid fötterna på den som laddar ett genombrott
export function powerRing(c, x, y, t, T) {
  const r = 12 + Math.round(Math.sin(t * 14)); ring(c, x, y, r, r * 0.34, T[1], { gap: 2, ph: t * 4 }); ring(c, x, y, r + 4, (r + 4) * 0.34, T[3], { gap: 3, ph: -t * 3 });
  for (let i = 0; i < 8; i++) { const ph = (t * 2.2 + i / 8) % 1, a = i / 8 * TAU, px = x + Math.cos(a) * 13, py = y + Math.sin(a) * 4 - ph * 30; R(c, px, py, 1, 3, ph < 0.5 ? T[0] : T[2]); }
}
