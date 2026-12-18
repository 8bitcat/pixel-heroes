// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
import { V, PAL, rect, panel, frame, titleTag, plate, surface, frameStart, CLIP } from './gfx.js';
import { icon } from './art.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

const P = { x: -1, y: -1, pressN: 0, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0, only = null;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now(), pressN: (P.pressN | 0) + 1 });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { frameStart(); hits = []; barrier = 0; only = null; for (const s of scrolls.values()) s.live = false; }
// guiden (grundregel 1c): bara de här rutorna tar emot tryck den här bildrutan, resten av skärmen är nedtonad
export function focusOnly(rects) { only = rects; }
// anmäl en tryckyta. → true om fingret hålls nere på den just nu (för nedtryckt utseende)
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__tl) window.__tl.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return;
  if (only && !only.some((r) => inside(tp.x, tp.y, r.x - 3, r.y - 3, r.w + 6, r.h + 6))) return;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('tap');
    h.fn?.(tp);
    return;
  }
}
// rullyta: → förskjutning i y. Anropa endScroll() efteråt.
const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h }); CLIP.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(216,160,48,0.75)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); CLIP.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// Knapparna är skulpterade plattor i samma språk som panelerna (gfx.js): mörk kontur, ljus kant uppe till vänster,
// en läpp nertill som försvinner när man trycker. Varje platta ritas en gång per sort och storlek.
// kind: 'go' (glödande huvudknapp), 'gold' (guld), 'wood' (sten med guldkant), 'on' (sten i bred guldram, påslaget
//       eller valt), 'teal' (jade), 'pap' (elfenben), 'red', 'dark' (låst)
// o: { kind, icon, disabled, dot, small }
const KINDS = {
  go: { k: 0x3a1614, hi: 0xffe2a8, top: 0xffb868, mid: 0xf0843c, low: 0xd9532b, lip: 0x9a3420, ink: PAL.vit, sh: '#9a3420' },
  gold: { k: 0x3a2414, hi: 0xfff8d0, top: 0xfff0a0, mid: 0xf6d050, low: 0xd8a030, lip: 0xa87020, ink: '#3a2620' },
  wood: { k: 0x10122a, hi: 0xf6d050, top: 0xd8a030, mid: 0x4a5a94, low: 0x3c4a7a, lip: 0x1c2240, edge: 0xa87020, face: [0x7a8cc0, 0x55669c], ink: PAL.pap0, sh: '#1c2240' },
  on: { k: 0x10122a, hi: 0xfff0a0, top: 0xf6d050, mid: 0x55669c, low: 0x4a5a94, lip: 0x2a3358, edge: 0xd8a030, face: [0xa9b4d6, 0x7a8cc0], wide: 0xa87020, ink: PAL.gul0, sh: '#1c2240' },
  teal: { k: 0x122a2c, hi: 0xd0f4ea, top: 0x9ad4cc, mid: 0x5aa8a2, low: 0x44888a, lip: 0x2a5a60, ink: PAL.vit, sh: '#2a5a60' },
  pap: { k: 0x3a2418, hi: 0xfffdf4, top: 0xfff8ec, mid: 0xf6e8c8, low: 0xe0c890, lip: 0x9c7a48, ink: '#3a2620' },
  red: { k: 0x2e1018, hi: 0xffc0a8, top: 0xff9a84, mid: 0xe8604c, low: 0xc23e3a, lip: 0x8c2636, ink: PAL.vit, sh: '#8c2636' },
  dark: { k: 0x10122a, hi: 0x4a5078, top: 0x3a4066, mid: 0x2c3154, low: 0x242846, lip: 0x161a34, ink: '#7a82a8' },
};
const kindOf = (k) => KINDS[k] || KINDS.wood;
// en knapplatta: locket (w × h − läpp) över en läpp. down = intryckt (locket nere, ingen läpp syns)
function cap(P, w, h, K, down, r = 1) {
  const lip = h >= 16 ? 2 : 1, ch = h - lip, R = Math.min(r, 2);
  const inM = (x, y) => x >= 0 && y >= 0 && x < w && y < ch && Math.min(x, w - 1 - x) + Math.min(y, ch - 1 - y) >= R;
  const edge = (x, y) => !inM(x - 1, y) || !inM(x + 1, y) || !inM(x, y - 1) || !inM(x, y + 1);
  if (!down) for (let y = 0; y < ch; y++) for (let x = 0; x < w; x++) if (inM(x, y)) P.px(x, y + lip, edge(x, y) ? K.k : K.lip);
  const oy = down ? lip : 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < w; x++) {
    if (!inM(x, y)) continue;
    let col;
    if (edge(x, y)) col = K.k;
    else {
      const top = !inM(x, y - 2) || (y === 1), left = x === 1 || !inM(x - 2, y), bot = y === ch - 2 || !inM(x, y + 2), right = x === w - 2 || !inM(x + 2, y);
      if (top && !right) col = K.hi; else if (left && !bot) col = K.top; else if (bot || right) col = K.edge || K.low;
      else if (K.wide && (y === 2 || x === 2 || y === ch - 3 || x === w - 3)) col = K.wide;
      else { const f0 = K.wide ? 3 : 2, yy = y - f0, fh = ch - 2 * f0, lite = K.face ? K.face[0] : K.top, mid = K.mid, low = K.face ? K.low : K.low; col = yy === 0 ? (K.face ? ((x + y) & 1 ? K.face[1] : mid) : lite) : yy === 1 && !K.face && ((x + y) & 1) ? lite : yy >= fh - 1 ? low : yy === fh - 2 && ((x + y) & 1) ? low : mid; }
    }
    P.px(x, y + oy, col);
  }
}
const capIm = (kind, w, h, down, r = 1) => plate(`b:${kind}:${w}:${h}:${down ? 1 : 0}:${r}`, w, h, (P) => cap(P, w, h, KINDS[kind] || KINDS.wood, down, r));
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const kind = o.disabled ? 'dark' : KINDS[o.kind] ? o.kind : 'wood', K = KINDS[kind];
  const down = hit(x, y - 2, w, h + 2, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const lip = h >= 16 ? 2 : 1, dy = down ? lip : 0;
  rect(c, x + 1, y + h, w - 2, 1, 'rgba(8,8,26,0.4)');
  c.drawImage(capIm(kind, w, h, down), x, y);
  surface(x, y, w, h, 2);
  const tw = textW(label) + (o.icon ? (label ? 18 : 16) : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - lip - 9) / 2) + 1 + dy;
  if (o.icon) icon(c, o.icon, tx, y + Math.round((h - lip - 16) / 2) + dy, o.disabled ? { alpha: 0.45 } : {});
  if (label) text(c, label, tx + (o.icon ? 18 : 0), ty, { color: K.ink, shadow: K.sh, raw: true });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
