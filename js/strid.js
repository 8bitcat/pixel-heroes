// Stridsskärmen: monstren till vänster, hjältarna till höger, i uppdragets område. Överst syns turordningen
// (vem som agerar härnäst), längst ner hjältarnas liv, magi och genombrott och kommandona när det är en hjältes tur:
// Anfall, Färdighet, Försvar, Dryck och Genombrott. Motorn (battle.js) avgör allt; här spelas händelserna upp.
// Allt ritas i Drömgårdens kit: 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, sel-out-kontur, varma skuggor.
import { V, PAL, rect, panel, frame, meter, shadow, blit, text, textW } from './gfx.js';
import { hit, button, block } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import { drawHeroAt, portrait, bust, tinted } from './stridshjalte.js';
import { drawFx, auraBack, auraFront, cutIn, powerRing, markIcon, buffIcon, BUFF_W, TON, BUFF_TON } from './stridfx.js';
import { monSpr, monSize, MON } from './monster.js';
import { drawMeadow } from './angsmark.js';
import { drawMarsh } from './myr.js';
import { drawCoast } from './kust.js';
import { drawWaste } from './sot.js';
import { drawRuins } from './ruiner.js';
import { SKILLS, LIMITS, CLASSES, BUFFS, ELEMENTS, REGIONS, MONSTERS, ITEM, BOSS } from './data.js';
import { S, persist, bumpDaily, finishBattle } from './state.js';
import { current, order, unit, heroAct, monsterAct, autoCmd, canUse, targetsFor, flee } from './battle.js';
import { SCR, fit, qTitle, fmtN } from './screens.js';
import { Form, ramp } from './form.js';
import { play } from './sound.js';
import { wrap, LINE } from './font.js';
import { rankTxt } from './traning.js';

const ARK = window.ARK, C = ARK.PAL;
const STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, VIT = C.vitt, TRA = C.tra, JORD = C.jord, SAND = C.sand;
const GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420];
const SH = 176, LH = 128, TILE = 160;

// ======================================================================= LANDSKAPEN
const LAND = [
  { sky: [0xc8ecf8, 0xb0e0f2, 0x98d4ec], far: [GRAS[3], GRAS[2]], ground: [GRAS[1], GRAS[2]], path: [JORD[0], JORD[1], JORD[2]] },
  { sky: [0xd0dcd8, 0xbccac6, 0xa6b8b4], far: [0x5c7a74, 0x6e8c86], ground: [0x6e9a5a, 0x5a8a4a], path: [0x9a8a68, 0x7a6a50, 0x5c4e3c] },
  { sky: [0xd0f0fa, 0xb4e4f6, 0x98d8f0], far: [VAT[2], VAT[1]], ground: [SAND[0], SAND[1]], path: [SAND[1], SAND[2], SAND[3]] },
  { sky: [0x9a6a72, 0x7a5064, 0x5e4058], far: [0x3c2a3e, 0x4c3648], ground: [0x7a6c6a, 0x645858], path: [0x5c5050, 0x4a4042, 0x3a3234] },
  { sky: [0x8ab8f0, 0xa8ccf4, 0xc8e0fa], far: [0xe8e0d0, 0xc8bca8], ground: [0xe8e0d0, 0xc8bca8], path: [0xd8ccb4, 0xb8a888, 0x9a8a6c] },
];
function sky(reg) {
  const Ld = LAND[reg];
  return A.spr(`bsky:${reg}`, 32, SH, (P) => {
    for (const [y, h, i] of [[0, 40, 0], [40, 26, 1], [66, SH - 66, 2]]) P.rect(0, y, 32, h, Ld.sky[i]);
    P.dither(0, 36, 32, 8, Ld.sky[0], Ld.sky[1], 0.5); P.dither(0, 62, 32, 8, Ld.sky[1], Ld.sky[2], 0.5);
  }, false);
}
function farLayer(reg) {
  const Ld = LAND[reg];
  return A.spr(`bfar:${reg}`, TILE, LH, (P) => {
    const r = ARK.rng(reg * 31 + 7);
    if (reg === 2) {   // havet med skum och ett vrak
      P.rect(0, 58, TILE, 30, Ld.far[0]); P.rect(0, 58, TILE, 2, Ld.far[1]);
      for (let i = 0; i < 18; i++) { const x = Math.floor(r() * TILE), y = 62 + Math.floor(r() * 22); P.rect(x, y, 4 + Math.floor(r() * 6), 1, i % 3 ? VAT[1] : VIT[0]); }
      P.rect(104, 50, 26, 8, TRA[3]); P.rect(104, 50, 26, 1, TRA[2]); P.rect(114, 30, 2, 20, TRA[4]); P.rect(108, 34, 8, 10, VIT[1]); P.linje(104, 58, 98, 52, TRA[3]);
      return;
    }
    if (reg === 4) {   // svävande öar med ruiner
      for (const [x, y, w] of [[20, 50, 34], [96, 34, 40], [70, 70, 22]]) {
        P.rect(x, y, w, 5, Ld.far[0]); P.rect(x, y, w, 1, 0xfff8ec);
        for (let i = 0; i < w; i++) { const d = Math.round(Math.sin(i / w * Math.PI) * (w / 3)); P.rect(x + i, y + 5, 1, d, i % 3 ? 0x9a8a7c : 0x7a6c60); }
        P.rect(x + 4, y - 10, 3, 10, Ld.far[1]); P.rect(x + w - 9, y - 14, 3, 14, Ld.far[1]); P.rect(x + 3, y - 12, 7, 2, Ld.far[0]); P.rect(x + w - 10, y - 16, 5, 2, Ld.far[0]);
        P.rect(x + 2, y + 1, w - 4, 1, GRAS[1]);
      }
      return;
    }
    for (let x = 0; x < TILE; x++) {
      const t = x / TILE * Math.PI * 2;
      const h = reg === 3 ? 30 + Math.abs(Math.sin(t * 2.0)) * 26 + Math.sin(t * 5) * 5 : 18 + Math.sin(t * 2) * 8 + Math.sin(t * 3 + 1) * 5;
      const top = 88 - Math.round(h);
      P.rect(x, top, 1, 88 - top, Ld.far[0]);
      if (reg !== 3) P.px(x, top, Ld.far[1]);
      if (reg === 3 && x % 37 === 9) for (let y = top + 3; y < 86; y += 2) P.px(x + ((y >> 2) % 2), y, GLOD[2]);
    }
    if (reg === 1) for (let i = 0; i < 14; i++) { const x = Math.floor(i * 11.4 + r() * 6), b = 70 + Math.floor(r() * 8), h = 16 + Math.floor(r() * 10); for (let y = 0; y < h; y++) { const w = Math.max(1, Math.floor(y / 2.4)); P.rect(x - w, b - h + y, w * 2 + 1, 1, y % 4 === 0 ? Ld.far[1] : 0x4a6660); } }
    if (reg === 3) { P.ellips(40, 30, 4, 3, 0x7a6070); P.ellips(46, 24, 5, 4, 0x8a7080); P.ellips(52, 18, 4, 3, 0x9a8090); }
  }, false);
}
function midLayer(reg) {
  return A.spr(`bmid:${reg}`, TILE, LH, (P) => {
    const r = ARK.rng(reg * 17 + 3);
    if (reg === 0) {
      for (const x of [14, 70, 126]) { P.rect(x + 3, 78, 3, 14, TRA[3]); P.ellips(x + 4, 72, 9, 8, GRAS[2]); P.ellips(x + 2, 69, 6, 5, GRAS[1]); P.px(x - 1, 67, GRAS[0]); P.rect(x - 4, 78, 17, 2, GRAS[3]); }
      for (let x = 30; x < 62; x += 6) P.rect(x, 84, 2, 8, TRA[2]); P.rect(30, 86, 32, 1, TRA[1]); P.rect(30, 89, 32, 1, TRA[2]);
      for (let x = 92; x < 118; x += 2) P.rect(x, 82 + (x % 4 ? 1 : 0), 1, 10, GUL[x % 3 ? 1 : 2]);
    } else if (reg === 1) {
      for (const x of [8, 46, 88, 132]) { P.rect(x + 4, 84, 2, 8, TRA[4]); for (let y = 0; y < 30; y++) { const w = Math.max(1, Math.floor(y / 2.2)); P.rect(x + 5 - w, 56 + y, w * 2, 1, y % 5 === 0 ? 0x4e7a5e : 0x36584e); } }
      for (let i = 0; i < 6; i++) { const x = Math.floor(r() * TILE); P.rect(x, 74 + Math.floor(r() * 10), 20 + Math.floor(r() * 16), 2, 0xe0ece8, 0.5); }
      for (const x of [30, 108]) { P.rect(x, 86, 3, 6, VIT[0]); P.rect(x - 1, 84, 5, 2, ROD[1]); P.px(x, 84, ROD[0]); }
    } else if (reg === 2) {
      for (const x of [20, 96]) { P.ellips(x, 86, 12, 7, STEN[2]); P.ellips(x - 3, 83, 8, 4, STEN[1]); P.px(x - 6, 81, STEN[0]); }
      P.rect(56, 88, 18, 3, TRA[2]); P.rect(56, 88, 18, 1, TRA[1]); P.rect(140, 84, 2, 8, TRA[3]); P.rect(136, 84, 10, 1, TRA[2]);
    } else if (reg === 4) {   // pelare och trappsteg i guldsten
      for (const x of [12, 78, 140]) { P.rect(x, 64, 8, 28, 0xd8ccb4); P.rect(x, 64, 2, 28, 0xfff0d8); P.rect(x + 6, 64, 2, 28, 0xb8a888); P.rect(x - 2, 62, 12, 3, GUL[2]); P.rect(x - 2, 62, 12, 1, GUL[1]); }
      for (let i = 0; i < 4; i++) P.rect(40 + i * 4, 88 - i * 2, 24 - i * 8, 2, 0xc8bca8);
      for (let i = 0; i < 5; i++) P.rect(Math.floor(r() * TILE), 70 + Math.floor(r() * 16), 6, 1, 0xfff8ec);
    } else {
      for (const x of [16, 78, 134]) { P.rect(x, 76, 10, 16, 0x4a3a40); P.rect(x + 2, 72, 6, 4, 0x4a3a40); P.rect(x, 76, 2, 16, 0x5e4a52); P.px(x + 5, 82, GLOD[1]); }
      for (let i = 0; i < 8; i++) P.px(Math.floor(r() * TILE), 70 + Math.floor(r() * 20), GLOD[i % 2]);
    }
  }, false);
}
function groundLayer(reg) {
  const Ld = LAND[reg], GH = SH - 92;
  return A.spr(`bgnd:${reg}`, 64, GH, (P) => {
    const r = ARK.rng(reg * 13 + 1);
    P.rect(0, 0, 64, GH, Ld.ground[0]); P.rect(0, 0, 64, 2, Ld.ground[1]);
    P.rect(0, 12, 64, 62, Ld.path[0]); P.rect(0, 12, 64, 1, Ld.path[1]);
    P.dither(0, 74, 64, 4, Ld.path[0], Ld.ground[1], 0.5); P.rect(0, 78, 64, GH - 78, Ld.ground[1]);
    for (let i = 0; i < 28; i++) P.px(Math.floor(r() * 64), 14 + Math.floor(r() * 58), Ld.path[1 + (i % 2)]);
    for (let i = 0; i < 4; i++) { const x = Math.floor(r() * 60), y = 18 + Math.floor(r() * 50); P.rect(x, y, 3, 2, Ld.path[2]); P.px(x, y, Ld.path[1]); }
    for (let i = 0; i < 10; i++) P.rect(Math.floor(r() * 62), 3 + Math.floor(r() * 7), 2, 1, Ld.ground[1]);
  }, false);
}
function clouds(reg) {
  return A.spr(`bmoln:${reg}`, 200, 50, (P) => {
    const col = reg === 3 ? [0x8a6a7a, 0x7a5a6c] : reg === 1 ? [0xe4ece8, 0xcad8d4] : [0xfff8ec, 0xe4eef2];
    for (const [x, y, w] of [[14, 14, 26], [92, 26, 34], [160, 10, 20]]) { P.ellips(x + w / 2, y, w / 2, 5, col[1]); P.ellips(x + w / 2 - 3, y - 2, w / 3, 4, col[0]); P.rect(x, y + 3, w, 2, col[1]); }
  }, false);
}
// Målade bakgrunder: Ängsmarken (angsmark.js), Dystermyren (myr.js), Vrakkusten (kust.js), Sotödemarken (sot.js), Himlaruinerna (ruiner.js)
const MALAD = [drawMeadow, drawMarsh, drawCoast, drawWaste, drawRuins];
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function drawLand(c, x0, y0, w, reg, h = SH) {
  if (MALAD[reg]) return MALAD[reg](c, x0, y0, w, h, SC.gy, G.t);
  const oy = SC.gy - 92;   // de andra områdena: den gamla bilden, med marken där fältet börjar
  rect(c, x0, y0, w, Math.max(0, oy) + 2, hex(LAND[reg].sky[0])); rect(c, x0, y0 + oy + SH - 2, w, h - oy - SH + 2, hex(LAND[reg].ground[1]));
  y0 += oy;
  c.drawImage(sky(reg), 0, 0, 32, SH, x0, y0, w, SH);
  const lay = (im, y, drift = 0) => { const off = ((Math.floor(drift) % im.width) + im.width) % im.width; for (let x = -off; x < w; x += im.width) c.drawImage(im, Math.round(x0 + x), y0 + y); };
  lay(clouds(reg), 2, G.t * 3); lay(farLayer(reg), 0, 20); lay(midLayer(reg), 0, 40); lay(groundLayer(reg), 92);
}

// ======================================================================= LÄGET PÅ SKÄRMEN
// Scenen fyller hela höjden: SC.h = scenens höjd, SC.gy = där marken börjar. Fötterna står på ett djup t i marken
// (0 = längst bak, 1 = längst fram), så att den extra höjden på stora telefoner blir mark och inte tom himmel.
const SC = { h: SH, gy: 74 };
const H_FEET = [[0.62, 0.30], [0.80, 0.52], [0.68, 0.94], [0.90, 0.88]];
const M_FEET = [[0.38, 0.28], [0.16, 0.04], [0.16, 0.80], [0.42, 1.0]];   // 8 bildpunkter in från kanten (rapporten u106)
const BOSS_FEET = [[0.27, 0.55], [0.14, 1.0], [0.44, 0.96]];
// en stor boss står så långt bak som huvudet och livet får plats, och följet ställs framför (rapporten a109)
const bossT = (type) => Math.max(0.12, Math.min(0.55, (monSize(type).h + 10 - SC.gy - 16) / (SC.h - 10 - SC.gy - 16)));
const depthY = (t) => Math.round(SC.gy + 16 + t * (SC.h - 10 - SC.gy - 16));
function feet(B, u, w) {
  if (u.side === 'h') { const [fx, t] = H_FEET[u.slot] || H_FEET[0]; return [Math.round(fx * w), depthY(t)]; }
  const boss = B.units.some((x) => x.side === 'm' && x.boss);
  const [fx, t] = (boss ? BOSS_FEET : M_FEET)[u.slot] || M_FEET[0];
  return [Math.max(Math.round(fx * w), Math.round(monSize(u.type).w / 2) + 3), depthY(u.boss ? bossT(u.type) : t)];   // ingen klipps av vid vänsterkanten
}
// mitten på figuren (för effekter och siffror)
function centre(B, u, w) {
  const [fx, fy] = feet(B, u, w);
  if (u.side === 'h') return [fx, fy - 20];
  const s = monSize(u.type), fly = MON[u.type] && monFly(u.type) ? 12 : 0;
  return [fx, fy - s.h / 2 - fly];
}
const monFly = (type) => ['bee', 'wisp', 'bogwraith', 'gull', 'imp', 'drake', 'ray', 'griffin', 'sprite'].includes(type);

