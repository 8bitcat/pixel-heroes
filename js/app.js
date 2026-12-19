// Det gemensamma navet: vilken skärm som visas, vilken ruta som ligger överst och små meddelanden. Modulerna pratar med varandra genom G i stället för att importera varandra i cirkel.
import { V, PAL, rect, panel } from './gfx.js';
import { text, wrap, textW, LINE } from './font.js';
import { L } from './i18n.js';
import { play } from './sound.js';

export const G = {
  t: 0, screen: 'guild', data: null, modal: null, mdata: null, queue: [],
  // byter skärm: den öppna rutan stängs, och nästa ruta i kön (pris, notisfråga …) visas i stället för att försvinna
  go(screen, data = null) { G.screen = screen; G.data = data; G.modal = null; G.mdata = null; const n = G.queue.shift(); if (n) { G.modal = n[0]; G.mdata = n[1]; } G.onScreen?.(screen); },
  // rutor som ska visas efter varandra (belöning, erbjudande …): nästa visas när den förra stängs
  show(modal, data = null) { if (G.modal) G.queue.push([modal, data]); else { G.modal = modal; G.mdata = data; play('oppna'); } },
  // öppnar en ruta direkt ovanpå den som är öppen (Byt i hjälterutan m.fl.); när den stängs kommer den förra tillbaka
  swap(modal, data = null) { if (G.modal) G.queue.unshift([G.modal, G.mdata]); G.modal = modal; G.mdata = data; play('oppna'); },
  close() { G.modal = null; G.mdata = null; const n = G.queue.shift(); if (n) { G.modal = n[0]; G.mdata = n[1]; play('oppna'); } else play('stang', 0.6); },
  st8(h) { try { window.stats8?.h(h); } catch { /* ingen statistik */ } },
};

// ---------- små meddelanden överst ----------
let toast = null;
const TOAST_T = 2.6;
// Under striden väntar vanliga lappar (träning klar m.m.) tills striden är slut, så att de aldrig ligger över «Seger!»,
// vågskylten eller genombrottets bildremsa (rapporten a202). Fel ('bad') visas direkt.
const held = [];
const holdNow = (kind) => kind !== 'bad' && G.screen === 'battle' && !G.modal;
export function say1(msg, kind = 'info') { if (holdNow(kind)) { if (held.length < 4) held.push([msg, kind]); return; } toast = { msg, kind, t: G.t }; }
export function drawToast(c) {
  if (!toast && held.length && !holdNow('info')) { const [msg, kind] = held.shift(); toast = { msg, kind, t: G.t }; }
  if (!toast) return;
  const age = G.t - toast.t;
  if (age > TOAST_T) { toast = null; return; }
  const lines = wrap(toast.msg, V.cw - 40), w = Math.max(...lines.map((l) => textW(l))) + 16, h = lines.length * LINE + 9;
  // i butiken hamnar lappen längst ner, så att den inte täcker en vara (rapporten u6)
  const low = G.screen === 'shop' && !G.modal, strid = G.screen === 'battle' && !G.modal && G.toastY;   // i striden: under turordningen (rapporten a109)
  const y = strid ? G.toastY + Math.round(Math.max(0, 1 - age * 8) * -6) : low ? V.H - V.bot - 34 - h - 8 + Math.round(Math.max(0, 1 - age * 8) * 20) : V.top + 40 + Math.round(Math.max(0, 1 - age * 8) * -20), x = Math.round(V.W / 2 - w / 2);
  // de sista 0,3 sekunderna tonar lappen ut i tre steg och glider en aning (rapporten a108)
  const left = TOAST_T - age, a = left > 0.3 ? 1 : left > 0.2 ? 0.75 : left > 0.1 ? 0.5 : 0.25, yy = y + (left < 0.3 ? Math.round((0.3 - left) * 20) * (low ? 1 : -1) : 0);
  c.save(); c.globalAlpha = a;
  panel(c, x, yy, w, h, toast.kind === 'bad' ? 'dark' : 'pap');
  lines.forEach((l, i) => text(c, l, V.W / 2, yy + 5 + i * LINE, { align: 'c', color: toast.kind === 'bad' ? PAL.rod0 : PAL.ink }));
  c.restore();
}

// ---------- pratbubbla från en hjälte: say(text, x, y) där (x,y) är munnen ----------
let bubble = null;
export function say(msg, x, y, secs = 2.4) { bubble = { msg: L(msg), x, y, t: G.t, secs }; }
export function drawBubble(c) {
  if (!bubble || G.tipShown) return;
  const age = G.t - bubble.t;
  if (age > bubble.secs) { bubble = null; return; }
  const lines = wrap(bubble.msg, 120), w = Math.max(...lines.map((l) => textW(l))) + 10, h = lines.length * LINE + 6;
  let x = Math.round(bubble.x - w / 2), y = Math.round(bubble.y - h - 6);
  x = Math.max(V.cx + 2, Math.min(V.cx + V.cw - w - 2, x)); y = Math.max(V.top + 2, y);
  rect(c, x + 1, y, w - 2, h, PAL.kontur); rect(c, x, y + 1, w, h - 2, PAL.kontur);
  rect(c, x + 1, y + 1, w - 2, h - 2, PAL.vit);
  const tx = Math.max(x + 4, Math.min(x + w - 6, Math.round(bubble.x)));
  rect(c, tx, y + h - 1, 3, 2, PAL.vit); rect(c, tx + 1, y + h + 1, 1, 2, PAL.kontur); rect(c, tx - 1, y + h - 1, 1, 2, PAL.kontur); rect(c, tx + 3, y + h - 1, 1, 2, PAL.kontur);
  lines.forEach((l, i) => text(c, l, x + 5, y + 4 + i * LINE, { color: PAL.ink }));
}
export const bubbleUp = () => !!bubble;