// röd pärla: något nytt finns här
export function dot(c, x, y) { x = Math.round(x); y = Math.round(y); rect(c, x + 1, y, 4, 6, '#10122a'); rect(c, x, y + 1, 6, 4, '#10122a'); rect(c, x + 1, y + 1, 4, 4, PAL.rod1); rect(c, x + 1, y + 1, 2, 1, PAL.vit); rect(c, x + 3, y + 4, 2, 1, PAL.rod3); rect(c, x + 4, y + 3, 1, 1, PAL.rod3); }
// fyrkantig ikonknapp: en liten stenbricka med guldkant
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, down = hit(x - 3, y - 3, s + 6, s + 6, fn), dy = down ? 1 : 0;
  const kind = o.on ? 'go' : KINDS[o.kind] ? (o.kind === 'pap' ? 'wood' : o.kind) : 'wood';
  rect(c, x + 2, y + s, s - 4, 1, 'rgba(8,8,26,0.4)');
  c.drawImage(capIm(kind, s, s, down, 2), x, y);
  surface(x, y, s, s, 2);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 17) >> 1) + dy + (down ? 1 : 0));
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 4, 9, '#10122a'); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.gul1, raw: true }); }
}
// stängkrysset: en röd emaljbricka i guldram med ett gräddvitt kryss
function closeButton(c, x, y, fn, s = 20) {
  const down = hit(x - 3, y - 3, s + 6, s + 6, fn);
  rect(c, x + 2, y + s, s - 4, 1, 'rgba(8,8,26,0.4)');
  c.drawImage(plate(`close:${s}:${down ? 1 : 0}`, s, s, (P) => {
    cap(P, s, s, { k: 0x10122a, hi: 0xfff0a0, top: 0xf6d050, mid: 0xc23e3a, low: 0x8c2636, lip: 0x6e4418, edge: 0xa87020, face: [0xff9a84, 0xe8604c] }, down, 2);
    const oy = down ? 2 : 0, m = s >> 1;
    for (let i = -4; i <= 3; i++) for (const [ax, ay] of [[m + i, m - 1 + i], [m - 1 - i, m - 1 + i]]) { P.px(ax, ay + oy + 1, 0x6e1a28); }
    for (let i = -4; i <= 3; i++) for (const [ax, ay] of [[m + i, m - 1 + i], [m - 1 - i, m - 1 + i]]) { P.px(ax, ay + oy - 1, 0xfff8ec); P.px(ax, ay + oy, 0xf0e4cc); }
  }), x, y);
  surface(x, y, s, s, 2);
}
// mörk slöja + en ruta i nattblå sten med guldram, titelbricka och stängkryss. → { x, y, w, h } för innehållet
// en ruta glider upp 16 bildpunkter och studsar lätt när den öppnas (rapporten a4). Ny rubrik, eller ingen ruta förra
// bildrutan, räknas som en ny ruta. kind = 'perg' ger en pergamentsida innanför ramen (mörk text).
const OPEN = { title: null, t0: 0, last: 0 };
export const MBOX = { x: 0, y: 0, w: 0, h: 0 };   // var den senaste rutan ritades, så att den kan glida ut när den stängs (rapporten a108)
const backOut = (k) => { const c1 = 2.4, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
export function modal(c, w, h, title, onClose, kind = 'pap') {
  const now = performance.now();
  if (title !== OPEN.title || now - OPEN.last > 120) OPEN.t0 = now;
  OPEN.title = title; OPEN.last = now;
  const k = Math.min(1, (now - OPEN.t0) / 180), off = Math.round((1 - backOut(k)) * 16);
  rect(c, 0, 0, V.W, V.H, `rgba(12,12,34,${(0.74 * Math.min(1, k * 2.5)).toFixed(2)})`);
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 6 + (V.H - V.top - V.bot - h) / 2) + off;
  hit(x, y, w, h, null, { quiet: true });
  MBOX.x = x; MBOX.y = y - off; MBOX.w = w; MBOX.h = h;
  frame(c, x, y, w, h);
  if (kind === 'perg') panel(c, x + 3, y + 3, w - 6, h - 6, 'perg');
  if (title) titleTag(c, V.W / 2, y - 9, title);
  if (onClose) closeButton(c, x + w - 15, y - 10, onClose);
  return { x: x + 8, y: y + 12, w: w - 16, h: h - 18 };
}