// ======================================================================= UPPSPELNINGEN
// V2 = det som syns: visad hp, KO som redan visats, effekter, siffror, vem som rör sig.
// Varje figur har ox/oy (förflyttning från sin plats), hop/lift (höjd över marken), pose, run (springer), flip,
// tw (pågående förflyttning) och bv (buffarna som syns just nu – motorns u.b ligger före uppspelningen).
let VIS = null;
const newVu = (u, o = {}) => ({ hp: u.hp, mp: u.mp, ko: u.ko, a: 1, pose: 0, hurt: 0, appear: 0, ox: 0, oy: 0, hop: 0, lift: 0, bv: { ...(u.b || {}) }, ...o });
function vis(B) {
  if (!VIS || VIS.B !== B) {
    VIS = { B, u: {}, fx: [], nums: [], q: [], t: 0, busy: 0, stop: 0, mode: 'cmd', pick: null, skillOpen: false, auto: !!S.seen.autoOn, banner: null, end: 0, wait: 0.6, msg: '', old: null };
    for (const u of B.units) VIS.u[u.id] = newVu(u);
    // remsan längst ner i panelen: guidens förklaring (m102) och tipset om Auto i första långa uppdraget (m105).
    // Den får sin plats från början, så att scenen inte hoppar när texten kommer.
    VIS.tipAuto = !B.tut && !B.over && !S.seen.autoTip && !VIS.auto && B.waves.length > 3;
    if (VIS.tipAuto) { S.seen.autoTip = 1; persist(); }
    VIS.strip = B.tut || VIS.tipAuto;
    VIS.banner = { s: B.waves.length > 1 ? waveTxt(B) : L(['Battle!', 'Strid!']), t: 0 };
    // striden var redan slut när appen stängdes eller sidan laddades om (Carl 18 dec: «inget händer»):
    // visa segern/förlusten och knappen Fortsätt direkt i stället för en tom skärm utan kommandon
    if (B.over) {
      VIS.banner = null; VIS.end = B.over === 'fled' ? 'flee' : B.over; VIS.endT = 2;
      if (B.over === 'fled') for (const u of B.units) if (u.side === 'h' && !u.ko) VIS.u[u.id].hide = true;   // de har redan sprungit
      const bu = B.over === 'win' && B.units.find((u) => u.side === 'm' && u.boss);
      if (bu) VIS.chest = chestAt(feet(B, bu, V.cw), V.cw);
    }
  }
  // en ny våg syns inte förrän bannern har kommit (händelsen 'wave' nedan låter den gå in)
  for (const u of B.units) if (!VIS.u[u.id]) VIS.u[u.id] = newVu(u, { ko: false, a: 0, appear: u.side === 'm' ? 0 : 1, wait: u.side === 'm', bv: {} });
  return VIS;
}
// siffror och etiketter över figurerna: ligger det redan en nära (Sköld på tre hjältar samtidigt) hamnar den nya en rad
// högre och lite senare, i stället för ovanpå (rapporten a2)
function addNum(Vs, n) {
  const near = Vs.nums.filter((m) => m.t < 0.25 && Math.abs(m.x - n.x) < 34 && Math.abs((m.y0 ?? m.y) - n.y) < 10).length;
  n.y0 = n.y; n.y -= near * 10; n.t -= near * 0.08;
  Vs.nums.push(n);
}
const PI = Math.PI, cl01 = (v) => Math.max(0, Math.min(1, v));
const FALL = 0.075;
const ENTRE = 1.5, DROP = 0.3;   // bossens entré: hela numret och själva fallet, i sekunder   // en bildruta i hjältens fall
const POST = new Set(['tick', 'unbuff', 'skip', 'wave', 'win', 'lose', 'flee']);   // det som händer efter själva handlingen
const WTON = { sword: 'steel', cutlass: 'steel', greatsword: 'ice', axe: 'steel', hammer: 'fire', staff: 'heal', wand: 'heal', coral: 'water', orb: 'fire', star: 'gold' };
const STARS = ['#ffffff', '#fff8a0', '#f0c8ff', '#a874d0', '#52307c', '#2a1848'], SHADE = ['#f4e8ff', '#d0b0f8', '#9a6cd8', '#6040a8', '#3a2470', '#1e1238'], MAGMA = ['#fff8d0', '#ffd870', '#ff9838', '#e0502c', '#6c2c20', '#2a1614'];
// en handlings händelser blir en tidslinje
// snap = enheterna före handlingen: när sista fienden i en våg dör byter motorn ut B.units (spawn)
// innan händelserna spelas upp, så de döda fienderna måste slås upp här och inte i B.units.
function playEvents(B, evs, w, snap = B.units) {
  const Vs = vis(B);
  const SM = new Map(snap.map((u) => [u.id, u])), PB = { units: snap };
  const U = (id) => SM.get(id) || unit(B, id);
  const C = (tg) => centre(SM.has(tg.id) ? PB : B, tg, w);
  const F = (tg) => feet(SM.has(tg.id) ? PB : B, tg, w);
  // fienderna från vågen som just tog slut ritas tills de har fallit
  const gone = snap.filter((u) => u.side === 'm' && !B.units.includes(u) && !Vs.u[u.id]?.ko);
  if (gone.length) Vs.old = { B: PB, list: gone };
  const at = (dt, fn) => Vs.q.push({ t: Vs.t + dt, fn });
  const FX = (dl, o) => Vs.fx.push({ ...o, t: -dl });
  const mv = (vu, dl, d, x, y, o = {}) => at(dl, () => { vu.tw = { x0: vu.ox, y0: vu.oy, l0: vu.lift || 0, x1: x, y1: y, l1: o.lift ?? (vu.lift || 0), t: 0, d, hop: o.hop || 0, e: o.e ?? 1 }; });
  const ps = (vu, dl, p, o = {}) => at(dl, () => { vu.pose = p; vu.run = !!o.run; vu.flip = !!o.flip; vu.lt = 0; });
  const T = new Map();   // när varje händelse landar (sätts av koreografin)
  const mhalf = (m) => monSize(m.type).w / 2;
  let t = 0, actor = null, end = 0, plan = null, post = false;

  // ---------- var saker sitter ----------
  const tip = (u) => { const [x, y] = F(u), g = u.cls === 'guardian', armed = !!ITEM[u.gear?.w]; return g ? [x + 9, y - (armed ? 43 : 29)] : [x - (armed ? 10 : 8), y - (armed ? 41 : 27)]; };
  const mouth = (m) => { const [cx, cy] = C(m), s = monSize(m.type); return [cx + Math.round(s.w * 0.3), cy - Math.round(s.h * 0.1)]; };

  // ---------- hjälten springer fram och svingar vapnet (ett slag per träff, eller ett brett hugg mot alla) ----------
  const swing = (vu, ts, sx, sy, look, wide, i, ton) => {
    ps(vu, ts, 12); ps(vu, ts + 0.05, 13);
    at(ts, () => play('arrow', 0.25, 1.3 + (i % 3) * 0.15));
    if (!look) { FX(ts + 0.02, { k: 'punch', x: sx - 14, y: sy - 19, d: 0.14, ton: 'steel' }); return; }
    const big = look === 'greatsword' || look === 'hammer' || look === 'axe', a = [-PI / 2 + 0.8, -PI - 0.8];
    FX(ts, { k: 'arc', x: sx - 5, y: sy - 21, r: wide ? 33 : big ? 27 : 23, a0: a[i % 2], a1: a[1 - (i % 2)], th: wide ? 9 : big ? 8 : 6, sy: wide ? 0.72 : 1, ton: ton || WTON[look] || 'steel', d: 0.24 });
  };
  const melee = (hits, wide) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), tgs = [...new Set(hits.map((h) => h.u))].map(U), look = ITEM[actor.gear?.w]?.look, RUN = 0.26;
    let sx, sy;
    if (wide) { sx = Math.max(...tgs.map((m) => F(m)[0] + mhalf(m))) + 14; sy = Math.round(tgs.reduce((a, m) => a + F(m)[1], 0) / tgs.length) + 1; }
    else { const f = F(tgs[0]); sx = f[0] + mhalf(tgs[0]) + 12; sy = f[1] + 1; }
    sx = Math.round(Math.min(sx, ax - 4));
    ps(vu, 0, 9, { run: true }); mv(vu, 0, RUN, sx - ax, sy - ay); FX(0, { k: 'dust', x: ax + 5, y: ay, ton: 'dust', d: 0.3 });
    ps(vu, RUN, 11);
    const n = wide ? 1 : hits.length; let ts = RUN + 0.12;
    for (let i = 0; i < n; i++) {
      swing(vu, ts, sx, sy, look, wide, i);
      if (wide) hits.forEach((h, j) => T.set(h, ts + 0.05 + j * 0.03)); else T.set(hits[i], ts + 0.05);
      if (i < n - 1) ps(vu, ts + 0.15, 11);
      ts += 0.25;
    }
    const back = ts - 0.25 + 0.05 + 0.2;
    ps(vu, back, 9, { run: true, flip: true }); mv(vu, back, 0.24, 0, 0); ps(vu, back + 0.24, 0);
    plan = { stop: 0.055, hitFx: (e, tg, cx, cy) => [{ k: 'hit', x: cx + 3, y: cy, ton: 'gold', big: e.crit || e.weak, seed: e.n, d: 0.36 }] };
    return back + 0.27;
  };
  // ---------- bågen: stå kvar, spänn, släpp – pilen (eller harpunen) syns flyga ----------
  const shot = (hits, wide) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), harp = ITEM[actor.gear?.w]?.look === 'harpoon', ox = ax - 13, oy = ay - 20;
    ps(vu, 0, 3); FX(0.06, { k: 'charge', x: ox - 5, y: oy, ton: 'gold', d: 0.22, r: 9, n: 5, g: 1 });
    let last = 0.3;
    hits.forEach((h, i) => {
      const tg = U(h.u), [cx, cy] = C(tg), rel = wide ? 0.3 + i * 0.05 : 0.3 + i * 0.24, fl = wide ? 0.26 : 0.13;
      if (!wide && i > 0) ps(vu, rel - 0.13, 3);
      if (!wide || i === 0) { ps(vu, rel, 14); at(rel, () => play('arrow', 0.5, 1 + i * 0.1)); }
      FX(rel, { k: 'arrow', x: ox, y: oy, x1: cx + 4, y1: cy, d: fl, harp, arc: wide ? 30 : 0 });
      T.set(h, rel + fl); last = Math.max(last, rel + fl);
    });
    ps(vu, last + 0.16, 0);
    plan = { stop: 0.04, hitFx: (e, tg, cx, cy) => [{ k: 'hit', x: cx + 2, y: cy, ton: 'gold', big: e.crit || e.weak, seed: e.n, d: 0.36 }] };
    return last + 0.26;
  };
  // ---------- elementens effekt på ett mål: returnerar när den landar ----------
  const elem = (el, from, tg, ts, h, i) => {
    const [cx, cy] = C(tg), fy = F(tg)[1]; let land = ts + 0.2;
    if (el === 'ice') { land = ts + 0.26; FX(ts, { k: 'iceform', x: cx, y: cy, ton: 'ice', d: 0.26 }); FX(land, { k: 'iceshatter', x: cx, y: cy, ton: 'ice', d: 0.5 }); }
    else if (el === 'bolt') { land = ts + 0.06; FX(ts + 0.04, { k: 'bolt', x: cx, y: cy, ton: 'bolt', d: 0.36, seed: i * 7 + 1 }); at(ts + 0.04, () => { Vs.flash = Math.max(Vs.flash || 0, 0.1); }); }
    else if (el === 'holy') { land = ts + 0.14; FX(ts, { k: 'pillar', x: cx, y: fy + 2, ton: 'holy', d: 0.6 }); FX(land, { k: 'hit', x: cx, y: cy, ton: 'holy', big: 1, d: 0.36 }); }
    else { const ton = el === 'fire' ? 'fire' : 'dark'; FX(ts, { k: 'ball', x: from[0], y: from[1], x1: cx, y1: cy, d: 0.2, ton, arc: 8, r: el ? 4 : 3 }); FX(land, { k: 'explode', x: cx, y: cy, ton, d: el ? 0.55 : 0.4 }); }
    T.set(h, land);
    return land;
  };
  // ---------- hjälten trollar: cirkel under fötterna, kraften samlas i vapnet, sedan elementet på varje mål ----------
  const casting = (vu, ton, CAST, r) => {
    const [ax, ay] = F(actor), [tx, ty] = tip(actor);
    ps(vu, 0, 4); FX(0, { k: 'circle', x: ax, y: ay + 1, ton, d: CAST + 0.3, under: 1, r }); FX(0.04, { k: 'charge', x: tx, y: ty, ton, d: CAST - 0.04 }); FX(CAST, { k: 'castflash', x: tx, y: ty, ton, d: 0.16 });
    at(0.05, () => play('zap', 0.4, 1.2));
    return [tx, ty];
  };
  const spell = (el, hits) => {
    const vu = Vs.u[actor.id], CAST = 0.45, from = casting(vu, el || 'dark', CAST);
    let last = CAST;
    hits.forEach((h, i) => { last = Math.max(last, elem(el, from, U(h.u), CAST + i * 0.09, h, i)); });
    ps(vu, CAST, 3); ps(vu, CAST + 0.3, 0);
    plan = { quiet: true, snd: 'zap' };
    return last + 0.32;
  };
  // ---------- de nya klasserna och skälmens kastknivar (Carl 18 dec) ----------
  const pre = (rest) => { const r = []; for (const x of rest) { if (POST.has(x.e)) break; r.push(x); } return r; };
  const stdHit = (ton, stop = 0.04) => ({ stop, hitFx: (e, tg, cx, cy) => [{ k: 'hit', x: cx + 2, y: cy, ton, big: e.crit || e.weak, seed: e.n, d: 0.36 }] });
  const kit = () => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), who = actor;
    // alkemisten: flaskan lyfts, kastas i en båge och handen är tom tills nästa står redo
    const lob = (ts, p, ton, o = {}) => { ps(vu, ts, 4); ps(vu, ts + 0.16, 12); ps(vu, ts + 0.2, 14); at(ts + 0.2, () => play('arrow', 0.4, 0.8)); const fl = o.fl || 0.34; FX(ts + 0.2, { k: 'flask', x: ax - 8, y: ay - 36, x1: p[0], y1: p[1], d: fl, arc: o.arc || 30, ton, big: o.big }); return ts + 0.2 + fl; };
    // harpuneraren: tar sats, kastar, och halar hem harpunen i linan
    const hurl = (ts, p, o = {}) => { const wd = o.wind ?? 0.16, rel = ts + wd + 0.02, fl = o.fl || 0.13; ps(vu, ts, 11); ps(vu, ts + wd, 12); ps(vu, ts + wd + 0.04, 14); at(rel, () => play('arrow', 0.55, 0.8)); FX(rel, { k: 'arrow', x: o.x ?? ax - 14, y: o.y ?? ay - 26, x1: p[0] + 4, y1: p[1], d: fl, harp: true }); return rel + fl; };
    const recall = (ts, p) => { FX(ts, { k: 'arrow', x: ax - 14, y: ay - 26, x1: p[0] + 4, y1: p[1], d: 0.12, harp: true, back: 1 }); ps(vu, ts + 0.13, 0); return ts + 0.15; };
    // armborstskytten: bulten går rakt, armborstet rycker bakåt
    const fire = (ts, tx, ty, o = {}) => { const fl = o.fl || 0.09; ps(vu, ts - 0.03, 3); ps(vu, ts, 14); at(ts, () => play('arrow', 0.55, 1.3 + (o.i || 0) * 0.08)); mv(vu, ts, 0.04, 2, 0); mv(vu, ts + 0.05, 0.05, 0, 0); FX(ts, { k: 'bult', x: ax - 16, y: ay - 21, x1: tx, y1: ty, d: fl, ton: o.ton || 'steel' }); FX(ts, { k: 'castflash', x: ax - 17, y: ay - 21, ton: 'gold', d: 0.1 }); return ts + fl; };
    // skuggdansaren: försvinner i en rökpuff och står på den nya platsen (bakom = fiendens vänstra sida)
    const blink = (ts, qx, qy, o = {}) => {
      const gone = o.gone ?? 0.1;
      at(ts, () => { Vs.fx.push({ k: 'smokepuff', x: ax + (vu.ox || 0), y: ay + (vu.oy || 0) - 16, ton: 'shade', t: 0, d: 0.4, r: 9 }); vu.tw = null; vu.hide = true; play('arrow', 0.4, 1.6); });
      at(ts + gone, () => { vu.hide = false; vu.tw = null; vu.ox = qx - ax; vu.oy = qy - ay; vu.pose = o.pose ?? 11; vu.run = false; vu.flip = !!o.flip; vu.lt = 0; Vs.fx.push({ k: 'smokepuff', x: qx, y: qy - 16, ton: 'shade', t: 0, d: 0.32, r: 7 }); });
      return ts + gone;
    };
    const spot = (tg, fr) => { const f = F(tg); return fr ? [Math.round(Math.min(f[0] + mhalf(tg) + 10, w - 10)), f[1] + 1] : [Math.round(Math.max(10, f[0] - mhalf(tg) - 9)), f[1] + 1]; };
    const stab = (ts, tg, h, o = {}) => {
      const [qx, qy] = spot(tg, o.front), [cx, cy] = C(tg), fl = !o.front, wait = o.wait ?? 0.1, a = blink(ts, qx, qy, { flip: fl, pose: 11, gone: o.gone }), tl = a + wait + 0.06;
      ps(vu, a + wait, 12, { flip: fl }); ps(vu, a + wait + 0.05, 13, { flip: fl });
      FX(tl - 0.03, { k: 'xslash', x: cx, y: cy, T: SHADE, d: 0.3, flip: fl, len: o.len || 20 }); FX(tl + 0.04, { k: 'ghost', u: who, pose: 13, flip: fl, x: qx, y: qy, col: SHADE[2], d: o.stay || 0.3 });
      if (h) T.set(h, tl);
      return tl;
    };
    const home = (ts) => { blink(ts, ax, ay, { pose: 0, flip: false }); return ts + 0.3; };
    return { vu, ax, ay, lob, hurl, recall, fire, blink, spot, stab, home };
  };
  const klass = (e, rest, hits) => {
    if (e.k !== 'attack' && e.k !== 'skill') return null;
    const cls = actor.cls, id = e.k === 'attack' ? 'attack' : e.id, K = kit(), { vu, ax, ay } = K, h0 = hits[0], tg0 = h0 && U(h0.u), need = () => !h0;
    if ((cls === 'mage' || cls === 'cleric' || cls === 'bard') && id === 'attack') {   // stavklasserna står kvar och skjuter en kula i klassens färg (rapporten a101)
      if (need()) return 0.3;
      const ton = cls === 'mage' ? 'fire' : cls === 'cleric' ? 'holy' : 'water', [tx, ty] = tip(actor), [cx, cy] = C(tg0), CH = 0.24, FL = 0.17;
      ps(vu, 0, 4); FX(0.02, { k: 'charge', x: tx, y: ty, ton, d: CH - 0.02, r: 10, n: 6, g: 2 }); at(0.02, () => play('zap', 0.3, cls === 'bard' ? 1.8 : 1.5));
      ps(vu, CH, 3); FX(CH, { k: 'castflash', x: tx, y: ty, ton, d: 0.14 });
      FX(CH, cls === 'bard' ? { k: 'tone', x: tx - 2, y: ty, x1: cx + 4, y1: cy, d: FL, ton } : { k: 'ball', x: tx - 2, y: ty, x1: cx + 4, y1: cy, d: FL, ton, arc: 5, r: 3 });
      T.set(h0, CH + FL); ps(vu, CH + FL + 0.2, 0);
      plan = { stop: 0.04, snd: 'zap', hitFx: (ev, tg, x, y) => [{ k: 'hit', x: x + 2, y, ton, big: ev.crit || ev.weak, seed: ev.n, d: 0.36 }, ...(cls === 'bard' ? [{ k: 'ringwave', x: x + 2, y, ton, d: 0.3, r: 16 }] : [])] };
      return CH + FL + 0.32;
    }
    if (cls === 'guardian' && id === 'wall') {   // sköldmuren: skölden i marken, och en sköld reser sig framför var och en (rapporten a103)
      const bs = pre(rest).filter((x) => x.e === 'buff');
      ps(vu, 0, 7); mv(vu, 0, 0.1, -5, 0, { e: 2 }); at(0.1, () => { play('equip', 0.6, 0.8); Vs.shake = Math.max(Vs.shake || 0, 0.1); });
      FX(0.1, { k: 'shock', x: ax - 12, y: ay + 1, ton: 'steel', d: 0.4, r: 34 });
      bs.forEach((x, i) => { const f = F(U(x.u)), ts = 0.2 + i * 0.1; x.quiet = true; FX(ts, { k: 'shieldwall', x: f[0] - 17, y: f[1] + 1, ton: 'steel', d: 0.85 }); at(ts + 0.08, () => play('equip', 0.4, 1.1 + i * 0.12)); T.set(x, ts + 0.1); });
      mv(vu, 0.75, 0.15, 0, 0); ps(vu, 0.85, 0);
      return 0.2 + bs.length * 0.1 + 0.75;
    }
    if (cls === 'ranger' && id === 'mark') {   // jägarmärket: en signalpil, och en röd måltavla som sitter kvar över fienden (rapporten a103)
      const x0 = pre(rest).find((x) => x.e === 'buff' || x.e === 'miss'), tg = x0 && U(x0.u); if (!tg) return 0.3;
      const [cx, cy] = C(tg), ox = ax - 13, oy = ay - 20, miss = x0.e === 'miss', land = 0.43;
      ps(vu, 0, 3); FX(0.06, { k: 'charge', x: ox - 5, y: oy, ton: 'blood', d: 0.22, r: 9, n: 5, g: 1 });
      ps(vu, 0.3, 14); at(0.3, () => play('arrow', 0.5, 1.3)); FX(0.3, { k: 'arrow', x: ox, y: oy, x1: cx + 4, y1: cy, d: 0.13 });
      FX(land, { k: 'target', x: cx, y: cy, ton: 'blood', d: miss ? 0.45 : 0.8, miss }); at(land, () => play(miss ? 'arrow' : 'equip', 0.5, miss ? 0.6 : 1.5));
      if (!miss) { x0.quiet = true; at(land + 0.3, () => { const m = Vs.u[x0.u]; if (m) m.mark = true; }); }
      T.set(x0, land + 0.3); ps(vu, land + 0.2, 0);
      return land + 0.75;
    }
    if (cls === 'guardian' && id === 'bash') {   // sköldslaget: rusar fram med skölden före, knuffen kastar fienden bakåt och stjärnorna snurrar (rapporten a102)
      if (need()) return 0.3; const f0 = F(tg0), [cx, cy] = C(tg0), mvu = Vs.u[h0.u], sx = Math.round(Math.min(f0[0] + mhalf(tg0) + 17, ax - 4)), sy = f0[1] + 1, RUN = 0.2;
      const stun = pre(rest).some((x) => x.e === 'buff' && x.b === 'stun');
      ps(vu, 0, 7); mv(vu, 0.08, RUN, sx - ax, sy - ay, { e: 2 }); FX(0.08, { k: 'dust', x: ax + 5, y: ay, ton: 'dust', d: 0.3 }); at(0.08, () => { vu.ghost = true; play('arrow', 0.3, 0.8); });
      const S1 = 0.08 + RUN; at(S1 + 0.04, () => { vu.ghost = false; });
      mv(vu, S1, 0.05, sx - ax - 8, sy - ay); FX(S1, { k: 'guardup', x: sx - 21, y: sy - 20, ton: 'gold', d: 0.4 });
      mv(mvu, S1 + 0.03, 0.1, tg0.boss ? -4 : -11, 0); mv(mvu, S1 + 0.34, 0.25, 0, 0, { hop: 3 });
      FX(S1 + 0.06, { k: 'stars', x: cx - (tg0.boss ? 4 : 11), y: cy - Math.round(monSize(tg0.type).h / 2) - 2, ton: 'bolt', d: stun ? 1.0 : 0.5, n: stun ? 5 : 3 });
      T.set(h0, S1 + 0.03); pre(rest).forEach((x) => { if (x.e === 'buff') T.set(x, S1 + 0.3); });
      ps(vu, S1 + 0.32, 9, { run: true, flip: true }); mv(vu, S1 + 0.32, 0.24, 0, 0); ps(vu, S1 + 0.56, 0);
      plan = { stop: 0.09, shake: 0.25, hitFx: () => [{ k: 'bigimpact', x: cx + 4, y: cy, ton: 'steel', d: 0.45 }] };
      return S1 + 0.62;
    }
    if (cls === 'berserker' && id === 'reckless') {   // vilt slag: två tunga svingar med rött ljusspår (rapporten a102)
      if (need()) return 0.3; const f0 = F(tg0), sx = Math.round(Math.min(f0[0] + mhalf(tg0) + 12, ax - 4)), sy = f0[1] + 1, RUN = 0.2;
      ps(vu, 0, 8); FX(0, { k: 'shout', x: ax - 4, y: ay - 26, ton: 'blood', d: 0.3, r: 16 }); at(0, () => play('hit', 0.3, 0.6));
      ps(vu, 0.14, 9, { run: true }); mv(vu, 0.14, RUN, sx - ax, sy - ay, { e: 2 }); FX(0.14, { k: 'dust', x: ax + 5, y: ay, ton: 'dust', d: 0.3 }); at(0.14, () => { vu.ghost = true; });
      const A1 = 0.14 + RUN + 0.05, A2 = A1 + 0.26;
      ps(vu, 0.14 + RUN, 11);
      ps(vu, A1, 12); ps(vu, A1 + 0.05, 13); at(A1, () => play('arrow', 0.4, 0.9)); FX(A1, { k: 'arc', x: sx - 5, y: sy - 21, r: 29, a0: -PI / 2 + 0.8, a1: -PI - 0.8, th: 9, ton: 'blood', d: 0.26 });
      ps(vu, A2 - 0.08, 12); ps(vu, A2 - 0.02, 11); at(A2 - 0.05, () => play('arrow', 0.5, 0.7)); FX(A2 - 0.06, { k: 'arc', x: sx - 5, y: sy - 21, r: 34, a0: -PI - 0.8, a1: -PI / 2 + 0.9, th: 10, ton: 'blood', d: 0.28 });
      at(A2 + 0.1, () => { vu.ghost = false; });
      T.set(h0, A2);
      const back = A2 + 0.3; ps(vu, back, 9, { run: true, flip: true }); mv(vu, back, 0.24, 0, 0); ps(vu, back + 0.24, 0);
      plan = { stop: 0.09, shake: 0.3, split: [[-0.24, 0.4], [0, 0.6]], hitFx: (ev, tg, x, y, last) => [{ k: last ? 'bigimpact' : 'hit', x: x + 3, y, ton: 'blood', big: 1, seed: ev.n, d: 0.4 }] };
      return back + 0.27;
    }
    if (cls === 'ranger' && id === 'aim') {   // siktat skott: spänner bågen, siktet sluter sig om målet, pilen går med ett ljusspår (rapporten a102)
      if (need()) return 0.3; const [cx, cy] = C(tg0), ox = ax - 13, oy = ay - 20, AIM = 0.58, FL = 0.07;
      ps(vu, 0, 3); FX(0.04, { k: 'sight', x: cx, y: cy, ton: 'gold', d: AIM + 0.12, lock: AIM - 0.14 }); FX(0.1, { k: 'charge', x: ox - 5, y: oy, ton: 'gold', d: AIM - 0.1, r: 11, n: 7, g: 2 }); at(0.05, () => play('equip', 0.3, 1.6)); at(AIM - 0.14, () => play('equip', 0.4, 2));
      ps(vu, AIM, 14); at(AIM, () => play('arrow', 0.7, 1.4)); mv(vu, AIM, 0.04, 3, 0); mv(vu, AIM + 0.05, 0.08, 0, 0);
      FX(AIM, { k: 'arrow', x: ox, y: oy, x1: cx + 4, y1: cy, d: FL }); FX(AIM, { k: 'trail', x: ox, y: oy, x1: cx + 4, y1: cy, d: 0.3, ton: 'gold' }); FX(AIM, { k: 'castflash', x: ox - 4, y: oy, ton: 'gold', d: 0.12 });
      T.set(h0, AIM + FL); ps(vu, AIM + FL + 0.25, 0);
      plan = { stop: 0.08, shake: 0.15, hitFx: (ev, tg, x, y) => [{ k: 'hit', x: x + 2, y, ton: 'gold', big: 1, seed: ev.n, d: 0.4 }] };
      return AIM + FL + 0.4;
    }
    if (cls === 'ranger' && id === 'volley') {   // pilskuren: minst fem pilar i en hög båge över fienderna (rapporten a102)
      if (need()) return 0.3; const ox = ax - 13, oy = ay - 24, tgs = hits.map((h) => U(h.u)), N = Math.max(5, hits.length), FL = 0.36;
      ps(vu, 0, 3); FX(0.04, { k: 'charge', x: ox - 5, y: oy, ton: 'gold', d: 0.22, r: 10, n: 6, g: 1 });
      for (let i = 0; i < N; i++) {
        const own = i < hits.length, m = tgs[i % tgs.length], [cx, cy] = C(m), f = F(m), rel = 0.28 + i * 0.06;
        ps(vu, rel - 0.03, 3); ps(vu, rel, 14); at(rel, () => play('arrow', 0.4, 1 + i * 0.1));
        const px = own ? cx + 4 : f[0] + ((i * 37) % 34) - 17, py = own ? cy : f[1] + ((i * 13) % 7) - 2;
        FX(rel, { k: 'arrow', x: ox, y: oy, x1: px, y1: py, d: FL, arc: 36 + (i % 3) * 10 });
        if (own) T.set(hits[i], rel + FL); else FX(rel + FL, { k: 'stuck', x: px, y: py, d: 0.7 });
      }
      const last = 0.28 + (N - 1) * 0.06 + FL; ps(vu, 0.28 + N * 0.06 + 0.1, 0);
      plan = { stop: 0.03, hitFx: (ev, t2, x, y) => [{ k: 'hit', x: x + 2, y, ton: 'gold', big: ev.crit || ev.weak, seed: ev.n, d: 0.36 }] };
      return last + 0.3;
    }
    if (cls === 'rogue' && (id === 'twin' || id === 'venom' || (id === 'attack' && ITEM[actor.gear?.w]?.f !== 'bow'))) {   // kastknivar som snurrar
      if (need()) return 0.3; const ven = id === 'venom'; let last = 0;
      ps(vu, 0, 11);
      hits.forEach((h, i) => {
        const [cx, cy] = C(U(h.u)), rel = 0.2 + i * 0.22; if (i) ps(vu, rel - 0.1, 11); ps(vu, rel, 16); at(rel, () => play('arrow', 0.45, 1.5 + i * 0.2));
        FX(rel, { k: 'knife', x: ax - 10, y: ay - 22, x1: cx + 3, y1: cy - 2 + i * 4, d: 0.17, arc: 5, ton: ven ? 'venom' : null, dir: i % 2 ? -1 : 1 }); T.set(h, rel + 0.17); last = rel + 0.17;
        if (ven) FX(rel + 0.17, { k: 'splat', x: cx, y: cy, ton: 'venom', d: 0.5 });
      });
      ps(vu, last + 0.18, 0); plan = stdHit(ven ? 'venom' : 'steel'); return last + 0.32;
    }
    if (cls === 'alchemist') {
      if (id === 'tonic') {
        const hv = pre(rest).find((x) => x.e === 'heal'), tg = hv ? U(hv.u) : actor, self = tg.id === actor.id, [cx, cy] = C(tg);
        const land = K.lob(0, [cx, cy - (self ? 26 : 8)], 'heal', { arc: self ? 10 : 24, fl: 0.3 });
        FX(land, { k: 'healglow', x: cx, y: cy, ton: 'heal', d: 0.8 }); FX(land, { k: 'smokepuff', x: cx, y: cy - 8, ton: 'heal', d: 0.5, r: 8 }); if (hv) T.set(hv, land + 0.1);
        ps(vu, land + 0.15, 0); return land + 0.6;
      }
      if (id === 'smoke') {
        const ls = pre(rest).filter((x) => x.e === 'buff' || x.e === 'miss'), cs = ls.map((x) => C(U(x.u))), n = cs.length || 1, gx = cs.reduce((a, p) => a + p[0], 0) / n || w * 0.3, gy = cs.reduce((a, p) => a + p[1], 0) / n || ay - 20;
        const land = K.lob(0, [gx, gy + 6], 'smoke', { arc: 36, big: 1 });
        FX(land, { k: 'smokepuff', x: gx, y: gy, ton: 'smoke', d: 1.2, r: 22, n: 10 }); at(land, () => play('hit', 0.5, 0.5));
        ls.forEach((x, i) => { FX(land + 0.08 + i * 0.05, { k: 'smokepuff', x: cs[i][0], y: cs[i][1], ton: 'smoke', d: 0.9, r: 11, seed: i }); T.set(x, land + 0.2 + i * 0.06); });
        ps(vu, land + 0.15, 0); return land + 0.95;
      }
      if (need()) return 0.3; const [cx, cy] = C(tg0);
      if (id === 'firebomb') {
        FX(0.04, { k: 'charge', x: ax - 8, y: ay - 38, ton: 'fire', d: 0.25, r: 10, n: 6, g: 1 });
        const land = K.lob(0.12, [cx, cy], 'fire', { arc: 38, big: 1 });
        FX(land, { k: 'explode', x: cx, y: cy, ton: 'fire', d: 0.6 }); FX(land, { k: 'shock', x: cx, y: F(tg0)[1] + 1, ton: 'fire', d: 0.45, r: 38 }); at(land, () => { Vs.shake = 0.22; });
        T.set(h0, land); hits.slice(1).forEach((h, i) => { const p = C(U(h.u)); FX(land + 0.06 + i * 0.04, { k: 'burn', x: p[0], y: p[1], ton: 'fire', d: 0.55 }); T.set(h, land + 0.1 + i * 0.04); });
        ps(vu, land + 0.15, 0); plan = { quiet: true, snd: 'hit' }; return land + 0.6;
      }
      if (id === 'acid') {
        const land = K.lob(0, [cx, cy], 'acid', { arc: 30 });
        FX(land, { k: 'splat', x: cx, y: cy, ton: 'acid', d: 0.75 }); FX(land + 0.05, { k: 'smokepuff', x: cx, y: cy - 2, ton: 'acid', d: 0.8, r: 9 }); FX(land + 0.1, { k: 'burn', x: cx, y: cy + 4, ton: 'acid', d: 0.6 });
        T.set(h0, land); ps(vu, land + 0.15, 0); plan = { quiet: true, snd: 'hit' }; return land + 0.6;
      }
      if (id === 'attack') {
        const land = K.lob(0, [cx, cy], 'water', { arc: 20, fl: 0.26 });
        FX(land, { k: 'splat', x: cx, y: cy, ton: 'water', d: 0.4 }); T.set(h0, land); ps(vu, land + 0.15, 0); plan = stdHit('water'); return land + 0.35;
      }
      return null;
    }
    if (cls === 'harpooner') {
      if (need()) return 0.3; const p0 = C(tg0), [cx, cy] = p0, f0 = F(tg0);
      if (id === 'attack') { const land = K.hurl(0, p0); T.set(h0, land); const e2 = K.recall(land + 0.2, p0); plan = stdHit('steel'); return e2 + 0.12; }
      if (id === 'javelin') {
        mv(vu, 0, 0.2, 7, 0); FX(0.02, { k: 'charge', x: ax - 6, y: ay - 34, ton: 'steel', d: 0.24, r: 10, n: 6, g: 1 });
        const land = K.hurl(0.06, p0, { wind: 0.24, fl: 0.08 }); mv(vu, 0.3, 0.07, -7, 0, { e: 2 }); mv(vu, 0.5, 0.2, 0, 0);
        FX(0.32, { k: 'streak', x: ax - 14, y: ay - 16, x1: cx, y1: cy, d: 0.2, ton: 'steel', len: 50 }); T.set(h0, land);
        const e2 = K.recall(land + 0.28, p0);
        plan = { stop: 0.08, shake: 0.22, hitFx: () => [{ k: 'bigimpact', x: cx + 2, y: cy, ton: 'steel', d: 0.5 }] }; return e2 + 0.12;
      }
      if (id === 'net') {
        ps(vu, 0, 11); ps(vu, 0.18, 12); ps(vu, 0.24, 14); at(0.2, () => play('arrow', 0.5, 0.6));
        FX(0.2, { k: 'net', x: ax - 12, y: ay - 30, x1: cx, y1: cy, arc: 26, fly: 0.32, d: 1.25, ton: 'dust', r: Math.max(12, mhalf(tg0) + 3) });
        T.set(h0, 0.52); ps(vu, 0.7, 0); plan = stdHit('dust', 0.03); return 1.05;
      }
      if (id === 'reel') {
        const mvu = Vs.u[h0.u], land = K.hurl(0, p0), pull = Math.round(Math.max(0, ax - 30 - mhalf(tg0) - f0[0]) * (tg0.boss ? 0.3 : 0.75)), py = Math.round((ay - f0[1]) * (tg0.boss ? 0.3 : 0.75));
        FX(land, { k: 'hit', x: cx + 2, y: cy, ton: 'steel', d: 0.3 }); at(land, () => play('hit', 0.4, 1.3));
        FX(land, { k: 'rope', x: ax - 12, y: ay - 22, fn: () => [cx + (mvu.ox || 0) + 4, cy + (mvu.oy || 0)], d: 0.5, sag: 5 });
        ps(vu, land + 0.05, 7); mv(vu, land + 0.1, 0.2, 5, 0); mv(mvu, land + 0.12, 0.24, pull, py, { e: 2 }); FX(land + 0.14, { k: 'dust', x: f0[0] + 6, y: f0[1], ton: 'dust', d: 0.3 });
        const S = land + 0.4; mv(vu, S - 0.04, 0.06, -4, 0); ps(vu, S - 0.04, 12); ps(vu, S + 0.02, 13); at(S, () => play('arrow', 0.3, 1.2));
        FX(S + 0.03, { k: 'bigimpact', x: cx + pull, y: cy + py, ton: 'gold', d: 0.45 }); T.set(h0, S + 0.04);
        mv(mvu, S + 0.06, 0.26, 0, 0, { hop: 10 }); mv(vu, S + 0.3, 0.15, 0, 0); ps(vu, S + 0.35, 0);
        plan = { stop: 0.08, shake: 0.25, hitFx: () => [] }; return S + 0.6;
      }
      if (id === 'tide') {
        const fs2 = hits.map((h) => F(U(h.u))), gy = Math.round(fs2.reduce((a, p) => a + p[1], 0) / fs2.length) + 2, xa = ax - 24, xb = -50, W0 = 0.4, WD = 0.75;
        ps(vu, 0, 8); FX(0, { k: 'circle', x: ax, y: ay + 1, ton: 'water', d: 0.9, under: 1 }); FX(0.05, { k: 'charge', x: ax - 6, y: ay - 44, ton: 'water', d: 0.3 }); at(0.05, () => play('zap', 0.4, 0.7));
        ps(vu, W0 - 0.05, 13); FX(W0, { k: 'wave', x: xa, y: gy, x1: xb, ton: 'water', d: WD, h: 38 }); at(W0, () => { Vs.shake = 0.15; play('hit', 0.5, 0.5); });
        hits.forEach((h) => { const [px, py] = C(U(h.u)), tl = W0 + WD * cl01((xa - px - 8) / (xa - xb)); T.set(h, tl); FX(tl, { k: 'iceshatter', x: px, y: py, ton: 'ice', d: 0.45 }); });
        ps(vu, W0 + 0.4, 0); plan = { quiet: true, snd: 'zap' }; return W0 + WD + 0.25;
      }
      return null;
    }
    if (cls === 'shadow') {
      if (id === 'vanish') {
        ps(vu, 0, 7); FX(0.1, { k: 'smokepuff', x: ax, y: ay - 16, ton: 'shade', d: 0.8, r: 15, n: 9 }); at(0.1, () => play('arrow', 0.5, 0.5));
        pre(rest).forEach((x) => { if (x.e === 'buff') T.set(x, 0.22); }); ps(vu, 0.6, 0); return 0.8;
      }
      if (need()) return 0.3;
      if (id === 'attack') { const tl = K.stab(0.04, tg0, h0); const e2 = K.home(tl + 0.22); plan = stdHit('shade', 0.05); return e2; }
      if (id === 'backstab') {   // skuggan glider längs marken, han står bakom med dolkarna höjda, och så hugget
        const [qx, qy] = K.spot(tg0), [cx, cy] = C(tg0);
        FX(0.06, { k: 'streak', x: ax, y: ay - 2, x1: qx, y1: qy, d: 0.3, T: SHADE, len: 40 });
        const tl = K.stab(0.02, tg0, h0, { gone: 0.34, wait: 0.24, len: 32, stay: 0.45 });
        FX(tl - 0.2, { k: 'castflash', x: qx + 6, y: qy - 40, ton: 'shade', d: 0.2 });
        const e2 = K.home(tl + 0.32);
        plan = { stop: 0.1, shake: 0.2, hitFx: (ev) => [{ k: 'hit', x: cx - 3, y: cy, T: SHADE, big: 1, seed: ev.n, d: 0.4 }, { k: 'bigimpact', x: cx - 3, y: cy, ton: 'shade', d: 0.4 }] }; return e2;
      }
      if (id === 'shadowstep') {   // tre hugg från tre håll
        let tl = 0; hits.forEach((h, i) => { tl = K.stab(0.02 + i * 0.24, U(h.u), h, { front: i % 2 === 1, gone: 0.07, wait: 0.05, len: 24 }); });
        const e2 = K.home(tl + 0.2); plan = { stop: 0.04, hitFx: () => [] }; return e2;
      }
      if (id === 'dance') {   // virvlar genom hela raden: ett hugg på var och en, efterbilderna står kvar
        let tl = 0; hits.forEach((h, i) => { const tg = U(h.u), [cx, cy] = C(tg); tl = K.stab(0.02 + i * 0.19, tg, h, { front: i % 2 === 0, gone: 0.05, wait: 0.04, len: 26, stay: 0.6 }); FX(tl, { k: 'arc', x: cx, y: cy, r: 16, a0: -PI, a1: PI, th: 4, ton: 'shade', d: 0.24 }); });
        const e2 = K.home(tl + 0.2); plan = { stop: 0.03, hitFx: () => [] }; return e2;
      }
      return null;
    }
    if (cls === 'tinker') {
      if (need()) return 0.3; const [cx, cy] = C(tg0), f0 = F(tg0), gx = ax - 8, gy = ay - 17;
      if (id === 'attack') { ps(vu, 0, 3); FX(0.04, { k: 'gear', x: gx, y: gy, r: 3, d: 0.26, ton: 'brass', sp: 14 }); const land = K.fire(0.28, cx + 4, cy); T.set(h0, land); ps(vu, land + 0.22, 0); plan = stdHit('steel'); return land + 0.32; }
      if (id === 'pierce') {   // spänner länge, bulten går rakt igenom och vidare ut ur bild
        ps(vu, 0, 3); FX(0.04, { k: 'gear', x: gx, y: gy, r: 5, d: 0.44, ton: 'brass', sp: 18 }); FX(0.06, { k: 'charge', x: ax - 17, y: ay - 21, ton: 'gold', d: 0.36, r: 12, n: 8, g: 1 });
        const sx0 = ax - 16, sy0 = ay - 21, q = (sx0 + 30) / Math.max(1, sx0 - cx), ex = -30, ey = sy0 + (cy - sy0) * q, D = 0.16;
        K.fire(0.46, ex, ey, { fl: D, ton: 'gold' }); FX(0.46, { k: 'streak', x: sx0, y: sy0 + 6, x1: ex, y1: ey, d: 0.26, ton: 'gold', len: 60 });
        T.set(h0, 0.46 + D / q); ps(vu, 0.9, 0);
        plan = { stop: 0.08, shake: 0.2, hitFx: (ev) => [{ k: 'hit', x: cx, y: cy, ton: 'gold', big: 1, seed: ev.n, d: 0.4 }, { k: 'bigimpact', x: cx, y: cy, ton: 'steel', d: 0.4 }] }; return 1.0;
      }
      if (id === 'trap') {   // saxen kastas fram, ligger gapande och smäller igen om benen
        ps(vu, 0, 4); ps(vu, 0.14, 12); ps(vu, 0.18, 13); at(0.16, () => play('arrow', 0.4, 0.7));
        FX(0.16, { k: 'lob', x: ax - 10, y: ay - 26, x1: f0[0], y1: f0[1] - 2, ton: 'steel', d: 0.3, arc: 28, r: 3 });
        FX(0.46, { k: 'trap', x: f0[0], y: f0[1], ton: 'steel', snap: 0.24, d: 0.95 }); at(0.7, () => play('equip', 0.7, 0.7));
        T.set(h0, 0.7); ps(vu, 0.6, 0); plan = stdHit('steel', 0.07); return 1.15;
      }
      if (id === 'spread') {   // en solfjäder av bultar på en gång
        ps(vu, 0, 3); FX(0.04, { k: 'gear', x: gx, y: gy, r: 4, d: 0.3, ton: 'brass', sp: 16 });
        let last = 0; hits.forEach((h, i) => { const p = C(U(h.u)); const land = K.fire(0.3 + i * 0.035, p[0] + 4, p[1], { fl: 0.11, i }); T.set(h, land); last = land; });
        ps(vu, last + 0.22, 0); plan = stdHit('steel', 0.03); return last + 0.32;
      }
      if (id === 'gizmo') {   // urverksfågeln flyger fram och hackar tre gånger
        const n = hits.length, FL = 0.3, PK = 0.2, D = FL + n * PK + 0.3;
        ps(vu, 0, 4); FX(0.02, { k: 'gear', x: ax - 8, y: ay - 40, r: 3, d: 0.2, ton: 'brass', sp: 20 }); at(0.15, () => play('equip', 0.5, 1.6));
        FX(0.15, { k: 'bird', x: ax - 10, y: ay - 38, x1: cx, y1: cy, fly: FL, peck: PK, d: D, ton: 'brass' });
        hits.forEach((h, i) => T.set(h, 0.15 + FL + i * PK + 0.07)); ps(vu, 0.5, 0);
        plan = stdHit('brass', 0.03); return 0.15 + D;
      }
      return null;
    }
    return null;
  };
  // ---------- läkning, buffar, väckning och förbannelser ----------
  const support = (s, id, rest) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), CAST = 0.4, bard = actor.cls === 'bard';
    const ton = s.k === 'heal' || s.k === 'revive' ? 'heal' : s.k === 'debuff' ? 'dark' : BUFF_TON[s.buff] || 'gold';
    let from = tip(actor);
    if (id === 'roar' || id === 'taunt') { ps(vu, 0, id === 'roar' ? 8 : 7); FX(0.06, { k: 'shout', x: ax - 4, y: ay - 26, ton, d: 0.55, full: id === 'roar', r: 30 }); at(0.06, () => { play('hit', 0.5, 0.6); if (id === 'roar') Vs.shake = 0.18; }); }
    else from = casting(vu, ton, CAST);
    const seen = new Map(); let last = CAST;
    for (const x of rest) {
      if (POST.has(x.e)) break;
      if (!['heal', 'revive', 'buff', 'miss'].includes(x.e)) continue;
      const tg = U(x.u), [cx, cy] = C(tg), f = F(tg); let k = seen.get(x.u); if (!k) seen.set(x.u, k = { i: seen.size, n: 0 });
      const ts = CAST + k.i * 0.08 + k.n * 0.25; k.n++;
      if (bard && k.n === 1 && tg.id !== actor.id) FX(CAST - 0.32 + k.i * 0.04, { k: 'notes', x: from[0], y: from[1], x1: cx, y1: cy - 12, ton, d: 0.42 });
      if (x.e === 'heal') { FX(ts, { k: 'healglow', x: cx, y: cy, ton: 'heal', d: 0.8 }); T.set(x, ts + 0.12); }
      else if (x.e === 'revive') { FX(ts, { k: 'revbeam', x: f[0] - 12, y: f[1] + 2, ton: 'holy', d: 1.0 }); T.set(x, ts + 0.45); }
      else if (s.k === 'debuff') { if (id === 'lull') FX(ts + 0.05, { k: 'sleepz', x: cx, y: cy, ton: 'ice', d: 0.7 }); else FX(ts, { k: 'sigil', x: cx, y: cy, ton: 'dark', d: x.e === 'miss' ? 0.4 : 0.8 }); T.set(x, ts + (x.e === 'miss' ? 0.3 : 0.42)); }
      else T.set(x, ts + 0.05);
      last = Math.max(last, T.get(x));
    }
    ps(vu, CAST + 0.35, 0);
    return last + 0.4;
  };
  // ---------- monstren: språng över planen och ett rivande slag ----------
  const mlunge = (hits, o = {}) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), h = hits[0]; if (!h) return 0.3;
    const tg = U(h.u), [hx, hy] = F(tg), [cx, cy] = C(tg), far = actor.boss ? 0.45 : 1, dx = Math.round((hx - 14 - mhalf(actor) - ax) * far), dy = Math.round((hy + 1 - ay) * far);
    const W = o.wind ?? 0.12, D = o.dash ?? 0.15, hop = monFly(actor.type) ? 0 : 4;
    mv(vu, 0, W, -6, 0, { hop: 3 }); mv(vu, W, D, dx, dy, { e: 2, hop });
    if (o.rush) { FX(0, { k: 'dust', x: ax - 4, y: ay, ton: 'dust', d: W, dir: -1 }); FX(W * 0.5, { k: 'dust', x: ax - 8, y: ay, ton: 'dust', d: W, dir: -1 }); at(W, () => { vu.ghost = true; play('arrow', 0.5, 0.7); }); at(W + D + 0.05, () => { vu.ghost = false; }); FX(W, { k: 'streak', x: ax, y: ay - 10, x1: ax + dx, y1: ay + dy, d: D + 0.12, ton: 'dust', len: 46 }); }
    T.set(h, W + D);
    const back = W + D + (o.hold ?? 0.14); mv(vu, back, 0.26, 0, 0, { hop: 6 });
    if (actor.boss && !o.fx) FX(W + D - 0.02, { k: 'shock', x: ax + dx + mhalf(actor), y: ay + dy, ton: 'dust', d: 0.4, r: 40 });
    plan = { stop: o.big ? 0.08 : 0.05, shake: o.big ? 0.3 : 0, hitFx: () => [{ k: o.fx || 'claw', x: cx - 2, y: cy, ton: o.ton || 'blood', d: o.fx === 'bigimpact' ? 0.5 : 0.32 }] };
    return back + 0.28;
  };
  // monster som trollar: en kula i elementets färg (mörk utan element)
  const mcast = (hits, el) => {
    const vu = Vs.u[actor.id], [mx, my] = mouth(actor), ton = el || 'dark';
    mv(vu, 0, 0.3, 0, 0, { hop: 5 }); FX(0, { k: 'charge', x: mx, y: my, ton, d: 0.3, r: 12, g: 2 }); at(0.02, () => play('zap', 0.4, 0.8));
    let last = 0.3; hits.forEach((h, i) => { last = Math.max(last, elem(el, [mx, my], U(h.u), 0.3 + i * 0.08, h, i)); });
    plan = { quiet: true, snd: 'zap' };
    return last + 0.3;
  };
  // ---------- monstrens specialare: var och en med sin egen effekt ----------
  const special = (id, rest, hits) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), [mx, my] = mouth(actor), [acx, acy] = C(actor), tgs = hits.map((h) => U(h.u));
    const lean = (t0, t1) => { mv(vu, t0, 0.12, -4, 0); mv(vu, t0 + 0.14, 0.08, 4, 0, { e: 2 }); mv(vu, t1, 0.2, 0, 0); };
    const landed = () => rest.filter((x) => !POST.has(x.e) && (x.e === 'buff' || x.e === 'miss' || x.e === 'steal'));
    switch (id) {
      case 'charge': return mlunge(hits, { wind: 0.32, dash: 0.1, rush: true, fx: 'bigimpact', ton: 'gold', big: true });
      case 'steal': {
        const e = mlunge(hits, { ton: 'gold' }), h = hits[0]; if (!h) return e;
        const [cx, cy] = C(U(h.u)); FX(T.get(h) + 0.04, { k: 'coins', x: cx, y: cy, x1: acx, y1: acy, d: 0.75 });
        for (const x of landed()) if (x.e === 'steal') T.set(x, T.get(h) + 0.55);
        return Math.max(e, T.get(h) + 0.8);
      }
      case 'sting': return mlunge(hits, { fx: 'sting', ton: 'venom', dash: 0.11 });
      case 'dive': {
        const h = hits[0]; if (!h) return 0.3; const tg = tgs[0], [hx, hy] = F(tg), [cx, cy] = C(tg), dx = hx - 14 - mhalf(actor) - ax, dy = hy + 1 - ay;
        mv(vu, 0, 0.26, -10, -(ay + 60), { e: 2 }); at(0.3, () => { vu.tw = null; vu.ox = dx - 34; vu.oy = dy - (hy + 50); vu.ghost = true; play('arrow', 0.6, 0.6); });
        mv(vu, 0.3, 0.14, dx, dy, { e: 2 }); at(0.48, () => { vu.ghost = false; });
        T.set(h, 0.44); mv(vu, 0.6, 0.32, 0, 0, { hop: 22 });
        FX(0.44, { k: 'dust', x: hx - 16, y: hy, ton: 'dust', d: 0.3 });
        plan = { stop: 0.08, shake: 0.3, hitFx: () => [{ k: 'bigimpact', x: cx - 2, y: cy, ton: 'gold', d: 0.5 }] };
        return 0.95;
      }
      case 'tongue': {
        const h = hits[0]; if (!h) return 0.3; const [cx, cy] = C(tgs[0]);
        lean(0.02, 0.55); FX(0.16, { k: 'tongue', x: mx, y: my, x1: cx - 2, y1: cy, ton: 'rose', d: 0.42 }); at(0.16, () => play('arrow', 0.5, 0.8));
        T.set(h, 0.28); plan = { stop: 0.05, hitFx: () => [{ k: 'hit', x: cx - 2, y: cy, ton: 'rose', d: 0.36 }] };
        return 0.8;
      }
      case 'flame': return mcast(hits, 'fire');
      case 'chill': {
        const h = hits[0]; if (!h) return 0.3; const [cx, cy] = C(tgs[0]);
        mv(vu, 0, 0.3, 0, 0, { hop: 4 }); FX(0, { k: 'charge', x: mx, y: my, ton: 'ice', d: 0.26, r: 12, g: 2 }); at(0.02, () => play('zap', 0.4, 1.4));
        FX(0.22, { k: 'frostwind', x: mx, y: my, x1: cx, y1: cy, ton: 'ice', d: 0.5 });
        FX(0.46, { k: 'iceform', x: cx, y: cy, ton: 'ice', d: 0.22 }); FX(0.68, { k: 'iceshatter', x: cx, y: cy, ton: 'ice', d: 0.5 });
        T.set(h, 0.68); plan = { quiet: true, snd: 'zap' };
        return 1.0;
      }
      case 'zap': {
        const h = hits[0]; if (!h) return 0.3; const [cx, cy] = C(tgs[0]);
        mv(vu, 0, 0.3, 0, 0, { hop: 4 }); FX(0, { k: 'crackle', x: acx, y: acy, ton: 'bolt', d: 0.32, r: mhalf(actor) }); at(0.02, () => play('zap', 0.4, 1.5));
        FX(0.32, { k: 'zapline', x: mx, y: my, x1: cx, y1: cy, ton: 'bolt', d: 0.3, seed: 3 }); FX(0.34, { k: 'crackle', x: cx, y: cy, ton: 'bolt', d: 0.4, r: 12 });
        at(0.32, () => { Vs.flash = 0.1; });
        T.set(h, 0.35); plan = { snd: 'zap', hitFx: () => [{ k: 'hit', x: cx, y: cy, ton: 'bolt', big: 1, d: 0.36 }] };
        return 0.8;
      }
      case 'roots': {
        mv(vu, 0, 0.26, 0, 0, { hop: 8 }); FX(0.26, { k: 'shock', x: ax, y: ay, ton: 'earth', d: 0.45, r: 46 }); at(0.26, () => { Vs.shake = 0.2; play('hit', 0.6, 0.6); });
        hits.forEach((h, i) => { const f = F(tgs[i]), ts = 0.36 + i * 0.07; FX(ts, { k: 'roots', x: f[0], y: f[1] + 1, ton: 'earth', d: 0.75 }); T.set(h, ts + 0.12); });
        plan = { quiet: true, snd: 'hit' };
        return 0.36 + hits.length * 0.07 + 0.7;
      }
      case 'spores': {
        const ls = landed(), hs2 = ls.map((x) => C(U(x.u))), n = hs2.length || 1, gx = hs2.reduce((a, p) => a + p[0], 0) / n || w * 0.75, gy = hs2.reduce((a, p) => a + p[1], 0) / n || acy;
        mv(vu, 0, 0.2, 0, 0, { hop: 6 }); FX(0.12, { k: 'spores', x: acx, y: acy - 6, x1: gx, y1: gy, ton: 'spore', d: 1.1, sw: 80, sh: 70 }); at(0.12, () => play('arrow', 0.4, 0.5));
        ls.forEach((x, i) => { T.set(x, 0.7 + i * 0.06); if (x.e === 'buff') { const [cx, cy] = C(U(x.u)); FX(0.7 + i * 0.06, { k: 'sleepz', x: cx, y: cy, ton: 'ice', d: 0.7 }); } });
        return 1.3;
      }
      case 'venom': case 'ink': {
        const ink = id === 'ink', ton = ink ? 'ink' : 'venom';
        lean(0.02, 0.6); at(0.2, () => play('arrow', 0.5, 0.7));
        hits.forEach((h, i) => { const [cx, cy] = C(tgs[i]), ts = 0.22 + i * 0.07; FX(ts, { k: 'lob', x: mx, y: my, x1: cx, y1: cy, ton, d: 0.34, arc: 36, r: ink ? 4 : 3 }); FX(ts + 0.34, ink ? { k: 'inkcloud', x: cx, y: cy, ton, d: 0.85 } : { k: 'splat', x: cx, y: cy, ton, d: 0.55 }); T.set(h, ts + 0.34); });
        plan = { quiet: true, snd: 'hit' };
        return 0.22 + hits.length * 0.07 + 0.34 + 0.55;
      }
      case 'breath': {
        const cs = tgs.map(C), n = cs.length || 1, fx1 = Math.max(...cs.map((p) => p[0]), w * 0.7) + 14, fy1 = cs.reduce((a, p) => a + p[1], 0) / n || my;
        lean(0.02, 0.95); at(0.2, () => play('zap', 0.6, 0.6));
        FX(0.2, { k: 'breath', x: mx, y: my, x1: fx1, y1: fy1, ton: 'fire', d: 0.95 });
        hits.map((h, i) => [h, cs[i]]).sort((a, b) => a[1][0] - b[1][0]).forEach(([h, p], i) => { const ts = 0.46 + i * 0.09; T.set(h, ts); FX(ts, { k: 'burn', x: p[0], y: p[1], ton: 'fire', d: 0.55 }); });
        plan = { quiet: true, snd: 'zap' };
        return 1.3;
      }
      case 'beam': {
        const cs = tgs.map(C), n = cs.length || 1, fy1 = cs.reduce((a, p) => a + p[1], 0) / n || my;
        FX(0, { k: 'charge', x: mx, y: my, ton: 'holy', d: 0.42, r: 20, n: 12, g: 5 }); at(0.02, () => play('zap', 0.5, 0.5));
        mv(vu, 0.42, 0.08, -4, 0); mv(vu, 1.0, 0.2, 0, 0);
        FX(0.42, { k: 'beam', x: mx, y: my, x1: w + 10, y1: fy1, ton: 'holy', d: 0.6, w: 16 }); at(0.42, () => { Vs.flash = 0.18; Vs.shake = 0.25; play('zap', 0.8, 0.7); });
        hits.forEach((h, i) => T.set(h, 0.5 + i * 0.06));
        plan = { snd: 'zap', hitFx: (e, tg, cx, cy) => [{ k: 'hit', x: cx, y: cy, ton: 'holy', big: 1, d: 0.36 }] };
        return 1.25;
      }
    }
    return mlunge(hits);
  };
  // ---------- genombrotten: scenen mörknar, hjältens bild glider in, sedan klassens stora nummer ----------
  const limit = (id, rest, hits) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor), CUT = 0.86, look = ITEM[actor.gear?.w]?.look;
    const tgs = [...new Set(hits.map((h) => h.u))].map(U);
    const sup = rest.filter((x) => !POST.has(x.e) && ['heal', 'revive', 'buff'].includes(x.e));
    const start = (d) => { Vs.lim = { id, u: actor.id, t: 0, d }; Vs.flash = 0.22; play('levelup', 0.6, 1.3); return d; };
    const bang = (dl, sh = 0.35, fl = 0.2) => at(dl, () => { Vs.shake = sh; Vs.flash = fl; play('hit', 0.9, 0.7); });
    FX(0.1, { k: 'charge', x: ax, y: ay - 22, ton: LIM_TON[id], d: 0.7, r: 24, n: 14, g: 0 });
    switch (id) {
      case 'aegis': {   // rusar fram, hugger, hoppar högt och slår ner med full kraft; gruppen får sköld
        const h = hits[0], tg = tgs[0]; if (!h) break;
        const f = F(tg), [cx, cy] = C(tg), sx = Math.round(Math.min(f[0] + mhalf(tg) + 12, ax - 4)), sy = f[1] + 1;
        ps(vu, 0, 7); ps(vu, CUT, 9, { run: true }); at(CUT, () => { vu.ghost = true; }); mv(vu, CUT, 0.14, sx - ax, sy - ay, { e: 2 });
        swing(vu, CUT + 0.14, sx, sy, look, false, 0, 'gold');
        ps(vu, CUT + 0.3, 11); mv(vu, CUT + 0.3, 0.36, sx - ax, sy - ay, { hop: 48, e: 0 }); FX(CUT + 0.3, { k: 'dust', x: sx, y: sy, ton: 'dust', d: 0.3 });
        const S1 = CUT + 0.66; ps(vu, S1, 13); at(S1, () => { vu.ghost = false; }); bang(S1, 0.45, 0.25);
        FX(S1, { k: 'bigimpact', x: cx, y: cy, ton: 'gold', d: 0.5 }); FX(S1, { k: 'shock', x: f[0], y: f[1] + 1, ton: 'gold', d: 0.6, r: 80 }); FX(S1 + 0.08, { k: 'shock', x: f[0], y: f[1] + 1, ton: 'holy', d: 0.6, r: 56 });
        T.set(h, S1); sup.forEach((x, i) => T.set(x, S1 + 0.25 + i * 0.07));
        ps(vu, S1 + 0.3, 9, { run: true, flip: true }); mv(vu, S1 + 0.3, 0.25, 0, 0); ps(vu, S1 + 0.55, 0);
        plan = { stop: 0.09, split: [[-0.47, 0.3], [0, 0.7]], hitFx: (e, t2, x, y) => [{ k: 'hit', x: x + 3, y, ton: 'gold', big: 1, seed: e.n, d: 0.36 }] };
        return start(S1 + 0.65);
      }
      case 'starfall': {   // svävar, stjärnor regnar över fienderna, en stor stjärna på varje till sist
        if (!hits.length) break;
        ps(vu, 0, 4); mv(vu, 0.2, 0.4, 0, 0, { lift: 8 }); FX(0.1, { k: 'circle', x: ax, y: ay + 1, ton: 'dark', d: CUT + 1.2, under: 1, r: 22 });
        const ms = tgs.map((m) => [C(m), F(m)]);
        for (let i = 0; i < 16; i++) { const m = ms[i % ms.length]; FX(CUT + i * 0.055, { k: 'fallstar', x: m[1][0] + ((i * 37) % 44) - 22, y: m[1][1] - ((i * 23) % 30), T: STARS, d: 0.5, fall: 0.2, dx: 46, seed: i }); }
        const P1 = 0.3, P2 = 0.58, END = CUT + 1.0;
        hits.forEach((h, j) => { const [cx, cy] = C(U(h.u)), tl = END + j * 0.07; T.set(h, tl); FX(tl - P2 - 0.2, { k: 'fallstar', x: cx, y: cy, T: STARS, d: 0.5, fall: 0.2, seed: j }); FX(tl - P1 - 0.2, { k: 'fallstar', x: cx + 4, y: cy + 3, T: STARS, d: 0.5, fall: 0.2, seed: j + 9 }); FX(tl - 0.24, { k: 'fallstar', x: cx, y: cy, T: STARS, d: 0.7, fall: 0.24, big: 1, seed: j + 5 }); });
        bang(END, 0.35, 0.3);
        mv(vu, END + 0.15, 0.25, 0, 0, { lift: 0 }); ps(vu, END + 0.3, 0);
        plan = { quiet: true, snd: 'zap', split: [[-P2, 0.25], [-P1, 0.25], [0, 0.5]] };
        return start(END + 0.45 + hits.length * 0.07);
      }
      case 'sanctuary': {   // ljuspelare och gloria över varje hjälte, fjädrar som dalar
        ps(vu, 0, 4); mv(vu, 0.2, 0.4, 0, 0, { lift: 6 }); FX(0.1, { k: 'circle', x: ax, y: ay + 1, ton: 'holy', d: CUT + 1.2, under: 1, r: 22 });
        const ids = [...new Set(sup.map((x) => x.u))];
        ids.forEach((uid, i) => { const u = U(uid), f = F(u), ts = CUT + i * 0.14, dead = Vs.u[uid]?.ko; FX(ts, { k: 'pillar', x: f[0] - (dead ? 12 : 0), y: f[1] + 2, ton: 'holy', d: 1.1, w: 20 }); FX(ts + 0.1, { k: 'halo', x: f[0], y: f[1] - 46, ton: 'holy', d: 1.0 }); for (let k = 0; k < 3; k++) FX(ts + 0.15 + k * 0.18, { k: 'feather', x: f[0] - 12 + k * 12, y: f[1] - 60, ton: 'holy', d: 0.9, seed: i * 3 + k }); FX(ts + 0.3, { k: 'healglow', x: f[0], y: f[1] - 20, ton: 'heal', d: 0.8 }); });
        sup.forEach((x) => { const i = ids.indexOf(x.u), ts = CUT + i * 0.14; T.set(x, ts + (x.e === 'heal' ? 0.42 : x.e === 'revive' ? 0.5 : 0.8)); });
        at(CUT, () => { Vs.flash = 0.2; play('heal', 0.8, 0.8); });
        const END = CUT + ids.length * 0.14 + 1.0; mv(vu, END - 0.25, 0.25, 0, 0, { lift: 0 }); ps(vu, END, 0);
        return start(END + 0.15);
      }
      case 'flurry': {   // försvinner och dyker upp vid fienderna: sex hugg i kors med efterbilder
        if (!hits.length) break;
        ps(vu, 0, 7); let last = CUT, px = ax, py = ay;
        FX(CUT, { k: 'ghost', u: actor, pose: 7, x: ax, y: ay, col: SHADE[2], d: 0.3 });
        hits.forEach((h, i) => {
          const tg = U(h.u), f = F(tg), [cx, cy] = C(tg), left = i % 2 === 1, ts = CUT + 0.12 + i * 0.17, qx = Math.round(left ? f[0] - mhalf(tg) - 10 : f[0] + mhalf(tg) + 10), qy = f[1] + 1;
          at(ts - 0.06, () => { vu.tw = null; vu.ox = qx - ax; vu.oy = qy - ay; vu.pose = 12; vu.run = false; vu.flip = left; play('arrow', 0.4, 1.5 + i * 0.1); });
          ps(vu, ts, 13, { flip: left });
          FX(ts - 0.06, { k: 'streak', x: px, y: py - 8, x1: qx, y1: qy, d: 0.16, T: SHADE, len: 30 });
          FX(ts - 0.02, { k: 'xslash', x: cx, y: cy, T: SHADE, d: 0.32, flip: left, len: 30 }); FX(ts + 0.07, { k: 'ghost', u: actor, pose: 13, flip: left, x: qx, y: qy, col: SHADE[2], d: 0.3 });
          T.set(h, ts); last = ts; px = qx; py = qy;
        });
        const R0 = last + 0.2; at(R0, () => { vu.ox = 0; vu.oy = 0; vu.pose = 7; vu.flip = false; }); FX(R0, { k: 'dust', x: ax + 4, y: ay, ton: 'dust', d: 0.3 });
        tgs.forEach((m) => { const [cx, cy] = C(m); FX(R0 + 0.18, { k: 'hit', x: cx, y: cy, T: SHADE, big: 1, d: 0.36 }); });
        bang(R0 + 0.18, 0.3, 0.2); ps(vu, R0 + 0.4, 0);
        plan = { stop: 0.03, hitFx: () => [] };
        return start(R0 + 0.55);
      }
      case 'storm': {   // skjuter en skur rakt upp, och pilarna regnar ner över fienderna
        if (!hits.length) break;
        ps(vu, 0, 3); const ox = ax - 13, oy = ay - 22;
        mv(vu, CUT, 0.4, 0, 0, { hop: 14 });
        for (let i = 0; i < 4; i++) { ps(vu, CUT + i * 0.09, 14); if (i < 3) ps(vu, CUT + i * 0.09 + 0.05, 3); at(CUT + i * 0.09, () => play('arrow', 0.5, 1 + i * 0.12)); for (let k = 0; k < 3; k++) FX(CUT + i * 0.09 + k * 0.02, { k: 'arrow', x: ox, y: oy, x1: ox - 30 - i * 14 - k * 9, y1: -30, d: 0.17 }); }
        const ms = tgs.map((m) => [C(m), F(m)]), R0 = CUT + 0.5;
        for (let i = 0; i < 26; i++) { const m = ms[i % ms.length]; FX(R0 + i * 0.034, { k: 'rainarrow', x: m[1][0] + ((i * 41) % 56) - 28, y: m[1][1] - 2 + ((i * 17) % 14) - 6, ton: 'heal', d: 0.6, fall: 0.15 }); }
        const P1 = 0.28, P2 = 0.55, END = R0 + 0.8;
        hits.forEach((h, j) => { const [cx, cy] = C(U(h.u)), tl = END + j * 0.05; T.set(h, tl); for (const p of [P2, P1, 0]) FX(tl - p - 0.15, { k: 'rainarrow', x: cx + (p ? 4 : 0), y: cy + (p ? 4 : 0), ton: 'heal', d: 0.3, fall: 0.15 }); });
        bang(END, 0.3, 0.18); ps(vu, CUT + 0.45, 0);
        plan = { stop: 0, split: [[-P2, 0.3], [-P1, 0.3], [0, 0.4]], hitFx: (e, t2, x, y) => [{ k: 'hit', x, y, ton: 'heal', seed: e.n, d: 0.36 }] };
        return start(END + 0.45);
      }
      case 'quake': {   // hoppar högt och klyver marken: sprickor rusar mot fienderna och klippor skjuter upp
        if (!hits.length) break;
        ps(vu, 0, 8); ps(vu, CUT, 11); mv(vu, CUT, 0.36, -12, 0, { hop: 42, e: 0 });
        const S1 = CUT + 0.36, gx = ax - 26, gy = ay + 1; ps(vu, S1, 13); bang(S1, 0.5, 0.22);
        FX(S1, { k: 'bigimpact', x: gx, y: gy - 4, T: MAGMA, d: 0.5 }); FX(S1, { k: 'shock', x: gx, y: gy, T: MAGMA, d: 0.6, r: 60 });
        tgs.forEach((m, j) => { const f = F(m); FX(S1 + 0.02, { k: 'crack', x: gx, y: gy, x1: f[0], y1: f[1] + 1, T: MAGMA, d: 1.05, under: 1, seed: j + 2 }); FX(S1 + 0.3 + j * 0.05, { k: 'rocks', x: f[0], y: f[1], ton: 'earth', d: 0.7 }); FX(S1 + 0.3 + j * 0.05, { k: 'explode', x: f[0], y: f[1] - 6, T: MAGMA, d: 0.45 }); });
        hits.forEach((h) => { const j = tgs.findIndex((m) => m.id === h.u); T.set(h, S1 + 0.34 + j * 0.05); });
        at(S1 + 0.3, () => { Vs.shake = 0.4; play('hit', 0.8, 0.5); });
        mv(vu, S1 + 0.7, 0.25, 0, 0, { hop: 8 }); ps(vu, S1 + 0.7, 0);
        plan = { stop: 0, split: [[-0.3, 0.3], [0, 0.7]], hitFx: (e, t2, x, y, last) => last ? [{ k: 'hit', x, y, T: MAGMA, big: 1, seed: e.n, d: 0.36 }] : [] };
        return start(S1 + 1.05);
      }
      case 'anthem': {   // noter virvlar ut, ringar av ljud går över scenen: läker och stärker alla
        ps(vu, 0, 4); mv(vu, 0.2, 0.4, 0, 0, { lift: 5 }); const bx = ax - 4, by = ay - 24;
        for (let i = 0; i < 14; i++) FX(CUT - 0.3 + i * 0.09, { k: 'bignote', x: bx, y: by, a: i * 2.4, i, ton: i % 2 ? 'water' : 'gold', d: 1.0 });
        ['water', 'gold', 'blood', 'water'].forEach((ton, i) => { FX(CUT + i * 0.28, { k: 'ringwave', x: bx, y: by, ton, d: 0.75, r: 150 }); at(CUT + i * 0.28, () => play('heal', 0.5, 0.9 + i * 0.15)); });
        const ids = [...new Set(sup.map((x) => x.u))], nb = {};
        sup.forEach((x) => { const i = ids.indexOf(x.u); if (x.e === 'buff') { nb[x.u] = (nb[x.u] || 0) + 1; T.set(x, CUT + 0.35 + nb[x.u] * 0.27 + i * 0.04); } else { const [cx, cy] = C(U(x.u)); FX(CUT + 0.15 + i * 0.06, { k: 'healglow', x: cx, y: cy, ton: 'heal', d: 0.8 }); T.set(x, CUT + 0.28 + i * 0.06); } });
        const END = CUT + 1.4; mv(vu, END - 0.2, 0.2, 0, 0, { lift: 0 }); ps(vu, END, 0);
        return start(END + 0.15);
      }
    }
    switch (id) {
      case 'brew': {   // jonglerar tre brygder, och så en skur av flaskor som smäller i eld, syra och skuggrök
        if (!hits.length) break;
        const tons = ['fire', 'acid', 'dark'], ms = tgs.map((m) => C(m)), N = 7;
        ps(vu, 0, 4); FX(0.1, { k: 'circle', x: ax, y: ay + 1, ton: 'acid', d: CUT + 1.3, under: 1, r: 22 });
        for (let i = 0; i < 3; i++) FX(0.12 + i * 0.2, { k: 'flask', x: ax - 10 + i * 3, y: ay - 36, x1: ax - 14 + i * 7, y1: ay - 36, arc: 24 + i * 7, d: 0.5, ton: tons[i], big: 1 });
        for (let i = 0; i < N; i++) {
          const m = ms[i % ms.length], ts = CUT + i * 0.11, ton = tons[i % 3], tx = m[0] + ((i * 17) % 20) - 10, ty = m[1] + ((i * 11) % 12) - 6;
          ps(vu, ts - 0.05, 12); ps(vu, ts, 14); at(ts, () => play('arrow', 0.4, 0.8 + i * 0.08));
          FX(ts, { k: 'flask', x: ax - 8, y: ay - 36, x1: tx, y1: ty, d: 0.34, arc: 34 + (i % 3) * 8, ton, big: i % 2 });
          FX(ts + 0.34, { k: 'explode', x: tx, y: ty, ton, d: 0.5 }); at(ts + 0.34, () => { Vs.shake = Math.max(Vs.shake || 0, 0.15); play('hit', 0.5, 0.8 + (i % 3) * 0.15); });
        }
        const END = CUT + N * 0.11 + 0.4;
        tgs.forEach((m) => { const [cx, cy] = C(m); FX(END, { k: 'explode', x: cx, y: cy, ton: 'acid', d: 0.7 }); FX(END + 0.05, { k: 'smokepuff', x: cx, y: cy - 4, ton: 'acid', r: 14, d: 1.0, n: 8 }); });
        bang(END, 0.45, 0.25); hits.forEach((h, j) => T.set(h, END + j * 0.05));
        ps(vu, END + 0.3, 8); ps(vu, END + 0.75, 0);
        plan = { quiet: true, snd: 'hit', split: [[-0.5, 0.25], [-0.25, 0.25], [0, 0.5]] };
        return start(END + 0.85);
      }
      case 'leviathan': {   // hoppar högt, harpunen slår ner uppifrån, och havet reser sig under bytet
        const h = hits[0], tg = tgs[0]; if (!h) break;
        const f = F(tg), [cx, cy] = C(tg), mvu = Vs.u[h.u];
        ps(vu, 0, 8); FX(0.1, { k: 'circle', x: ax, y: ay + 1, ton: 'water', d: CUT + 0.9, under: 1, r: 22 });
        ps(vu, CUT, 11); mv(vu, CUT, 0.44, -10, 0, { hop: 50, e: 0 }); FX(CUT, { k: 'dust', x: ax, y: ay, ton: 'dust', d: 0.3 });
        const TH = CUT + 0.2, S1 = TH + 0.1; ps(vu, TH - 0.02, 12); ps(vu, TH + 0.03, 14); at(TH, () => play('arrow', 0.7, 0.6));
        FX(TH, { k: 'arrow', x: ax - 20, y: ay - 70, x1: cx + 2, y1: cy, d: 0.1, harp: true }); FX(TH, { k: 'streak', x: ax - 20, y: ay - 60, x1: cx, y1: cy, d: 0.22, ton: 'water', len: 50 });
        bang(S1, 0.5, 0.25); FX(S1, { k: 'bigimpact', x: cx, y: cy, ton: 'water', d: 0.5 });
        FX(S1, { k: 'rope', x: ax - 12, y: ay - 22, fn: () => [cx + 2, cy - (mvu.hop || 0)], d: 0.9, sag: 8 });
        FX(S1 + 0.08, { k: 'geyser', x: f[0], y: f[1] + 2, ton: 'water', d: 1.0, h: 110, w: Math.max(22, mhalf(tg) * 2) }); FX(S1 + 0.08, { k: 'shock', x: f[0], y: f[1] + 1, ton: 'water', d: 0.6, r: 80 }); FX(S1 + 0.2, { k: 'ringwave', x: f[0], y: f[1], ton: 'water', d: 0.7, r: 120 });
        mv(mvu, S1 + 0.08, 0.7, 0, 0, { hop: tg.boss ? 14 : 44 }); at(S1 + 0.08, () => { Vs.shake = 0.4; play('zap', 0.7, 0.5); });
        const END = S1 + 0.72; T.set(h, END); bang(END, 0.35, 0.15); FX(END, { k: 'shock', x: f[0], y: f[1] + 1, ton: 'water', d: 0.5, r: 50 });
        ps(vu, S1 + 0.2, 7); ps(vu, END + 0.25, 0);
        plan = { stop: 0.06, split: [[-0.72, 0.3], [-0.5, 0.2], [0, 0.5]], hitFx: (e, t2, x, y, last) => last ? [{ k: 'hit', x, y, ton: 'water', big: 1, seed: e.n, d: 0.36 }] : [] };
        return start(END + 0.55);
      }
      case 'eclipse': {   // solen förmörkas: fem hugg bakifrån ur mörkret, efterbilderna står kvar och slår till en sista gång
        if (!hits.length) break;
        const K = kit(), D = CUT + hits.length * 0.2 + 1.0; let last = CUT;
        ps(vu, 0, 7); FX(0.12, { k: 'eclipse', x: Math.round(w / 2), y: 24, ton: 'shade', d: D, r: 15, under: 1 });
        hits.forEach((h, i) => { last = K.stab(CUT + i * 0.2, U(h.u), h, { gone: 0.05, wait: 0.05, len: 30, stay: 0.2 + (hits.length - i) * 0.2 + 0.4 }); });
        const R0 = K.home(last + 0.18);
        tgs.forEach((m) => { const [cx, cy] = C(m); FX(R0 + 0.12, { k: 'xslash', x: cx, y: cy, T: SHADE, d: 0.34, len: 36 }); FX(R0 + 0.14, { k: 'hit', x: cx, y: cy, T: SHADE, big: 1, d: 0.36 }); });
        bang(R0 + 0.14, 0.3, 0.2); ps(vu, R0 + 0.05, 7); ps(vu, R0 + 0.45, 0);
        plan = { stop: 0.03, hitFx: () => [] };
        return start(R0 + 0.6);
      }
      case 'barrage': {   // kugghjulen snurrar upp och armborstet spottar åtta bultar i rad
        if (!hits.length) break;
        const K = kit(), n = hits.length, D = CUT + n * 0.1 + 0.6;
        ps(vu, 0, 3); FX(0.1, { k: 'gear', x: ax + 12, y: ay - 30, r: 13, d: D, ton: 'brass', sp: 9, under: 1 }); FX(0.2, { k: 'gear', x: ax + 27, y: ay - 13, r: 8, d: D - 0.1, ton: 'brass', sp: -14, under: 1 }); FX(0.3, { k: 'gear', x: ax + 26, y: ay - 44, r: 6, d: D - 0.2, ton: 'steel', sp: -18, under: 1 });
        at(0.2, () => play('equip', 0.6, 0.6));
        hits.forEach((h, i) => {
          const [cx, cy] = C(U(h.u)), ts = CUT + i * 0.1, land = K.fire(ts, cx + 4 + ((i * 7) % 9) - 4, cy + ((i * 5) % 11) - 5, { i, fl: 0.07, ton: 'gold' }); T.set(h, land);
          FX(ts, { k: 'gear', x: ax - 6, y: ay - 24, r: 2, vx: 30 + (i % 3) * 22, vy: -70, g: 240, d: 0.5, ton: 'brass', sp: 20 });
        });
        const END = CUT + n * 0.1 + 0.1; bang(END, 0.3, 0.18); ps(vu, END + 0.2, 8); ps(vu, END + 0.6, 0);
        plan = { stop: 0.02, hitFx: (e, t2, x, y) => [{ k: 'hit', x, y, ton: 'gold', big: e.crit, seed: e.n, d: 0.3 }] };
        return start(END + 0.7);
      }
    }
    // okänt genombrott (eller inget att träffa): som en vanlig besvärjelse
    return start(Math.max(1.2, spell(LIMITS[id]?.el || '', hits)));
  };
  // ---------- vem gör vad ----------
  const choreo = (e, rest, hits) => {
    const vu = Vs.u[actor.id], [ax, ay] = F(actor);
    if (actor.side === 'm') return e.k === 'special' ? special(e.id, rest, hits) : MONSTERS[actor.type]?.magic ? mcast(hits, '') : mlunge(hits);
    const bow = ITEM[actor.gear?.w]?.f === 'bow';
    if (e.k === 'attack') { const own = klass(e, rest, hits); return own != null ? own : !hits.length ? 0.3 : bow ? shot(hits) : melee(hits); }
    if (e.k === 'defend') { ps(vu, 0, 7); FX(0.02, { k: 'guardup', x: ax - 15, y: ay - 20, ton: 'steel', d: 0.5 }); at(0.02, () => play('equip', 0.5, 1.2)); rest.forEach((x, i) => { if (!POST.has(x.e)) T.set(x, 0.1 + i * 0.12); }); ps(vu, 0.5, 0); return 0.55; }
    if (e.k === 'item') {
      const tg = U(e.tgt) || actor, [cx, cy] = C(tg), f = F(tg), self = tg.id === actor.id;
      ps(vu, 0, 4); FX(0.1, { k: 'potion', x: ax - 8, y: ay - 34, x1: cx, y1: cy - (self ? 26 : 8), d: 0.3, arc: self ? 10 : 22 }); ps(vu, 0.4, 0);
      for (const x of rest) { if (POST.has(x.e)) break; if (x.e === 'heal') { FX(0.4, { k: 'healglow', x: cx, y: cy, ton: 'heal', d: 0.8 }); T.set(x, 0.5); } else if (x.e === 'revive') { FX(0.4, { k: 'revbeam', x: f[0] - 12, y: f[1] + 2, ton: 'holy', d: 1.0 }); T.set(x, 0.85); } }
      return 0.95;
    }
    if (e.k === 'limit') return limit(e.id, rest, hits);
    const own = klass(e, rest, hits); if (own != null) return own;
    const s = SKILLS[e.id];
    if (s.k === 'phys') return !hits.length ? 0.3 : bow || actor.cls === 'ranger' ? shot(hits, s.t === 'foes') : melee(hits, s.t === 'foes');
    if (s.k === 'mag') return spell(s.el || '', hits);
    return support(s, e.id, rest);
  };

  evs.forEach((e, i) => {
    if (e.e === 'act') {
      actor = U(e.u);
      const name = e.k === 'skill' ? L(SKILLS[e.id].n) : e.k === 'special' ? specialName(e.id) : e.k === 'item' ? L(['Potion', 'Dryck']) : e.k === 'defend' ? L(['Guard', 'Försvar']) : '';
      if (name) Vs.label = { s: name, t: 0, side: actor.side };
      const rest = evs.slice(i + 1);
      plan = null; end = choreo(e, rest, rest.filter((x) => (x.e === 'dmg' && !x.recoil) || x.e === 'dodge'));
      t = 0.2;
      return;
    }
    if (POST.has(e.e) && !post) { post = true; t = Math.max(t, end); }
    const tt = T.get(e) ?? t; t = Math.max(t, tt) + 0.07;
    if (e.e === 'dmg') {
      const tg = U(e.u), P = plan || {};
      const parts = !e.recoil && P.split && e.n >= P.split.length * 2 ? P.split : [[0, 1]]; let left = e.n;
      parts.forEach(([dl, fr], pi) => {
        const last = pi === parts.length - 1, n = last ? left : Math.max(1, Math.round(e.n * fr)); left -= n;
        at(Math.max(0, tt + dl), () => {
          const vu = Vs.u[e.u]; vu.hp = Math.max(0, vu.hp - n); vu.hurt = 0.3;
          const [cx, cy] = C(tg);
          addNum(Vs, { x: cx + (Math.random() * 8 - 4), y: cy - 6, s: String(n), col: tg.side === 'h' ? PAL.rod0 : e.crit ? PAL.gul0 : PAL.vit, big: last && (e.crit || e.weak), t: 0, sub: !last ? '' : e.weak ? L(['Weak!', 'Svag punkt!']) : e.res ? L(['Resist', 'Tål']) : e.crit ? L(['Critical!', 'Fullträff!']) : '' });
          if (e.recoil) return;
          const fxs = P.hitFx ? P.hitFx(e, tg, cx, cy, last) : P.quiet ? [] : [{ k: 'hit', x: cx, y: cy, ton: 'gold', big: e.crit, seed: e.n, d: 0.36 }];
          for (const f of fxs) Vs.fx.push({ ...f, t: 0 });
          if (P.stop) Vs.stop = e.crit ? P.stop * 1.7 : P.stop;
          play(P.snd || (e.el ? 'zap' : 'hit'), e.crit ? 0.9 : 0.6, e.crit ? 0.85 : 1 + Math.random() * 0.2);
          if (last && (e.crit || e.weak || P.shake)) Vs.shake = Math.max(Vs.shake || 0, P.shake || 0.22);
        });
      });
    } else if (e.e === 'heal' || (e.e === 'tick' && e.b === 'regen')) {
      at(tt, () => { const tg = U(e.u), vu = Vs.u[e.u]; vu.hp = Math.min(tg.mhp, vu.hp + e.n); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 6, s: '+' + e.n, col: PAL.gras0, t: 0 }); if (e.e === 'tick') Vs.fx.push({ k: 'healglow', x: cx, y: cy, ton: 'heal', t: 0, d: 0.55 }); play('heal', 0.5); });
    } else if (e.e === 'tick') {
      at(tt, () => { const tg = U(e.u), vu = Vs.u[e.u]; vu.hp = Math.max(0, vu.hp - e.n); vu.hurt = 0.2; const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 6, s: String(e.n), col: PAL.lila0, t: 0 }); Vs.fx.push({ k: 'splat', x: cx, y: cy, ton: 'venom', t: 0, d: 0.45 }); });
    } else if (e.e === 'mp') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy + 2, s: '+' + e.n + ' ' + L(['MP', 'MP']), col: PAL.bla0, t: 0 }); });
    } else if (e.e === 'buff') {
      at(tt, () => {
        const tg = U(e.u), vu = Vs.u[e.u], [cx, cy] = C(tg), good = ['protect', 'brave', 'haste', 'regen', 'taunt', 'guard', 'shadow'].includes(e.b);
        vu.bv[e.b] = 1; (vu.bf ||= {})[e.b] = G.t; if (e.b === 'slow') delete vu.bv.haste; if (e.b === 'haste') delete vu.bv.slow;
        if (e.quiet) play(good ? 'heal' : 'zap', 0.25, good ? 1.4 : 0.6);   // effekten är redan visad av färdigheten (sköldmuren, jägarmärket)
        else if (e.b !== 'guard') { Vs.fx.push({ k: 'buffburst', b: e.b, x: cx, y: cy, ton: BUFF_TON[e.b] || 'gold', t: 0, d: 0.6 }); play(good ? 'heal' : 'zap', 0.35, good ? 1.4 : 0.6); }
        addNum(Vs, { x: cx, y: cy - 14, s: L(BUFFS[e.b]), col: good ? PAL.kri0 : PAL.lila0, t: 0, small: true });
      });
    } else if (e.e === 'unbuff') {
      at(tt, () => { const tg = U(e.u), vu = Vs.u[e.u]; if (!vu || !vu.bv[e.b]) return; delete vu.bv[e.b]; const [cx, cy] = C(tg); Vs.fx.push({ k: 'buffend', b: e.b, x: cx, y: cy, ton: BUFF_TON[e.b] || 'steel', t: 0, d: 0.45 }); });
    } else if (e.e === 'dodge') {   // skuggdansaren väjer: ett sidosteg, en efterbild där slaget går, och «Undan!»
      const tg = U(e.u), vu = Vs.u[e.u], f = F(tg), [cx, cy] = C(tg), t0 = Math.max(0, tt - 0.07);
      FX(t0, { k: 'ghost', u: tg, pose: 0, x: f[0], y: f[1], col: SHADE[2], d: 0.4 }); FX(t0, { k: 'smokepuff', x: f[0], y: f[1] - 6, ton: 'shade', d: 0.35, r: 6 });
      at(t0, () => { vu.tw = { x0: vu.ox, y0: vu.oy, l0: vu.lift || 0, x1: 15, y1: -4, l1: vu.lift || 0, t: 0, d: 0.08, hop: 4, e: 2 }; vu.pose = 7; play('arrow', 0.4, 1.7); });
      at(tt + 0.02, () => addNum(Vs, { x: cx + 12, y: cy - 10, s: L(['Dodge!', 'Undan!']), col: PAL.kri0, t: 0, small: true }));
      at(tt + 0.3, () => { vu.tw = { x0: vu.ox, y0: vu.oy, l0: vu.lift || 0, x1: 0, y1: 0, l1: vu.lift || 0, t: 0, d: 0.14, hop: 0, e: 1 }; vu.pose = 0; });
    } else if (e.e === 'miss') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 8, s: L(['Miss', 'Miss']), col: PAL.sten0, t: 0, small: true }); });
    } else if (e.e === 'ko') {
      at(tt + 0.12, () => {
        const vu = Vs.u[e.u], tg = U(e.u); vu.ko = true; vu.hp = 0; vu.bv = {}; vu.pose = 0; vu.run = false;
        if (tg.side === 'm') {   // monstret faller sönder i bitar
          const s = monSize(tg.type), f = F(tg), im = monSpr(tg.type, 0);
          Vs.fx.push({ k: 'shatter', im, white: tinted(im), x: f[0] - s.w / 2 + Math.round(vu.ox || 0), y: f[1] - s.h + 2 - (monFly(tg.type) ? 12 : 0) + Math.round(vu.oy || 0), ton: 'gold', t: 0, d: tg.boss ? 1.1 : 0.8 });
          if (tg.boss) { Vs.shake = 0.4; Vs.flash = 0.2; }
        } else {   // hjälten faller: knäna viker sig, kroppen slår i marken med en dammpuff, och figuren blinkar rött (rapporten a105)
          const f = F(tg); vu.fallT = 0; vu.ox = 0; vu.oy = 0; vu.hop = 0; vu.lift = 0; vu.tw = null; vu.hide = false;
          Vs.fx.push({ k: 'dust', x: f[0] - 10, y: f[1], ton: 'dust', t: -FALL * 4, d: 0.4 }, { k: 'dust', x: f[0] - 22, y: f[1] + 1, ton: 'dust', t: -FALL * 4 - 0.03, d: 0.4, dir: -1 }, { k: 'smokepuff', x: f[0] - 16, y: f[1] - 2, ton: 'dust', t: -FALL * 4, d: 0.45, r: 7, n: 5 });
          Vs.q.push({ t: Vs.t + FALL * 4, fn: () => { play('hit', 0.4, 0.5); Vs.shake = Math.max(Vs.shake || 0, 0.08); } });
        }
        play(tg.side === 'm' ? 'hit' : 'fail', 0.5, 0.7);
      });
      t += 0.2;
    } else if (e.e === 'revive') {
      at(tt, () => { const vu = Vs.u[e.u]; vu.ko = false; vu.hp = e.n; vu.glow = 0.35; const tg = U(e.u); const [cx, cy] = C(tg); Vs.fx.push({ k: 'healglow', x: cx, y: cy, ton: 'heal', t: 0, d: 0.7 }); addNum(Vs, { x: cx, y: cy - 8, s: L(['Back up!', 'Uppe igen!']), col: PAL.gras0, t: 0, small: true }); play('heal', 0.7, 1.2); });
    } else if (e.e === 'skip') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 10, s: e.b === 'sleep' ? 'Zzz' : L(['Stunned', 'Bedövad']), col: PAL.sten0, t: 0, small: true }); });
      t += 0.35;
    } else if (e.e === 'steal') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 18, s: (e.n > 0 ? '+' : '') + e.n + ' ' + L(['gold', 'guld']), col: PAL.gul0, t: 0, small: true }); if (e.n > 0) Vs.fx.push({ k: 'coins', x: cx - 34, y: cy + 4, x1: cx, y1: cy, t: 0, d: 0.6 }); play('coins', 0.4); });
    } else if (e.e === 'wave') {
      t += 0.5;
      at(t, () => {
        Vs.old = null; const big = e.boss && B.units.find((u) => u.side === 'm' && u.boss);
        if (big) Vs.dim = { t: 0, d: ENTRE };   // scenen mörknar kort bakom bossen
        else { Vs.banner = { s: e.boss ? L(['The boss has the chest!', 'Bossen har kistan!']) : waveTxt(B, e.n), t: 0, boss: e.boss }; play(e.boss ? 'fail' : 'board_new', 0.6); }
        for (const u of B.units) if (u.side === 'm') { Vs.u[u.id] = newVu(u, u === big ? { ko: false, enter: 0, delay: 0.15, drop: 1, bv: {} } : { ko: false, enter: 1, delay: (big ? 0.6 : 0.45) + u.slot * 0.08, bv: {} }); }
        // andhämtningen mellan svärmarna (battle.js check): hjältarna lyser grönt och livet fylls på
        for (const u of B.units) { const vu = Vs.u[u.id]; if (u.side !== 'h' || u.ko || !vu || vu.hp >= u.hp) continue; const n = u.hp - vu.hp; vu.hp = u.hp; const [cx, cy] = C(u); Vs.fx.push({ k: 'healglow', x: cx, y: cy, ton: 'heal', t: 0, d: 0.6 }); addNum(Vs, { x: cx, y: cy - 6, s: '+' + n, col: PAL.gras0, t: 0, small: true }); }
      });
      // Bossens entré (rapporten a111): bossen faller ner och landar med ett skak, damm och en stötvåg, och namnskylten
      // kommer när den står. Det sker en gång per uppdrag, eftersom bossen alltid är sista vågen.
      const boss = e.boss && B.units.find((u) => u.side === 'm' && u.boss);
      if (boss) {
        const land = t + 0.15 + DROP, f = F(boss), hw = Math.round(monSize(boss.type).w / 2);
        at(t, () => play('arrow', 0.4, 0.5));
        at(land, () => { Vs.shake = 0.3; play('hit', 0.9, 0.45); play('fail', 0.6); Vs.banner = { s: L(MONSTERS[boss.type].n), sub: L(['The boss has the chest!', 'Bossen har kistan!']), t: 0, boss: true, d: ENTRE - 0.15 - DROP }; });
        FX(land, { k: 'shock', x: f[0], y: f[1] + 1, ton: 'dust', d: 0.5, r: hw + 26 });
        FX(land, { k: 'dust', x: f[0] - hw, y: f[1], ton: 'dust', d: 0.45, dir: -1 }); FX(land, { k: 'dust', x: f[0] + hw, y: f[1], ton: 'dust', d: 0.45 });
        FX(land + 0.05, { k: 'smokepuff', x: f[0] - hw * 0.5, y: f[1] - 3, ton: 'dust', d: 0.5, r: 8 }); FX(land + 0.05, { k: 'smokepuff', x: f[0] + hw * 0.5, y: f[1] - 3, ton: 'dust', d: 0.5, r: 8 });
      }
      t += boss ? ENTRE : 1.3;   // bannern först, sedan går monstren in från vänster (rapporten a1)
    } else if (e.e === 'win' || e.e === 'lose' || e.e === 'flee') {
      if (e.e === 'flee') {   // gruppen vänder och springer ut till höger med damm efter sig, sedan kommer «Ni flydde» (rapporten a106)
        B.units.filter((u) => u.side === 'h' && !u.ko).sort((a, b) => F(b)[0] - F(a)[0]).forEach((u, i) => {
          const vu = Vs.u[u.id], f = F(u), t0 = t + 0.1 + i * 0.09;
          ps(vu, t, 5, { flip: true }); ps(vu, t0, 9, { run: true, flip: true }); mv(vu, t0, 0.5, w - f[0] + 36, 0, { e: 2 });
          FX(t0, { k: 'dust', x: f[0] - 5, y: f[1], ton: 'dust', d: 0.35, dir: -1 }); FX(t0 + 0.2, { k: 'dust', x: f[0] + 16, y: f[1], ton: 'dust', d: 0.35, dir: -1 }); FX(t0 + 0.34, { k: 'dust', x: f[0] + 44, y: f[1], ton: 'dust', d: 0.35, dir: -1 });
          at(t0, () => play('arrow', 0.35, 0.7 + i * 0.1));
        });
        t += 0.55;
      }
      t += 0.45;
      at(t, () => {
        Vs.end = e.e; Vs.endT = 0; play(e.e === 'win' ? 'success' : 'fail', 0.8);
        // bosskistan faller ner där bossen stod (Carl 18 dec: «en boss i slutet så man får kistan»)
        const bu = e.e === 'win' && B.units.find((u) => u.side === 'm' && u.boss);
        if (bu) Vs.chest = chestAt(feet(B, bu, w), w);
      });
    }
  });
  Vs.busy = Math.max(Vs.busy, t + 0.2, end + 0.05);
  // statistik och dagens uppgifter från det som hände
  if (actor?.side === 'h') {
    const a = evs.find((e) => e.e === 'act');
    if (a?.k === 'limit') bumpDaily('limit2');
    const weak = evs.filter((e) => e.e === 'dmg' && e.weak).length; if (weak) bumpDaily('weak3', weak);
    const heals = evs.filter((e) => e.e === 'heal').length; if (heals) bumpDaily('heal5', heals);
  }
}
const SPECIAL_N = {
  charge: ['Charge', 'Rusning'], steal: ['Snatch', 'Ryck'], sting: ['Sting', 'Stick'], roots: ['Grasping Roots', 'Gripande rötter'], tongue: ['Tongue Lash', 'Tungsnärt'],
  flame: ['Flame', 'Låga'], spores: ['Sleepy Spores', 'Sömnsporer'], chill: ['Chill', 'Köld'], venom: ['Venom Spray', 'Giftregn'], dive: ['Dive', 'Störtdyk'], zap: ['Zap', 'Stöt'],
  ink: ['Ink Cloud', 'Bläckmoln'], breath: ['Fire Breath', 'Eldande'], beam: ['Sky Beam', 'Himlastråle'],
};
const specialName = (k) => L(SPECIAL_N[k] || ['Attack', 'Anfall']);

// ======================================================================= RITNINGEN
// Buffarna (rapporten a107): en liten ikon per buff ovanför figuren. Den stora auran visas bara en kort stund när
// buffen sätts på, så att hjältarna syns under hymner och rop. Det som ändrar vad figuren gör syns hela tiden.
const AURA_KEEP = new Set(['sleep', 'stun', 'poison', 'guard', 'shadow']), AURA_T = 1.4;
const auraOn = (vu, b) => AURA_KEEP.has(b) || (vu.bf && G.t - vu.bf[b] < AURA_T && G.t >= vu.bf[b]);
function buffRow(c, vu, x, y, mid, skip) {
  const ks = Object.keys(vu.bv).filter((b) => b !== skip); let i = 0;
  if (mid) x -= Math.floor((ks.length * BUFF_W - 1) / 2);
  for (const b of ks) if (buffIcon(c, b, x + i * BUFF_W, y)) i++;
  return i;
}
// ---------- genombrotten: scenen mörknar, hjältens bild glider in i klassens färg, sedan det stora numret ----------
// Ingen zoom: pixelstilen tillåter bara heltalsförstoring. Själva numret koreograferas i playEvents (limit).
const LIM_TON = { aegis: 'gold', starfall: 'dark', sanctuary: 'holy', flurry: 'dark', storm: 'heal', quake: 'blood', anthem: 'water', brew: 'acid', leviathan: 'water', eclipse: 'shade', barrage: 'brass' };
const LIM_RGB = { aegis: '255,214,90', starfall: '196,160,255', sanctuary: '255,248,236', flurry: '150,110,200', storm: '160,230,120', quake: '255,120,90', anthem: '140,200,255', brew: '190,236,90', leviathan: '110,196,228', eclipse: '150,130,220', barrage: '240,196,96' };
const limEnv = (L0) => Math.min(1, L0.t / 0.15) * Math.min(1, Math.max(0, (L0.d - L0.t) / 0.3));
const limFlash = (id, f) => `rgba(${LIM_RGB[id] || '255,248,236'},${Math.min(0.7, f * 2.4).toFixed(2)})`;
const HS = { w: 22, h: 40 };   // hjältens storlek, för auror

// pekande pil över ett mål
function arrow(c, x, y) {
  const b = Math.round(Math.sin(G.t * 8) * 2);
  rect(c, x - 3, y - 8 + b, 7, 3, PAL.kontur); rect(c, x - 2, y - 5 + b, 5, 2, PAL.kontur); rect(c, x - 1, y - 3 + b, 3, 2, PAL.kontur);
  rect(c, x - 2, y - 7 + b, 5, 1, PAL.gul1); rect(c, x - 1, y - 5 + b, 3, 1, PAL.gul1); rect(c, x, y - 3 + b, 1, 1, PAL.gul1);
}

SCR.battle = (c, dt) => drawBattle(c, dt);
export function drawBattle(c, dt) {
  const B = S.battle || DONE?.B;
  if (!B) { G.go('guild'); return; }
  const x = V.cx, w = V.cw, Vs = vis(B);
  rect(c, 0, 0, V.W, V.H, '#1e1a2e');
  // ---------- tiden: spela upp kön, låt monster agera, auto ----------
  if (Vs.stop > 0) { Vs.stop -= dt; dt = 0; }   // träffpausen: allt står still ett ögonblick när ett slag tar
  Vs.t += dt;
  Vs.q.sort((a, b) => a.t - b.t);
  while (Vs.q.length && Vs.q[0].t <= Vs.t) Vs.q.shift().fn();
  Vs.busy = Math.max(0, Vs.busy - dt);
  for (const k in Vs.u) {
    const vu = Vs.u[k]; if (vu.fallT != null) vu.fallT += dt; if (vu.hurt > 0) vu.hurt -= dt; if (vu.glow > 0) vu.glow -= dt; if (vu.appear > 0) { vu.appear = Math.max(0, vu.appear - dt * 2); vu.a = 1 - vu.appear; } if (vu.delay > 0) vu.delay -= dt; else if (vu.drop > 0) vu.drop = Math.max(0, vu.drop - dt / DROP); else if (vu.enter > 0) vu.enter = Math.max(0, vu.enter - dt / 0.6); vu.lt = (vu.lt || 0) + dt;
    if (vu.tw) {   // förflyttning: e 0 jämn, 1 bromsar in, 2 tar fart; hop = båge i luften
      const m = vu.tw; m.t += dt; const q = Math.min(1, m.t / m.d), e = m.e === 0 ? q : m.e === 2 ? q * q : 1 - (1 - q) * (1 - q);
      vu.ox = m.x0 + (m.x1 - m.x0) * e; vu.oy = m.y0 + (m.y1 - m.y0) * e; vu.lift = m.l0 + (m.l1 - m.l0) * e; vu.hop = m.hop ? Math.sin(q * PI) * m.hop : 0; if (q >= 1) vu.tw = null;
    }
    if (vu.ghost || vu.trail) {   // efterbilder när någon rusar
      vu.gt = (vu.gt || 0) + dt;
      if (vu.gt >= 0.03) { vu.gt = 0; const tr = vu.trail || (vu.trail = []); if (vu.ghost) tr.push([Math.round(vu.ox), Math.round(vu.oy), Math.round((vu.hop || 0) + (vu.lift || 0))]); if (!vu.ghost || tr.length > 4) tr.shift(); if (!tr.length) vu.trail = null; }
    }
  }
  Vs.fx = Vs.fx.filter((f) => (f.t += dt) < (f.d || 0.6));
  Vs.nums = Vs.nums.filter((n) => (n.t += dt) < 1.1);
  if (Vs.banner) { Vs.banner.t += dt; if (Vs.banner.t > (Vs.banner.d || 1.4)) Vs.banner = null; }
  if (Vs.dim) { Vs.dim.t += dt; if (Vs.dim.t > Vs.dim.d) Vs.dim = null; }
  if (Vs.label) { Vs.label.t += dt; if (Vs.label.t > 1.0) Vs.label = null; }
  if (Vs.shake > 0) Vs.shake -= dt;
  if (Vs.flash > 0) Vs.flash -= dt;
  if (Vs.lim && (Vs.lim.t += dt) > Vs.lim.d) Vs.lim = null;
  if (Vs.wait > 0) Vs.wait -= dt;
  const cur = current(B);
  const idle = !Vs.busy && !Vs.q.length && Vs.wait <= 0 && !B.over;
  // mellan handlingarna stäms de synliga buffarna av mot motorn (försvar som släpper, sömn som bryts av ett slag)
  if (!Vs.busy && !Vs.q.length) for (const u of B.units) { const vu = Vs.u[u.id]; if (!vu || vu.ko) continue; for (const b in vu.bv) if (!u.b[b]) delete vu.bv[b]; for (const b in u.b) vu.bv[b] = 1; }
  if (idle && cur?.side === 'm') { const snap = B.units.slice(); playEvents(B, monsterAct(B), w, snap); Vs.wait = 0.25; persist(); }
  else if (idle && cur?.side === 'h' && Vs.auto && !Vs.pick && !Vs.skillOpen) { doCmd(B, autoCmd(B), w); }
  if (Vs.end) Vs.endT = (Vs.endT || 0) + dt;

  // ---------- rubrik ----------
  let y = V.top + 2;
  text(c, fit(qTitle(B.q), w - 108), x + 6, y + 5, { color: PAL.pap0 });
  text(c, L(REGIONS[B.q.r].name) + ' · ' + waveTxt(B), x + 6, y + 16, { color: PAL.kri1 });
  if (Vs.chest?.e) {   // guldräknaren: räknar upp när mynten från kistan kommer fram, och studsar till (rapporten a104)
    const ch = Vs.chest, s = fmtN(Math.round(ch.g0 + (ch.g1 - ch.g0) * ch.got / COINS)), bump = G.t - (ch.bump ?? -9) < 0.09 ? -2 : 0, tw = textW(s);
    A.icon(c, 'coin', x + w - 8 - tw - 18, y + 6 + bump); text(c, s, x + w - 6 - tw, y + 10 + bump, { color: bump ? PAL.vit : PAL.gul0 });
  }
  if (!B.over) {
    // Auto och ⋯ (Fly) är 28 bildpunkter höga (44 pt) med 8 emellan, så att man inte flyr av misstag (rapporten u106)
    const ax = x + w - 60, mx = ax - 8 - TAP;
    button(c, ax, y + 1, 56, TAP, L(['Auto', 'Auto']), () => setAuto(Vs, !Vs.auto), { kind: Vs.auto ? 'go' : 'dark', icon: 'sword' });
    button(c, mx, y + 1, TAP, TAP, '…', () => G.show('flee'), { kind: 'dark' });
    G.rects.auto = { x: ax, y: y + 1, w: 56, h: TAP };
    G.rects.more = { x: mx, y: y + 1, w: TAP, h: TAP };
    if (Vs.tipAuto && !Vs.auto && Math.floor(G.t * 3) % 2) { rect(c, ax - 2, y - 1, 60, 1, PAL.gul0); rect(c, ax - 2, y + TAP + 1, 60, 1, PAL.gul0); rect(c, ax - 2, y - 1, 1, TAP + 3, PAL.gul0); rect(c, ax + 57, y - 1, 1, TAP + 3, PAL.gul0); }
  }
  y += TAP + 4;
  // ---------- turordningen ----------
  const nxt = L(['Next', 'Tur']), lw = Math.min(64, Math.max(34, textW(nxt) + 10));   // etiketten får plats på alla språk
  const ord = B.over ? [] : order(B, Math.floor((w - lw - 6) / 22));
  text(c, nxt, x + 6, y + 5, { color: PAL.sten1 });
  // raden glider ett steg åt vänster när turen går vidare, och den som föll tonas bort (rapporten a5)
  const O = Vs.ord || (Vs.ord = { list: ord, off: 0, gone: [] });
  if (O.list.join() !== ord.join()) {
    const n = Math.min(O.list.length, ord.length);
    if (n > 1 && O.list.slice(1, n).join() === ord.slice(0, n - 1).join()) { O.off = 22; O.gone.push({ id: O.list[0], i: 0, t: 0, slide: true }); }
    else O.list.forEach((id, i) => { if (!ord.includes(id) && unit(B, id)) O.gone.push({ id, i, t: 0 }); });
    O.list = ord;
  }
  O.off = Math.max(0, O.off - dt * 22 / 0.22);
  O.gone = O.gone.filter((g) => (g.t += dt) < 0.3);
  const cell = (u, bx, hi, a = 1) => {
    c.save(); c.globalAlpha = a;
    rect(c, bx - 1, y - 1, 22, 22, hi ? PAL.gul1 : PAL.kontur);
    rect(c, bx, y, 20, 20, u.side === 'h' ? PAL.kri3 : PAL.rod3);
    if (u.side === 'h') portrait(c, u, bx, y + 1);
    else {   // de stora monstren visar ansiktet (MON.face), de små hela figuren
      const im = monSpr(u.type, 0), s = monSize(u.type), fc = MON[u.type]?.face; c.beginPath(); c.rect(bx, y, 20, 20); c.clip();
      if (fc) c.drawImage(im, Math.round(bx + 10 - fc[0] - 2), Math.round(y + 10 - fc[1] - 2));
      else c.drawImage(im, Math.round(bx + 10 - s.w / 2), Math.round(y + 1 - Math.max(0, (s.h - 22) * 0.15)));
    }
    c.restore();
  };
  c.save(); c.beginPath(); c.rect(x + lw - 1, y - 1, w - lw - 2, 22); c.clip();
  ord.forEach((id, i) => cell(unit(B, id), x + lw + i * 22 + Math.round(O.off), i === 0 && O.off < 4));
  for (const g of O.gone) { const u = unit(B, g.id); if (u) cell(u, x + lw + g.i * 22 - (g.slide ? Math.round(22 - O.off) : 0), g.slide, Math.max(0, 1 - g.t / 0.3)); }
  c.restore();
  y += 26;
  // ---------- scenen ----------
  // stridspanelen ligger längst ner och scenen fyller allt ovanför den, så att ingen tom yta blir kvar (Carl 17 dec)
  const nH = B.units.filter((u) => u.side === 'h').length;
  const PH = panelH(nH) + (Vs.strip ? STRIP : 0), pTop = Math.max(y + SH + 2, V.H - V.bot - PH - 2);
  const extra = pTop - 2 - y - SH;
  const top0 = y, sy = y, sh = Vs.shake > 0 ? Math.round(Math.sin(G.t * 70) * 2) : 0;
  SC.h = SH + extra; SC.gy = Math.round(Math.min(SC.h * 0.42, 112));
  c.save(); c.beginPath(); c.rect(x, top0, w, SH + extra); c.clip();
  drawLand(c, x + sh, sy, w, B.q.r, SC.h);
  if (Vs.dim) { const k = Vs.dim.t / Vs.dim.d, a = k < 0.1 ? 0.2 : k < 0.2 ? 0.4 : k < 0.8 ? 0.55 : k < 0.9 ? 0.4 : 0.2; rect(c, x, top0, w, SH + extra, `rgba(20,14,34,${a})`); }
  if (Vs.lim) rect(c, x, top0, w, SH + extra, `rgba(26,16,34,${(0.6 * limEnv(Vs.lim)).toFixed(2)})`);   // scenen mörknar, figurerna lyser
  const ENV = { top: top0, w, h: SC.h };
  G.toastY = top0 + 21;   // prestationer och dagens uppgifter visas under turordningen och färdighetens namn (rapporten a109)
  if (window.__tl) window.__tl.scene = { top: top0, bot: pTop - 2 };   // för proven: var scenen ligger
  for (const e of Vs.fx) if (e.under) drawFx(c, e, x + sh, sy, ENV);   // cirklar och sprickor ligger på marken, under figurerna
  // allt sorteras efter fötterna (där figuren står just nu) så att de främre ritas över de bakre
  const ents = B.units.filter((u) => Vs.u[u.id] && !(u.side === 'm' && Vs.u[u.id].ko)).map((u) => ({ u, f: feet(B, u, w) }));
  if (Vs.old) for (const u of Vs.old.list) if (Vs.u[u.id] && !Vs.u[u.id].ko) ents.push({ u, f: feet(Vs.old.B, u, w) });
  const list = ents.map((e) => ({ ...e, z: e.f[1] + (Vs.u[e.u.id].oy || 0) })).sort((a, b) => a.z - b.z);
  const pickList = Vs.pick ? Vs.pick.list : [];
  const limT = Vs.lim ? TON[LIM_TON[Vs.lim.id]] || TON.gold : null;
  if (Vs.lim && Vs.lim.t < 0.9) { const me = list.find((e) => e.u.id === Vs.lim.u); if (me) powerRing(c, me.f[0] + x + sh, me.f[1] + sy, Vs.lim.t, limT); }
  for (const { u, f } of list) {
    const vu = Vs.u[u.id], bt = G.t + u.slot * 0.7;
    let [fx, fy] = f; fx += x + sh; fy += sy;
    const dx = Math.round(vu.ox || 0), dy = Math.round(vu.oy || 0), up = Math.round((vu.hop || 0) + (vu.lift || 0));
    const white = vu.hurt > 0.24 || vu.glow > 0, flick = vu.hurt > 0 && !white && Math.floor(G.t * 20) % 2 === 1;
    if (u.side === 'h') {
      const won = Vs.end === 'win';
      const mine = u.id === B.cur && !B.over && !Vs.busy && !vu.ko;
      if (mine) { const g = Math.floor(G.t * 4) % 2 ? PAL.gul0 : PAL.gul1; rect(c, fx - 10, fy - 3, 20, 1, PAL.kontur); rect(c, fx - 10, fy - 2, 20, 1, g); rect(c, fx - 13, fy - 1, 26, 3, g); rect(c, fx - 10, fy + 2, 20, 1, g); rect(c, fx - 10, fy + 3, 20, 1, PAL.kontur); }
      const hx = fx + dx, hy = fy + dy;
      shadow(c, hx, hy, up > 10 ? 6 : 9, 2);
      if (vu.ko) {   // sex bildrutor: träffad, knäna viker sig, på knä, sjunker ihop, slår i marken, ligger (rapporten a105)
        const ft = vu.fallT ?? 9, fr = Math.floor(ft / FALL), red = ft < 0.5 && Math.floor(ft / 0.06) % 2 === 0;
        if (fr < 4) { const o = { pose: [5, 31, 32, 33][fr] }; drawHeroAt(c, u, fx + fr, fy, o); if (red) drawHeroAt(c, u, fx + fr, fy, { ...o, tint: '#e8604c', alpha: 0.55 }); }
        else { drawHeroAt(c, u, fx, fy - (fr === 4 ? 2 : 0), { ko: true, alpha: fr === 4 ? 1 : 0.85 }); if (red) drawHeroAt(c, u, fx, fy - (fr === 4 ? 2 : 0), { ko: true, tint: '#e8604c', alpha: 0.45 }); }
      }
      else {
        for (const b in vu.bv) if (auraOn(vu, b)) auraBack(c, b, hx, hy - up, HS, bt);
        const pose = won ? 8 : vu.run ? (Math.floor((vu.lt || 0) * 13) % 2 ? 10 : 9) : vu.hurt > 0 ? 5 : vu.pose || (vu.bv.guard ? 7 : 0);
        const step = pose === 0 && u.id === B.cur && !B.over ? Math.round(Math.sin(G.t * 6)) : 0;
        const jump = won ? Math.abs(Math.round(Math.sin(G.t * 8 + u.slot) * 3)) : 0, kb = vu.hurt > 0 && !vu.run ? Math.round(4 * vu.hurt / 0.3) : 0;
        if (vu.trail) vu.trail.forEach(([tx, ty, tu], i) => drawHeroAt(c, u, fx + tx, fy + ty - tu, { pose, flip: vu.flip, tint: limT ? limT[2] : true, alpha: 0.2 + i * 0.1 }));
        if (vu.bv.haste && auraOn(vu, 'haste') && !vu.run && !won) { drawHeroAt(c, u, hx + 9, hy - up, { pose, flip: vu.flip, alpha: 0.16 }); drawHeroAt(c, u, hx + 5, hy - up, { pose, flip: vu.flip, alpha: 0.3 }); }
        if (!vu.hide) drawHeroAt(c, u, hx + kb, hy - up - jump + step, { pose, flip: vu.flip, blink: Math.floor(G.t * 0.7 + u.slot) % 7 === 0, tint: white ? true : undefined, alpha: vu.bv.shadow && !vu.pose && !won ? 0.55 : undefined });
        if (flick && !vu.hide) drawHeroAt(c, u, hx + kb, hy - up - jump + step, { pose, flip: vu.flip, tint: true, alpha: 0.4 });
        for (const b in vu.bv) if (auraOn(vu, b)) auraFront(c, b, hx, hy - up, HS, bt);
        buffRow(c, vu, hx, hy - up - 51, true);
        if (won) drawFx(c, { k: 'twinkle', x: hx, y: hy - 22, t: (Vs.endT || 0) + u.slot * 0.37, d: 99, ton: 'gold' }, 0, 0, ENV);
      }
      if (mine) { const ny = fy - 57 + Math.round(Math.sin(G.t * 6) * 1.5); for (let k = 0; k < 4; k++) { rect(c, fx - 4 + k, ny + k, 9 - k * 2, 1, PAL.gul0); rect(c, fx - 5 + k, ny + k, 1, 1, PAL.kontur); rect(c, fx + 4 - k, ny + k, 1, 1, PAL.kontur); } rect(c, fx - 5, ny - 1, 11, 1, PAL.kontur); }
      if (pickList.includes(u.id)) { arrow(c, fx, fy - 52); hit(fx - 14, fy - 50, 28, 52, () => pickTarget(B, u.id, w)); G.rects['tgt' + pickList.indexOf(u.id)] = { x: fx - 14, y: fy - 50, w: 28, h: 52 }; }
    } else {
      if (vu.wait || vu.delay > 0) continue;
      fx -= Math.round((vu.enter || 0) ** 2 * 90);   // går in från vänster
      const s = monSize(u.type), fly = monFly(u.type) ? 12 + Math.round(Math.sin(G.t * 4 + u.slot) * 2) : 0;
      const bx0 = fx + dx, by0 = fy + dy, kb = vu.hurt > 0 ? Math.round(5 * vu.hurt / 0.3) : 0;
      const fall = vu.drop > 0 ? Math.round((1 - (1 - vu.drop) ** 2) * (by0 - top0 + 12)) : 0;   // bossen faller in uppifrån, allt fortare
      shadow(c, bx0, by0, Math.max(5, s.w / 3), Math.max(1, Math.round(s.w / 16)));
      const im = monSpr(u.type, Math.floor(G.t * (vu.enter > 0 || vu.tw ? 9 : 2.5) + u.slot) % 2);
      const mx = Math.round(bx0 - s.w / 2 - kb), my = Math.round(by0 - s.h + 2 - fly - up) - fall;
      for (const b in vu.bv) if (auraOn(vu, b)) auraBack(c, b, bx0, by0 - fly - up, s, bt);
      c.save();
      if (vu.trail) vu.trail.forEach(([tx, ty, tu], i) => { c.globalAlpha = 0.15 + i * 0.1; c.drawImage(im, Math.round(fx + tx - s.w / 2), Math.round(fy + ty - s.h + 2 - fly - tu)); });
      let a = vu.a ?? 1;
      if (u.type === 'wisp' || u.type === 'bogwraith') a *= 0.9;
      c.globalAlpha = a;
      c.drawImage(white ? tinted(im) : im, mx, my);
      if (flick) { c.globalAlpha = a * 0.45; c.drawImage(tinted(im), mx, my); }   // blinkar ljust efter träffen
      c.restore();
      if (vu.mark && !vu.bv.weak) vu.mark = false;
      for (const b in vu.bv) if (!(b === 'weak' && vu.mark) && auraOn(vu, b)) auraFront(c, b, bx0, by0 - fly - up, s, bt);
      if (vu.mark) markIcon(c, bx0, my - 22, bt);   // jägarmärket sitter kvar så länge fienden är försvagad
      const bw = Math.max(14, Math.min(u.boss ? 60 : 40, s.w - 4)), bx = Math.round(bx0 - bw / 2), by = my - 5;
      rect(c, bx - 1, by, bw + 2, 4, PAL.kontur); rect(c, bx, by + 1, Math.round(bw * Math.max(0, vu.hp) / u.mhp), 2, vu.hp / u.mhp > 0.35 ? PAL.rod1 : PAL.glod1);
      const nb = buffRow(c, vu, bx0, by - 8, true, vu.mark ? 'weak' : null);
      if (u.id === B.cur && !B.over) rect(c, bx0 - 1, by - (nb ? 13 : 10), 3, 3, PAL.rod1);
      if (pickList.includes(u.id)) { arrow(c, fx, my - 6); hit(fx - s.w / 2 - 4, my - 6, s.w + 8, s.h + 10, () => pickTarget(B, u.id, w)); G.rects['tgt' + pickList.indexOf(u.id)] = { x: fx - s.w / 2 - 4, y: my - 6, w: s.w + 8, h: s.h + 10 }; }
    }
  }
  if (Vs.chest && Vs.end === 'win') {
    const ch = Vs.chest, hx = ch.x + x + sh, hy = ch.y + sy;
    drawChest(c, hx, hy, Vs.endT || 0, ch);
    if (ch.open == null && Vs.endT > 0.9 && !G.modal) { hit(hx - 22, hy - 40, 44, 46, () => openChest(B, Vs)); G.rects.chest = { x: hx - 22, y: hy - 40, w: 44, h: 46 }; }
  }
  // effekter
  for (const e of Vs.fx) if (!e.under) drawFx(c, e, x + sh, sy, ENV);
  for (const n of Vs.nums) {
    if (n.t < 0) continue;
    const yy = sy + n.y - Math.min(1, n.t * 3) * 10 - n.t * 4;
    text(c, n.s, x + sh + n.x, yy, { align: 'c', color: n.col, outline: PAL.kontur, scale: n.big ? 2 : 1 });
    if (n.sub) text(c, n.sub, x + sh + n.x, yy - 10, { align: 'c', color: PAL.gul0, outline: PAL.kontur });
  }
  if (Vs.flash > 0) rect(c, x, top0, w, SH + extra, Vs.lim ? limFlash(Vs.lim.id, Vs.flash) : `rgba(255,248,236,${Math.min(0.8, Vs.flash * 1.2).toFixed(2)})`);
  if (Vs.lim) { const me = list.find((e) => e.u.id === Vs.lim.u); if (me) cutIn(c, x, top0 + 22, w, Vs.lim.t, limT, me.u, L(LIMITS[Vs.lim.id].n)); }
  // namnet på det som görs
  if (Vs.label) { const s = Vs.label.s, bw = textW(s) + 14, ly = Math.max(top0 + 3, sy + 6 - Math.min(extra, 30)); panel(c, x + w / 2 - bw / 2, ly, bw, 15, Vs.label.lim ? 'gold' : Vs.label.side === 'm' ? 'dark' : 'teal'); text(c, s, x + w / 2, ly + 3, { align: 'c', color: Vs.label.lim ? PAL.ink : Vs.label.side === 'm' ? PAL.rod0 : PAL.ink }); }
  if (Vs.banner && Vs.banner.sub) {   // bossens namnskylt: namnet stort i guld, och under det vad som står på spel
    const s = Vs.banner.s, sub = Vs.banner.sub, sc = textW(s, 2) + 24 <= w - 8 ? 2 : 1, bw = Math.min(w - 4, Math.max(textW(s, sc), textW(sub)) + 24), bh = (sc === 2 ? 22 : 13) + LINE + 6, by = sy + 26 + (Vs.banner.t < 0.08 ? -3 : 0);
    frame(c, Math.round(x + w / 2 - bw / 2), by, bw, bh); text(c, s, x + w / 2, by + 5, { align: 'c', color: PAL.gul0, scale: sc, shadow: PAL.kontur }); text(c, sub, x + w / 2, by + (sc === 2 ? 24 : 15), { align: 'c', color: PAL.rod0 });
  } else if (Vs.banner) { const s = Vs.banner.s, sc = textW(s, 2) + 20 <= w - 8 ? 2 : 1, bw = textW(s, sc) + 20; panel(c, x + w / 2 - bw / 2, sy + 30, bw, 24, Vs.banner.boss ? 'dark' : 'pap'); text(c, s, x + w / 2, sy + (sc === 2 ? 34 : 38), { align: 'c', color: Vs.banner.boss ? PAL.rod0 : PAL.ink, scale: sc }); }
  if (Vs.end && Vs.endT > 0.2) {
    const s = Vs.end === 'win' ? (B.score != null && B.q.mode === 'weekly' ? L(['Time is up!', 'Tiden är ute!']) : L(['Victory!', 'Seger!'])) : Vs.end === 'lose' ? L(['Defeated…', 'Besegrade…']) : L(['You ran away', 'Ni flydde']);
    const bw = textW(s, 2) + 24; panel(c, x + w / 2 - bw / 2, sy + 40, bw, 26, Vs.end === 'win' ? 'gold' : 'dark'); text(c, s, x + w / 2, sy + 45, { align: 'c', color: Vs.end === 'win' ? PAL.ink : PAL.rod0, scale: 2 });
  }
  c.restore();
  // förklaringen till genombrottet syns ovanför panelen
  if (Vs.msg && G.t - Vs.msgT < 2.5) { const ls = wrap(Vs.msg, w - 16); ls.forEach((s, i) => text(c, s, x + w / 2, pTop - 4 - (ls.length - i) * LINE, { align: 'c', color: PAL.gul0, outline: PAL.kontur })); }
  drawPanel(c, B, Vs, cur, x, pTop, w, PH, pickList);
  if (Vs.chest?.e && Vs.end === 'win') drawLoot(c, Vs, Vs.chest.x + x, Vs.chest.y + sy, x, w, V.top + 2);
}

// ---------- bosskistan (rapporten m103, a104) ----------
// Den faller ner där bossen stod, studsar och står och skakar till tills spelaren trycker på den. Då öppnas locket,
// föremålet flyger upp med sitt namn, mynten flyger till guldräknaren överst, och först sedan kommer Fortsätt.
// DONE = belöningen är utdelad (finishBattle har tömt S.battle) men stridsskärmen står kvar tills Fortsätt.
let DONE = null;
const COINS = 8;
const chestAt = (f, w) => ({ x: Math.max(26, Math.min(w - 26, f[0])), y: f[1], open: null, e: null, got: 0 });
function openChest(B, Vs) {
  const ch = Vs.chest; if (!ch || ch.open != null || DONE) return;
  const e = finishBattle(); if (!e) return;
  DONE = { B, e }; ch.open = Vs.endT || 0; ch.e = e; ch.g1 = S.gold; ch.g0 = S.gold - e.gold; ch.got = 0;
  G.chestScroll?.(ch, e);   // rullen sätter glödens färg (js/rullvy.js)
  Vs.shake = 0.15; Vs.flash = 0.1; play('chest', 0.8);
  Vs.fx.push({ k: 'hit', x: ch.x, y: ch.y - 18, ton: 'gold', big: 1, t: 0, d: 0.36 });
  G.st8('kista_oppnad');
}
// kistan i stridens skala (36×30, hjälten är 26×40): järnbeslaget trä, guldlås, öppen med guldet synligt
const kr5 = (col, o) => ramp(col, 5, { mid: 1, ...o }), kr6 = (col, o) => ramp(col, 6, { mid: 2, ...o });
const K_GOLD = kr6(0xe0b040), K_STEEL = kr6(0x8c96a6), K_IRON = kr5(0x4a5068), K_WOOD = kr5(0x9a6a3c), K_DARK = kr5(0x5a3a2a), K_RED = kr6(0xc8463e), K_TEAL = kr6(0x4f9d9a);
const chests = [];
function bossChest(open) {
  const i = open ? 1 : 0; if (chests[i]) return chests[i];
  const F = Form(36, 30), INK = 0x2a1c26;
  if (open) {
    F.part(); F.rect(3, 1, 30, 13, K_DARK, { l: -0.15, bev: 0.2 });                        // lockets insida, uppfällt
    F.part({ shadow: false }); F.rect(7, 1, 3, 13, K_IRON, { l: 0.1, bev: 0 }); F.rect(26, 1, 3, 13, K_IRON, { l: 0, bev: 0 });
    F.part(); F.ell(17.5, 14, 12.5, 4.2, K_GOLD, { flat: 0.5, dl: 0.1 });                  // guldet
    F.part({ shadow: false }); F.ell(11, 11.6, 3.4, 2.3, K_GOLD, { dl: 0.2 }); F.ell(23, 11.2, 4, 2.6, K_GOLD, { dl: 0.1 }); F.ell(17, 10, 2.8, 2, K_GOLD, { dl: 0.25 });
    F.pxs(0xfff8ec, 10, 10, 21, 10, 25, 13, 14, 13, 17, 9); F.pxs(K_RED[1], 15, 12, 16, 12, 15, 13); F.px(15, 11, K_RED[0]); F.pxs(K_TEAL[1], 27, 12, 28, 12);
  } else {
    F.part(); F.rect(3, 3, 30, 14, K_WOOD, { rund: 'y', dl: -0.16 });                       // välvt lock
    F.part({ shadow: false }); for (const x of [13, 22]) for (let y = 5; y < 16; y++) F.add(x, y, -0.35);
  }
  F.part(); F.rect(3, 16, 30, 13, K_WOOD, { l: 0.15, bev: 0.3 });                           // lådan
  F.part({ shadow: false }); for (let x = 5; x < 31; x++) F.add(x, 22, -0.3);
  F.rect(7, open ? 16 : 3, 3, open ? 13 : 26, K_STEEL, { l: 0.35, bev: 0.2 }); F.rect(26, open ? 16 : 3, 3, open ? 13 : 26, K_STEEL, { l: 0.15, bev: 0.2 });
  F.pxs(K_STEEL[0], 7, 19, 26, 19, 7, 25, 26, 25); F.pxs(K_IRON[3], 9, 27, 28, 27);
  F.part(); F.rect(15, open ? 17 : 12, 6, 8, K_GOLD, { l: 0.45, bev: 0.35 }); F.pxs(INK, 17, open ? 20 : 15, 18, open ? 20 : 15, 17, open ? 21 : 16, 17, open ? 22 : 17);
  return (chests[i] = F.bake().canvas());
}
function drawChest(c, fx, fy, t, ch) {
  const open = ch.open != null, k = open ? t - ch.open : 0;
  const fall = Math.min(1, t / 0.35), bounce = t > 0.35 && t < 0.6 ? Math.round(Math.sin((t - 0.35) / 0.25 * PI) * 5) : 0;
  const wob = !open && t > 0.7 && (t - 0.7) % 1.3 < 0.28 ? Math.round(Math.sin(t * 60)) : 0, pop = open && k < 0.1 ? 2 : 0;
  const cx = Math.round(fx - 18 + wob), cy = Math.round(fy - 28 - (1 - fall) * (1 - fall) * 70 - bounce - pop);
  shadow(c, fx, fy, Math.round(6 + 9 * fall), 2);
  if (open) {   // ljusstrålar bakom kistan
    const g = Math.min(1, k / 0.3);
    c.save(); c.globalAlpha = 0.35 * g;
    for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.3 + Math.sin(G.t * 1.5) * 0.05, L0 = 32 + (i % 2) * 12; for (let s = 8; s < L0; s += 2) rect(c, Math.round(fx + Math.cos(a) * s), Math.round(cy + 8 + Math.sin(a) * s), 2, 2, i % 2 ? PAL.gul1 : PAL.gul0); }
    c.restore();
  }
  blit(c, bossChest(open), cx, cy);
  if (open) {
    for (let i = 0; i < 9; i++) {   // mynt som sprätter upp och faller
      const tt = k * 1.6 - i * 0.05; if (tt < 0 || tt > 1.2) continue;
      const vx = (i - 4) * 11, px = Math.round(fx + vx * tt), py = Math.round(cy + 8 - 56 * tt + 60 * tt * tt);
      rect(c, px - 1, py - 1, 3, 3, PAL.kontur); rect(c, px, py, 1, 1, PAL.gul0); rect(c, px - 1, py, 1, 1, PAL.gul1);
    }
    if (Math.floor(G.t * 6) % 2) { rect(c, cx + 4, cy - 3, 1, 1, PAL.gul0); rect(c, cx + 31, cy + 1, 1, 1, PAL.gul0); rect(c, cx + 18, cy - 6, 1, 1, PAL.vit); }
  } else if (t > 0.9) {   // väntar på ett tryck: pilen pekar och låset blänker
    arrow(c, fx, cy - 3);
    const gl = Math.floor(G.t * 2.5) % 4; if (gl < 2) drawFx(c, { k: 'glint', x: cx + (gl ? 29 : 6), y: cy + (gl ? 6 : 19), t: (G.t * 2.5) % 1 * 0.4, d: 0.4, ton: 'gold' }, 0, 0, null);
  }
}
// det som kommer ur kistan, ovanpå allt: föremålet stiger, snurrar ett varv och visar sitt namn; mynten till räknaren
function drawLoot(c, Vs, sx, sy, x, w, top) {
  const ch = Vs.chest, e = ch.e, k = (Vs.endT || 0) - ch.open, it = e.item && ITEM[e.item];
  const name = it ? L(it.n) : e.potion ? L(['Potion', 'Dryck']) : '';
  if (name && k > 0.12) {
    const q = cl01((k - 0.12) / 0.5), up = 1 - (1 - q) * (1 - q), ix = sx, iy = Math.round(sy - 30 - up * 40 + (q >= 1 ? Math.sin(G.t * 3) * 1.5 : 0));
    drawFx(c, { k: 'lootglow', x: ix, y: iy, t: k - 0.12, d: 99, ton: ch.ton || 'gold', lvl: ch.lvl | 0 }, 0, 0, null);
    spinIcon(c, it ? A.itemIcon(it) : 'potion', ix, iy, q < 1 ? q : 1);
    if (q >= 1) { const tw = textW(name), tx = Math.round(Math.max(x + 4 + tw / 2, Math.min(x + w - 4 - tw / 2, ix))); text(c, name, tx, iy - 22, { align: 'c', color: PAL.gul0, outline: PAL.kontur }); }
  }
  if (e.scroll) G.lootScroll?.(c, ch, e.scroll, sx, sy, k, x, w);   // rullen stiger efter föremålet (js/rullvy.js)
  const tx = x + w - 16 - textW(fmtN(ch.g1)), ty = top + 14, x0 = sx, y0 = sy - 22; let got = 0;   // mynten landar på räknarens mynt
  for (let i = 0; i < COINS; i++) {
    const kk = (k - 0.35 - i * 0.07) / 0.55; if (kk >= 1) { got++; continue; } if (kk <= 0) continue;
    const s = kk * kk * (3 - 2 * kk);
    A.icon(c, 'coin', Math.round(x0 - 8 + ((i % 3) - 1) * 6 * (1 - s) + (tx - x0) * s), Math.round(y0 - 8 + (ty - y0) * s - Math.sin(kk * PI) * 34));
  }
  if (got > ch.got) { ch.got = got; ch.bump = G.t; play('coins', 0.25, 1 + got * 0.05); }
}
// en ikon som snurrar ett varv kring sin lodräta axel: kolumner faller bort (ingen omskalning av bildpunkterna)
const iconIm = {};
function spinIcon(c, name, cx, cy, q) {
  let im = iconIm[name];
  if (!im) { im = iconIm[name] = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }); A.icon(im.getContext('2d'), name, 0, 0); }
  const cs = Math.cos(q * PI * 2), wd = Math.max(1, Math.round(Math.abs(cs) * 16)), flip = cs < 0;
  for (let i = 0; i < wd; i++) { const sx = Math.min(15, Math.floor((i + 0.5) * 16 / wd)); c.drawImage(im, flip ? 15 - sx : sx, 0, 1, 16, Math.round(cx - wd / 2) + i, Math.round(cy - 8), 1, 16); }
}

// ======================================================================= STRIDSPANELEN
// En ram längst ner: överst alla hjältar med liv, magi och genombrott, under det den som har turen (byst) och kommandona.
// TAP = 28 bildpunkter = 44 pt på telefonen: minsta höjden på det man trycker på i striden (rapporten u106)
const ROW = 20, TAP = 28, CMD_H = 104, STRIP = 2 * LINE + 5;
const panelH = (n) => 10 + n * ROW + 4 + CMD_H;
function setAuto(Vs, on) { Vs.auto = !!on; Vs.tipAuto = false; S.seen.autoOn = Vs.auto ? 1 : 0; Vs.pick = null; Vs.skillOpen = false; persist(); G.st8(Vs.auto ? 'auto_pa' : 'auto_av'); }
// vågmätaren: en bricka per svärm, sedan bossens ansikte och kistan. Det som är klart är guld, där man är blinkar.
// vågens namn: i tornet räknas våningar, mot veckans boss turerna som är kvar (js/torn.js)
const waveTxt = (B, n = B.wave + 1) => (B.q.mode === 'tower' ? L(['Floor {0}', 'Våning {0}'], (B.q.from || 1) + n - 1) : B.q.mode === 'weekly' ? L(['{0} turns left', '{0} turer kvar'], Math.max(0, (B.q.turns | 0) - B.turns)) : L(['Wave {0}/{1}', 'Våg {0}/{1}'], n, B.waves.length));
function waveMeter(c, B, x, y, w) {
  if (B.q.mode === 'tower' && B.waves.length > 5) { const k = B.waves.length - 5; B = { ...B, waves: B.waves.slice(k), wave: B.wave - k }; }   // tornet: de fem våningarna fram till nästa kista
  const n = B.waves.length, bt = B.waves[n - 1][0], isBoss = BOSS.includes(bt), sw = isBoss ? n - 1 : n;
  const endW = (isBoss ? 22 : 0) + 4 + 22, step = sw > 0 ? Math.max(6, Math.min(16, Math.floor((w - endW) / sw))) : 0, blink = Math.floor(G.t * 4) % 2;
  const cy = y + 10;
  rect(c, x + 3, cy, sw * step + (isBoss ? 14 : 4), 1, PAL.nat4); rect(c, x + 3, cy + 1, sw * step + (isBoss ? 14 : 4), 1, PAL.kontur);
  const done = Math.min(sw, B.over === 'win' ? n : B.wave);
  if (done > 0) rect(c, x + 3, cy, Math.min(done, sw) * step, 1, PAL.gul1);
  for (let i = 0; i < sw; i++) {
    const px = x + i * step + 3, on = i < B.wave || B.over === 'win', now = i === B.wave && !B.over;
    rect(c, px - 3, cy - 2, 7, 5, PAL.kontur); rect(c, px - 2, cy - 3, 5, 7, PAL.kontur);
    rect(c, px - 2, cy - 2, 5, 5, on ? PAL.gul2 : now ? (blink ? PAL.gul0 : PAL.glod1) : PAL.sten2); rect(c, px - 1, cy - 1, 3, 3, on ? PAL.gul1 : now ? (blink ? PAL.vit : PAL.gul0) : PAL.nat3);
    if (on || now) rect(c, px - 1, cy - 1, 1, 1, PAL.gul0);
  }
  let ex = x + sw * step + 2;
  if (isBoss) {   // bossens ansikte i röd ram (guld när den är framme)
    const now = B.wave === n - 1 && !B.over, im = monSpr(bt, 0), s = monSize(bt), fc = MON[bt]?.face || [s.w / 2 - 2, s.h / 2 - 2];
    rect(c, ex - 1, y - 1, 22, 22, now ? (blink ? PAL.gul0 : PAL.gul2) : B.over === 'win' ? PAL.gul2 : PAL.kontur); rect(c, ex, y, 20, 20, B.over === 'win' ? PAL.nat3 : PAL.rod3);
    c.save(); c.beginPath(); c.rect(ex, y, 20, 20); c.clip(); if (B.over === 'win') c.globalAlpha = 0.4; c.drawImage(im, Math.round(ex + 10 - fc[0] - 2), Math.round(y + 10 - fc[1] - 2)); c.restore();
    ex += 24;
  }
  blit(c, A.chestSpr(false), ex, y + 2);
}
const bossOf = (B) => { const t = B.waves[B.waves.length - 1][0]; return BOSS.includes(t) ? t : ''; };
// det som står på remsan längst ner i panelen just nu ('' = tom)
function stripText(B, Vs) {
  if (B.over) return '';
  if (B.tut) return (S.seen.guide | 0) === 4 ? L(['Keep fighting until the monsters are gone. Tip: Auto lets the party fight on its own.', 'Slåss tills monstren är borta. Tips: Auto låter gruppen slåss själv.']) : '';
  if (Vs.tipAuto && !Vs.auto) return L(['Long quest: tap Auto and the party fights on its own.', 'Långt uppdrag: tryck Auto så slåss gruppen själv.']);
  return '';
}
function drawPanel(c, B, Vs, cur, x, y, w, ph, pickList) {
  panel(c, x + 2, y, w - 4, ph, 'wood');
  const x0 = x + 7, iw = w - 14;
  if (Vs.strip) {
    const sy = y + ph - STRIP - 3, ls = wrap(stripText(B, Vs), iw - 4).slice(0, 2);
    rect(c, x0, sy, iw, 1, PAL.nat4); rect(c, x0, sy + 1, iw, 1, PAL.gul3);
    ls.forEach((s, i) => text(c, s, x + w / 2, sy + 4 + (ls.length === 1 ? 5 : 0) + i * LINE, { align: 'c', color: PAL.gul0 }));
  }
  // ---------- hjältarna ----------
  const hs = B.units.filter((u) => u.side === 'h');
  hs.forEach((u, i) => {
    const vu = Vs.u[u.id], me = u.id === B.cur && !B.over, ry = y + 5 + i * ROW;
    if (me) { rect(c, x0 - 2, ry - 1, iw + 4, ROW, PAL.gul2); rect(c, x0 - 1, ry, iw + 2, ROW - 2, PAL.nat1); }
    rect(c, x0, ry, 20, 18, vu.ko ? PAL.plum1 : PAL.nat3);
    if (vu.ko) { c.save(); c.globalAlpha = 0.45; portrait(c, u, x0, ry); c.restore(); } else portrait(c, u, x0, ry);
    text(c, fit(u.name, 58), x0 + 24, ry + 1, { color: vu.ko ? PAL.sten2 : me ? PAL.gul0 : PAL.vit });
    text(c, vu.ko ? L(['Fallen', 'Fallen']) : L(['Lv {0}', 'Nv {0}'], u.lvl), x0 + 24, ry + 10, { color: vu.ko ? PAL.rod0 : PAL.vit2 });
    if (!vu.ko) buffRow(c, vu, x0 + 58, ry + 10, false);
    // liv (grönt), magi (blått) och genombrottet (guld, blinkar när det är fullt)
    const bx = x0 + 86, bw = iw - 86 - 20, half = Math.floor((bw - 18) / 2);
    meter(c, bx, ry + 2, bw, 6, vu.hp / u.mhp, vu.hp / u.mhp > 0.35 ? 'gras' : 'rod');
    text(c, `${Math.max(0, Math.round(vu.hp))}`, bx + bw + 3, ry + 1, { color: vu.ko ? PAL.sten2 : PAL.vit });
    meter(c, bx, ry + 11, half, 5, u.mmp ? u.mp / u.mmp : 0, 'vat');
    text(c, `${u.mp}`, bx + half + 2, ry + 9, { color: PAL.bla0 });
    const full = u.lim >= 100, lx = bx + half + 18, lw = bx + bw - lx;
    meter(c, lx, ry + 11, lw, 5, u.lim / 100, full ? 'rod' : 'gul');
    if (full && Math.floor(G.t * 4) % 2) rect(c, lx - 1, ry + 10, lw + 2, 7, PAL.gul0), meter(c, lx, ry + 11, lw, 5, 1, 'rod');
    if (pickList.includes(u.id)) { arrow(c, x0 + 10, ry + 2); hit(x0 - 2, ry - 1, iw + 4, ROW, () => pickTarget(B, u.id, w)); }
  });
  const cy = y + 5 + hs.length * ROW + 4;
  rect(c, x0, cy - 3, iw, 1, PAL.nat4); rect(c, x0, cy - 2, iw, 1, PAL.gul3);
  // ---------- den som har turen: byst i guldram ----------
  const who = cur && !B.over ? cur : null;
  if (who) { rect(c, x0, cy, 52, 52, PAL.kontur); rect(c, x0 + 1, cy + 1, 50, 50, PAL.gul2); rect(c, x0 + 2, cy + 2, 48, 48, PAL.nat3); }
  if (who?.side === 'h') {
    bust(c, who, x0 + 2, cy + 2, 48);
    text(c, fit(who.name, 54), x0 + 26, cy + 56, { align: 'c', color: PAL.gul0 });
    text(c, L(['Lv {0}', 'Nv {0}'], who.lvl), x0 + 26, cy + 67, { align: 'c', color: PAL.vit2 });
  } else if (who?.side === 'm') {   // monstrets ansikte
    const im = monSpr(who.type, Math.floor(G.t * 2.5) % 2), s = monSize(who.type), fc = MON[who.type]?.face || [s.w / 2 - 2, s.h / 2 - 2];
    c.save(); c.beginPath(); c.rect(x0 + 2, cy + 2, 48, 48); c.clip(); c.drawImage(im, Math.round(x0 + 26 - fc[0] - 2), Math.round(cy + 26 - fc[1] - 2)); c.restore();
  }
  // ---------- kommandona ----------
  const rx = x0 + 57, rw = x0 + iw - rx;
  if (B.over) {
    const ch = Vs.end === 'win' ? Vs.chest : null;
    if (ch && ch.open == null) { if (Vs.endT > 0.9 && Math.floor(G.t * 2.5) % 4) text(c, L(['Tap the chest!', 'Tryck på kistan!']), rx + rw / 2, cy + 46, { align: 'c', color: PAL.gul0 }); return; }
    if (ch && Vs.endT - ch.open < 1.9) return;
    if (Vs.end && Vs.endT > 1.2 && !Vs.busy) { button(c, rx, cy + 40, rw, TAP, L(['Continue', 'Fortsätt']), () => endBattle(B), { kind: 'go' }); G.rects.cont = { x: rx, y: cy + 40, w: rw, h: TAP }; }
    return;
  }
  if (Vs.auto) {   // på Auto: hur långt det är kvar till bossen och kistan (rapporten u106)
    const bt = bossOf(B);
    text(c, waveTxt(B), rx, cy + 1, { color: PAL.gul1 });
    waveMeter(c, B, rx, cy + 14, rw);
    if (bt) wrap(L(['{0} waits at the end with the chest.', '{0} väntar sist och har kistan.'], L(MONSTERS[bt].n)), rw).slice(0, 3).forEach((s, i) => text(c, s, rx, cy + 40 + i * LINE, { color: PAL.nat0 }));
    button(c, rx, cy + CMD_H - TAP - 3, rw, TAP, L(['Take over', 'Ta över']), () => setAuto(Vs, false), { kind: 'wood', icon: 'sword' });
    G.rects.takeover = { x: rx, y: cy + CMD_H - TAP - 3, w: rw, h: TAP };
    return;
  }
  const ready = cur?.side === 'h' && !Vs.busy && !Vs.q.length;
  if (ready && Vs.pick) {
    wrap(Vs.pick.hint, rw).forEach((s, i) => text(c, s, rx, cy + 14 + i * LINE, { color: PAL.gul0 }));
    button(c, rx, cy + 13 + 2 * (TAP + 2), rw, TAP, L(['Back', 'Tillbaka']), () => { Vs.pick = null; }, { kind: 'wood' });
    return;
  }
  if (ready && Vs.skillOpen) { drawSkills(c, B, cur, x, cy, w); return; }
  drawCommands(c, B, cur, rx, cy, rw, ready, w);
}
function drawCommands(c, B, u, x, y, w, ready, sw) {
  const Vs = vis(B), hero = u?.side === 'h';
  if (hero) text(c, fit(L(['{0}’s turn', '{0}s tur'], u.name), w), x, y + 1, { color: ready ? PAL.gul1 : PAL.nat0 });
  const potLeft = B.pot - B.potUsed, full = hero && u.lim >= 100, bw = Math.floor((w - 3) / 2), bh = TAP;
  const cmds = [
    [L(['Attack', 'Anfall']), 'sword', () => choose(B, { k: 'attack' }, 'foe'), 'go', false],
    [L(['Skills', 'Färdigheter']), 'book', () => { Vs.skillOpen = true; }, 'teal', !hero || !u.sk.length],
    [L(['Guard', 'Försvar']), 'armor', () => doCmd(B, { k: 'defend' }, sw), 'wood', false],
    [L(['Potion ({0})', 'Dryck ({0})'], potLeft), 'potion', () => choose(B, { k: 'item' }, 'any'), 'pap', potLeft <= 0],
    [full ? L(['Limit', 'Genombrott']) : L(['Limit {0}%', 'Genombrott {0} %'], Math.floor(hero ? u.lim : 0)), 'star', () => { const Lm = LIMITS[CLASSES[u.cls].lim]; choose(B, { k: 'limit' }, Lm.t === 'foe' ? 'foe' : ''); }, full ? 'red' : 'dark', !full],
  ];
  cmds.forEach(([lab, ic, fn, kind, dis], i) => {
    const r = Math.floor(i / 2), col = i % 2, bx = x + (i === 4 ? 0 : col * (bw + 3)), bww = i === 4 ? w : bw, by = y + 13 + r * (bh + 2);
    if (!ready) { button(c, bx, by, bww, bh, fit(lab, bww - 22), null, { kind, icon: ic, disabled: true }); return; }
    button(c, bx, by, bww, bh, fit(lab, bww - 22), fn, { kind, icon: ic, disabled: dis, onDisabled: i === 4 ? () => { Vs.msg = L(['The limit bar fills when heroes deal and take damage.', 'Genombrottet laddas när hjältarna slår och blir träffade.']); Vs.msgT = G.t; } : null });
    G.rects['cmd' + i] = { x: bx, y: by, w: bww, h: bh };
  });
}
function drawSkills(c, B, u, x, y, w) {
  const Vs = vis(B);
  const top = Math.min(y, V.H - V.bot - 30 - u.sk.length * 22 - 6), ph = Math.max(u.sk.length * 22 + 34, CMD_H + 2);   // täcker hela kommandodelen
  panel(c, x + 3, top - 4, w - 6, ph, 'dark');
  block(); hit(x + 3, top - 4, w - 6, ph, null, { quiet: true });
  u.sk.forEach((id, i) => {
    const s = SKILLS[id], ok = canUse(B, u, { k: 'skill', id }), yy = top + i * 22;
    button(c, x + 7, yy, w - 14, 20, '', () => { Vs.skillOpen = false; choose(B, { k: 'skill', id }, s.t === 'foe' ? 'foe' : s.t === 'ally' ? 'ally' : s.t === 'dead' ? 'dead' : ''); }, { kind: 'pap', disabled: !ok });
    text(c, fit(L(s.n) + rankTxt(u, id), 90), x + 12, yy + 3, { color: ok ? PAL.ink : PAL.sten2 });
    text(c, `${s.mp} ${L(['MP', 'MP'])}`, x + w - 12, yy + 3, { align: 'r', color: ok ? PAL.bla2 : PAL.sten2 });
    text(c, fit(L(s.d), w - 150), x + 104, yy + 3, { color: ok ? PAL.tra3 : PAL.sten2 });
    G.rects['skill' + i] = { x: x + 7, y: yy, w: w - 14, h: 20 };
  });
  button(c, x + w / 2 - 40, top + u.sk.length * 22 + 4, 80, 20, L(['Back', 'Tillbaka']), () => { Vs.skillOpen = false; }, { kind: 'wood' });
}
// ett kommando som behöver ett mål: pilar över målen, tryck för att välja
function choose(B, cmd, t) {
  const Vs = vis(B), u = current(B);
  if (!t) { doCmd(B, cmd, V.cw); return; }
  const list = targetsFor(B, u, t).map((x) => x.id);
  if (!list.length) return;
  if (list.length === 1 && t !== 'any') { doCmd(B, { ...cmd, tgt: list[0] }, V.cw); return; }
  Vs.pick = { cmd, list, hint: t === 'foe' ? L(['Tap an enemy', 'Tryck på en fiende']) : t === 'dead' ? L(['Tap a fallen hero', 'Tryck på en fallen hjälte']) : L(['Tap a hero', 'Tryck på en hjälte']) };
}
function pickTarget(B, id, w) { const Vs = vis(B); if (!Vs.pick) return; const cmd = { ...Vs.pick.cmd, tgt: id }; Vs.pick = null; doCmd(B, cmd, w); }
function doCmd(B, cmd, w) {
  if (!cmd) return;
  const snap = B.units.slice();
  const evs = heroAct(B, cmd);
  if (!evs.length) return;
  playEvents(B, evs, w, snap);
  vis(B).wait = 0.2;
  persist();
  if (cmd.k === 'limit') G.st8('genombrott');
  G.onBattleCmd?.(cmd);
}
// räddningen: fly från striden (frågas först)
G.flee = () => doFlee();
export function doFlee() { const B = S.battle; if (!B || B.over) return; const snap = B.units.slice(); playEvents(B, flee(B), V.cw, snap); persist(); G.st8('flydde'); }
function endBattle(B) {
  const e = DONE && DONE.B === B ? DONE.e : finishBattle();   // med kista är belöningen redan utdelad (openChest)
  DONE = null; VIS = null;
  G.go('guild');
  if (e) G.onBattleDone?.(e, B);
}

void ELEMENTS; void wrap; void LINE; void blit; void A;
