// Träningsplatserna som man ser dem (Carl 18 dec: «gör ett bibliotek med animation … så kan man trycka då ser man hur
// de studerar … testar det han gjort, i början funkar det inte, då får han frågetecken ovanför huvudet … tillbaka till
// boken och får en idé … till slut så klarar han det, då testar han ny trollformel»).
// Här ritas de tre platserna (biblioteket, vapengården, skjutbanan), halmdockan, den snurrande dockan och tavlorna,
// och scenen där hjälten går i en slinga: läser → går till dockan → provar → «?» eller jubel → tillbaka → en idé → springer
// → provar igen. Hur bra försöket går följer träningens framsteg (0 misslyckas, 1 svagt, 2 rätt, 3 en större variant).
// Rutorna: trainhall (platserna), train (välj färdighet), trainscene (scenen). Reglerna ligger i traning.js.
// Allt ritas i kod i spelets egen bildpunkt, med stridens hjältar (stridshjalte.js) och effekter (stridfx.js).
import { V, PAL, rect, panel, meter, shadow, text, textW, well } from './gfx.js';
import { wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, resetScroll, scrollTo } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { drawHeroAt } from './stridshjalte.js';
import { drawFx, auraBack, auraFront, TON } from './stridfx.js';
import { CLASSES, SKILLS, REGIONS } from './data.js';
import { S, persist, heroById, heroState, now } from './state.js';
import { upCost, upgrade } from './state.js';
import { UPGRADES } from './data.js';
import { M } from './modals.js';
import { fmtTime, fit, heroFrame, heroBust, clsName } from './screens.js';
import { fmtN, newBadge, HURRY_MIN, hurryLab } from './screens.js';
import { play as play0 } from './sound.js';
import { PLACES, PLACE_ORDER, placeOf, MAX_RANK, skillRank, roman, trainMs, trainTime, duoPartner, masterOf, canTrain, startTraining, cancelTraining, trainLeft, trainFrac, justDone, rankEffect, nextGainRank } from './traning.js';
import { hallBg, hallLv, hallAmbient, hallFront, sackPost, sackBag, dummyGear, armorDummy, yardPost, yardSack, goldQuintain, goldShield, floatTarget } from './hallar.js';
import { placeUp, placeLevel, trainBlock, RARITY, RARITY_ORDER, rarityOf, buildAndTrain, unlockLv, PLACE_MAX, levelRar, placeNeed, canUseSpare, useSpare } from './traning.js';
import { classSorted, hasScroll, spare, newScrolls, seenScrolls, scrollPrice, RAR_FROM, isStarter, starsOf, canStar, gesStjarna, MAX_STARS, STAR_P, scrollMarket, buyScroll } from './rullar.js';
import { towerOpen } from './torn.js';
// gillesalens valv visar samma scener utan ljud (G.trainPeek längst ner): quiet stänger av scenens ljud så länge
let quiet = 0;
const play = (...a) => (quiet ? undefined : play0(...a));

const ARK = window.ARK, TAU = Math.PI * 2, PI = Math.PI;
export const SW = 204, SH = 124, FY = 100;       // scenens mått och golvlinjen (hjältens fötter)
const DESK = 154, DUM = 36;                      // där hjälten läser, och där dockan står
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hs = (i, s = 0) => ARK.hash(i | 0, s | 0, 77);
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const lighten = (P, x, y, col, k) => { const v = P.get(x, y); if (v >= 0) P.px(x, y, ARK.mix(v, col, k)); };
const WOOD = ramp(0x8e6038, 5), DARKW = ramp(0x4e3828, 5), GOLD = ramp(0xcda448, 5, { mid: 1, cool: 20, shift: 18 }), STRAW = ramp(0xd8b458, 5, { mid: 1, cool: 24, shift: 12 });
const SACK = ramp(0xb09468, 5, { cool: 300 }), ROPE = ramp(0x6a4a34, 4), STEEL = ramp(0x8c96a6, 6), CREAM = ramp(0xd8ceb6, 5, { mid: 1, cool: 280 }), WINE = ramp(0x8c3038, 5), TEAL = ramp(0x3d6a74, 5), LEATHER = ramp(0x7c5438, 5);

// ======================================================================= BAKGRUNDERNA
// ritas i hallar.js: en bild per plats och nivå (1–4). Nivån kan tvingas i prov med window.__hallLv.
export const placeBg = (pl, lv = hallLv(pl)) => hallBg(pl, lv);

// ======================================================================= DOCKORNA OCH TAVLORNA
const K = 0x1c1218;
function strawDummy(lappad) {
  return A.spr('trn:docka:' + (lappad ? 1 : 0), 40, 54, (P) => {
    const F = Form(40, 54), ox = 20, gy = 51;
    F.part(); F.ell(ox, gy, 7, 2, DARKW); F.cap(ox, gy, ox, gy - 30, 1.6, 1.6, WOOD, { f: strimma(0.3, 2, 4, true) });
    F.part(); F.cap(ox - 12, gy - 30, ox + 12, gy - 30, 1.5, 1.5, WOOD);
    for (const s of [-1, 1]) { F.part(); F.ell(ox + s * 12, gy - 30, 2.6, 3.2, STRAW, { f: strimma(0.7, 5, 2, true) }); F.cap(ox + s * 12, gy - 28, ox + s * 13, gy - 23, 1.6, 0.5, STRAW); F.rect(ox + s * 10 - (s > 0 ? 0 : 1), gy - 32, 2, 4, ROPE, { l: 0 }); }
    F.part({ shadow: false }); for (let i = 0; i < 5; i++) F.cap(ox - 5 + i * 2.5, gy - 17, ox - 6.5 + i * 3.2, gy - 11 - (i % 2), 1, 0.4, STRAW);
    F.part(); F.ell(ox, gy - 24, 6.6, 8.6, SACK, { f: strimma(0.35, 7, 3, true) }); F.rect(ox - 6, gy - 19, 13, 2, ROPE, { l: 0.2 }); F.px(ox - 2, gy - 19, 0xcda448);
    F.addLine(ox, gy - 31, ox, gy - 21, -0.3); for (let y = gy - 30; y < gy - 20; y += 3) { F.add(ox - 1, y, 0.35); F.add(ox + 1, y + 1, 0.35); }
    F.part(); F.ell(ox, gy - 40, 5.3, 5.5, SACK, { f: brus(0.2, 4) }); F.rect(ox - 4, gy - 35, 8, 1, ROPE, { l: 0 });
    F.pxs(K, ox - 3, gy - 42, ox - 2, gy - 41, ox - 3, gy - 40, ox - 1, gy - 42, ox - 1, gy - 40, ox + 2, gy - 42, ox + 3, gy - 41, ox + 2, gy - 40, ox + 4, gy - 42, ox + 4, gy - 40);
    F.pxs(K, ox - 2, gy - 37, ox - 1, gy - 38, ox, gy - 37, ox + 1, gy - 38, ox + 2, gy - 37, ox + 3, gy - 38);
    F.part({ shadow: false }); for (let i = 0; i < 6; i++) F.cap(ox - 4 + i * 1.7, gy - 45, ox - 6 + i * 2.5, gy - 49 + (i % 2) * 2, 0.9, 0.3, STRAW);
    if (lappad) {   // den skadade dockan: lappar, stygn och ett bandage
      F.part({ shadow: false, line: false }); F.rect(ox - 5, gy - 30, 4, 4, WINE, { l: 0.3, bev: 0.2 }); F.rect(ox + 1, gy - 24, 5, 4, TEAL, { l: 0.3, bev: 0.2 }); F.rect(ox - 5, gy - 44, 11, 2, CREAM, { l: 0.6, bev: 0 }); F.rect(ox + 2, gy - 46, 2, 5, CREAM, { l: 0.5, bev: 0 });
      F.pxs(K, ox - 6, gy - 29, ox - 1, gy - 28, ox, gy - 23, ox + 6, gy - 22);
    }
    F.bake({ into: P });
  }, false);
}
function quintainBody() {
  return A.spr('trn:quint', 40, 54, (P) => {
    const F = Form(40, 54), ox = 20, gy = 51;
    F.part(); F.ell(ox, gy, 8, 2, DARKW); F.cap(ox - 7, gy, ox, gy - 6, 1, 1, WOOD); F.cap(ox + 7, gy, ox, gy - 6, 1, 1, WOOD, { dl: -0.2 }); F.cap(ox, gy, ox, gy - 34, 1.8, 1.6, WOOD, { f: strimma(0.3, 2, 4, true) });
    F.part({ shadow: false }); for (let i = 0; i < 5; i++) F.cap(ox - 5 + i * 2.5, gy - 16, ox - 6.5 + i * 3.2, gy - 10 - (i % 2), 1, 0.4, STRAW);
    F.part(); F.ell(ox, gy - 23, 6.4, 8, SACK, { f: strimma(0.35, 7, 3, true) }); F.rect(ox - 6, gy - 18, 13, 2, ROPE, { l: 0.2 });
    F.pxs(0xb84a40, ox - 1, gy - 26, ox, gy - 27, ox + 1, gy - 26, ox, gy - 25, ox - 2, gy - 26, ox + 2, gy - 26, ox, gy - 28, ox, gy - 24);   // målat mål på bröstet
    F.part(); F.ell(ox, gy - 39, 5.4, 5.2, STEEL); F.rect(ox - 6, gy - 36, 12, 2, STEEL, { l: 0.5 }); F.rect(ox - 4, gy - 40, 8, 1, ramp(0x2a2630, 4), { l: -0.6, bev: 0 }); F.px(ox, gy - 44, 0xcda448);
    F.part({ shadow: false }); F.kedja([[ox, gy - 44, 1.2], [ox + 3, gy - 48, 1.6], [ox + 7, gy - 46, 0.8]], WINE);
    F.bake({ into: P });
  }, false);
}
const qShield = () => A.spr('trn:qskold', 13, 13, (P) => { const F = Form(13, 13); F.part(); F.ell(6, 6, 5.2, 5.2, WOOD, { flat: 0.5 }); F.ell(6, 6, 3.4, 3.4, CREAM, { flat: 0.6 }); F.ell(6, 6, 1.6, 1.6, WINE, { flat: 0.5 }); F.px(5, 5, 0xf0a090); F.bake({ into: P }); }, false);
const qBag = () => A.spr('trn:qsack', 11, 16, (P) => { const F = Form(11, 16); F.part(); F.cap(5, 0, 5, 6, 0.5, 0.5, ROPE); F.part(); F.ell(5, 10, 3.6, 4.6, SACK, { f: brus(0.25, 3) }); F.rect(3, 5, 5, 1, ROPE, { l: 0 }); F.bake({ into: P }); }, false);
function targetSpr(rx, ry, leg) {
  const w = rx * 2 + 12, h = ry * 2 + leg + 4;
  const c = A.spr(`trn:tavla:${rx}:${ry}:${leg}`, w, h, (P) => {
    const cx = rx + 5, cy = ry + 1, gy = h - 2, F = Form(w, h);
    F.part(); F.cap(cx - 1, cy + 2, cx - rx - 2, gy, 0.8, 0.8, WOOD); F.cap(cx + 2, cy + 2, cx + rx + 3, gy, 0.8, 0.8, WOOD, { dl: -0.2 }); F.cap(cx + 3, cy, cx + 5, gy - 2, 0.8, 0.8, DARKW);
    F.part(); F.ell(cx + 2, cy, rx, ry, STRAW, { flat: 0.6, f: strimma(0.5, 3, 2, true) });
    F.bake({ into: P });
    const RING = [0xf6d050, 0xc23e3a, 0xf0e4cc, 0x3d6a74, 0xf0e4cc];
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const q = Math.sqrt((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5)); if (q > 1) continue; const i = Math.min(4, Math.floor(q * 5)); let col = RING[i]; if (x > rx * 0.3) col = ARK.mul(col, 0.84); else if (x < -rx * 0.4 && y < 0) col = ARK.mix(col, 0xffffff, 0.2); P.px(cx + x, cy + y, col); }
  });
  c._cx = rx + 5; c._gy = h - 2; c._cy = ry + 1;
  return c;
}
// de tre tavlorna: [x, markens y, rx, ry, benens längd]
const TGT = [[26, FY + 2, 7, 11, 11], [60, FY - 5, 5, 8, 9], [86, FY - 11, 4, 6, 7]];
const tgtC = (i) => { const [x, gy, , ry, leg] = TGT[i]; return [x, gy - leg - ry - 1]; };
const icoSpr = () => A.spr('trn:ikon', 16, 16, (P) => {
  P.rect(7, 9, 2, 6, 0x7c4a2a); P.rect(5, 14, 6, 1, 0x56321e); P.rect(3, 7, 10, 1, 0x7c4a2a);
  P.rect(5, 6, 6, 5, 0xc8a468); P.rect(5, 6, 1, 5, 0xe0c890); P.rect(5, 9, 6, 1, 0x7c4a2a);
  P.rect(6, 1, 4, 4, 0xe0c890); P.rect(6, 1, 1, 3, 0xf2e0b8); P.px(7, 3, 0x3a2622); P.px(9, 3, 0x3a2622);
  P.px(2, 7, 0xf6d050); P.px(2, 8, 0xd8a030); P.px(13, 7, 0xf6d050); P.px(13, 8, 0xd8a030); P.px(6, 0, 0xf6d050); P.px(8, 0, 0xd8a030); P.px(9, 0, 0xf6d050); P.px(6, 11, 0xf6d050); P.px(9, 11, 0xd8a030);
});

// ======================================================================= FÄRDIGHETERNAS UPPVISNING
// type: cast (trollar på avstånd), song (barden spelar), melee (hugger), guard (tar emot säcken), shout (ryter), shot (skjuter)
const SKX = {
  ember: { type: 'cast', ton: 'fire' }, frost: { type: 'cast', ton: 'ice' }, chain: { type: 'cast', ton: 'bolt' },
  mend: { type: 'cast', ton: 'heal' }, ward: { type: 'cast', ton: 'water' }, glow: { type: 'cast', ton: 'heal' }, rekindle: { type: 'cast', ton: 'holy' },
  quick: { type: 'song', ton: 'gold', b: 'haste' }, hymn: { type: 'song', ton: 'blood', b: 'brave' }, lull: { type: 'song', ton: 'ice', b: 'sleep' }, verse: { type: 'song', ton: 'heal', b: 'regen' },
  wall: { type: 'guard', ton: 'water' }, bash: { type: 'melee', ton: 'steel' }, taunt: { type: 'shout', ton: 'fire', b: 'taunt' },
  roar: { type: 'shout', ton: 'blood', b: 'brave' }, cleave: { type: 'melee', ton: 'steel' }, reckless: { type: 'melee', ton: 'blood' },
  pilfer: { type: 'melee', ton: 'gold' }, twin: { type: 'melee', ton: 'steel' }, venom: { type: 'melee', ton: 'venom' },
  aim: { type: 'shot', ton: 'gold' }, volley: { type: 'shot', ton: 'steel' }, mark: { type: 'shot', ton: 'dark' },
  // skälmens kastknivar och de fyra nya klasserna: var och en visar just sin färdighet
  twin: { type: 'shot', ton: 'steel', proj: 'knife' }, venom: { type: 'shot', ton: 'venom', proj: 'knife' },
  firebomb: { type: 'throw', ton: 'fire' }, acid: { type: 'throw', ton: 'acid' }, tonic: { type: 'throw', ton: 'heal' }, smoke: { type: 'throw', ton: 'smoke' },
  javelin: { type: 'shot', ton: 'steel', proj: 'harp' }, net: { type: 'shot', ton: 'dust', proj: 'net' }, reel: { type: 'shot', ton: 'gold', proj: 'harp' }, tide: { type: 'shot', ton: 'water', proj: 'wave' },
  backstab: { type: 'blink', ton: 'shade' }, vanish: { type: 'blink', ton: 'shade' }, shadowstep: { type: 'blink', ton: 'shade' }, dance: { type: 'blink', ton: 'shade' },
  pierce: { type: 'shot', ton: 'gold', proj: 'bult' }, trap: { type: 'shot', ton: 'steel', proj: 'trap' }, spread: { type: 'shot', ton: 'steel', proj: 'bult' }, gizmo: { type: 'shot', ton: 'brass', proj: 'bird' },
  // ---------- rullarnas färdigheter (s102–s104) ----------
  // as = grundövningen som hjälten gör (samma rörelser och samma missar), och ovanpå den färdighetens eget nummer (NYX).
  // Rare
  shieldtoss: { type: 'melee', ton: 'steel', as: 'bash' }, firewall: { type: 'cast', ton: 'fire', as: 'ember' }, cleanse: { type: 'cast', ton: 'water', as: 'mend' },
  knifefan: { type: 'shot', ton: 'venom', proj: 'knife', as: 'twin' }, snare: { type: 'shot', ton: 'heal', as: 'mark' }, bloodthirst: { type: 'melee', ton: 'blood', as: 'reckless' },
  offkey: { type: 'song', ton: 'dark', b: 'weak', as: 'hymn' }, frostflask: { type: 'throw', ton: 'ice', as: 'smoke' }, anchor: { type: 'shot', ton: 'steel', proj: 'harp', as: 'javelin' },
  needle: { type: 'blink', ton: 'shade', as: 'backstab' }, blastbolt: { type: 'shot', ton: 'fire', proj: 'bult', as: 'pierce' },
  // Very rare
  fortress: { type: 'guard', ton: 'gold', as: 'wall' }, blizzard: { type: 'cast', ton: 'ice', as: 'frost' }, lightpillar: { type: 'cast', ton: 'holy', as: 'glow' },
  ambush: { type: 'melee', ton: 'venom', as: 'pilfer' }, ricochet: { type: 'shot', ton: 'gold', as: 'aim' }, whirlwind: { type: 'melee', ton: 'steel', as: 'cleave' },
  encore: { type: 'song', ton: 'gold', b: 'brave', as: 'hymn' }, chainreact: { type: 'throw', ton: 'acid', as: 'firebomb' }, chainharpoon: { type: 'shot', ton: 'steel', proj: 'harp', as: 'reel' },
  shadowclone: { type: 'blink', ton: 'shade', as: 'vanish' }, turret: { type: 'shot', ton: 'brass', proj: 'trap', as: 'trap', own: true },
  // Legendary
  titan: { type: 'melee', ton: 'gold', as: 'bash' }, meteor: { type: 'cast', ton: 'fire', as: 'ember' }, angel: { type: 'cast', ton: 'holy', as: 'rekindle' },
  thousand: { type: 'shot', ton: 'venom', proj: 'knife', as: 'twin' }, starshot: { type: 'shot', ton: 'gold', as: 'aim' }, mountain: { type: 'melee', ton: 'blood', as: 'reckless' },
  symphony: { type: 'song', ton: 'gold', b: 'haste', as: 'quick' }, sageflask: { type: 'throw', ton: 'gold', as: 'firebomb' }, maelstrom: { type: 'shot', ton: 'water', proj: 'wave', as: 'tide' },
  midnight: { type: 'blink', ton: 'shade', as: 'dance' }, masterwork: { type: 'shot', ton: 'brass', proj: 'bult', as: 'spread' },
};
const SPOT = { cast: 98, song: 98, melee: 72, guard: 64, shout: 74, shot: 142, throw: 104, blink: 84 };
const spotOf = (sk, pl) => (pl === 'range' && sk.type === 'melee' ? 58 : SPOT[sk.type]);   // skälmens ryck görs intill den närmaste tavlan
const SEQ = 'study go try react back think idea rush try react back'.split(' ');
const DUR = { study: 3.4, go: 1.4, try: 2.7, react: 2.2, back: 1.4, think: 1.7, idea: 1.3, rush: 0.75 };
// hur bra försöket går: före idén och efter idén
const levelOf = (f, second) => (second ? (f < 0.12 ? 0 : f < 0.45 ? 1 : f < 0.8 ? 2 : 3) : (f < 0.4 ? 0 : f < 0.72 ? 1 : 2));

function newScene() {
  return { seq: 0, ph: '', t: 0, dur: 1, n: 0, x: DESK, x0: DESK, x1: DESK, flip: true, fx: [], q: [], poses: [], dxs: [], lvl: 0, v: 0, soot: 0, stun: 0, tug: 0, aim: 0, mark: null, last: G.t, age: 0, hide: false, flips: [],
    d: { shake: 0, ang: 0, av: 0, scr: null, down: false, aura: '', auraT: 0, healed: 0, tAura: -1 }, ha: '', haT: 0, arrows: [] };
}
const FXP = (st, dl, o) => st.fx.push({ ...o, t: -dl });
const AT = (st, t, fn) => st.q.push({ t, fn });
const PS = (st, t, p) => st.poses.push([t, p]);
const DX = (st, t, dx) => st.dxs.push([t, dx]);
const straw = (st, dl, n = 1) => { for (let i = 0; i < n; i++) FXP(st, dl + i * 0.04, { k: 'hit', x: DUM + 2 - i * 3, y: FY - 26 + i * 5, ton: 'spore', d: 0.4, seed: i + 2, big: n > 1 }); };

function buildTry0(st, h, id, pl, sk) {
  const lvl = st.lvl, v = st.v, hx = st.x, ton = sk.ton, D = { x: DUM, y: FY - 22 }, d = st.d;
  const tipx = hx - 10, tipy = FY - 41, snd = (t, n, vol = 0.4, rate = 1, ar, an) => AT(st, t, () => play(n, vol, rate, ar, an));
  const shake = (t, s) => AT(st, t, () => { d.shake = Math.max(d.shake, s); });
  const spin = (t, av) => AT(st, t, () => { if (pl === 'yard') d.av = av; else d.shake = Math.max(d.shake, Math.abs(av) / 16); });
  const dAura = (t, b, len = 1.8) => AT(st, t, () => { d.aura = b; d.auraT = len; });
  const hAura = (t, b, len = 1.8) => AT(st, t, () => { st.ha = b; st.haT = len; });
  const fizz = (t) => { FXP(st, t, { k: 'dust', x: tipx, y: tipy + 2, ton: 'dust', d: 0.5 }); FXP(st, t + 0.1, { k: 'dust', x: tipx - 3, y: tipy - 4, ton: 'ink', d: 0.6, dir: -1 }); snd(t, 'fel', 0.3, 1.4); };
  const bonk = (t) => {   // säcken kommer runt och träffar hjälten i huvudet
    AT(st, 0.6, () => { d.scr = { t0: 0.6, t1: t, a0: d.ang, a1: d.ang + PI, av: 7 }; });
    FXP(st, t, { k: 'hit', x: hx - 4, y: FY - 34, ton: 'steel', d: 0.35, seed: 4 }); PS(st, t, 5); DX(st, t, 5); AT(st, t, () => { st.stun = 1; play('hit', 0.5, 0.7); });
  };
  if (pl === 'range') AT(st, 0, () => { d.shakeI = 0; });
  if (sk.type === 'throw') {   // alkemisten: flaskan lyfts, kastas i en båge mot dockan – eller smäller i ansiktet
    const R0 = 0.8, fl = 0.4, I = R0 + fl, fx0 = hx - 8, fy0 = FY - 36;
    PS(st, 0, 4); FXP(st, 0.1, { k: 'charge', x: fx0, y: fy0 - 2, ton, d: R0 - 0.15, r: 9, n: 5, g: 1 }); snd(0.05, 'equip', 0.3, 1.6);
    const lob = (x1, y1, arc = 30, d2 = fl) => { PS(st, R0 - 0.06, 12); PS(st, R0, 14); FXP(st, R0, { k: 'flask', x: fx0, y: fy0, x1, y1, arc, d: d2, ton, big: lvl >= 3 }); snd(R0, 'arrow', 0.4, 0.8); };
    if (!lvl) {
      if (v === 1) { const mx = (hx + D.x) / 2 + 6; lob(mx, FY - 2, 18, 0.34); FXP(st, R0 + 0.34, { k: 'smokepuff', x: mx, y: FY - 6, ton: 'smoke', d: 0.8, r: 7 }); FXP(st, R0 + 0.34, { k: 'splat', x: mx, y: FY - 22, ton, d: 0.5 }); snd(R0 + 0.34, 'fel', 0.3, 1.2); PS(st, R0 + 0.6, 0); }   // flaskan orkar halvvägs
      else {   // brygden smäller i ansiktet: sot, rök och «?»
        FXP(st, R0 - 0.3, { k: 'smokepuff', x: fx0, y: fy0 - 4, ton, d: 0.4, r: 4 });
        FXP(st, R0, { k: 'explode', x: fx0 + 2, y: fy0 + 6, ton: v ? 'fire' : ton, d: 0.55 }); FXP(st, R0 + 0.1, { k: 'smokepuff', x: hx - 2, y: FY - 34, ton: 'smoke', d: 1.5, r: 12, n: 8 }); FXP(st, R0 + 0.5, { k: 'smokepuff', x: hx, y: FY - 46, ton: 'smoke', d: 1.3, r: 7 });
        PS(st, R0, 5); DX(st, R0, 5); AT(st, R0, () => { st.soot = 1; play('hit', 0.6, 0.5); });
      }
      return;
    }
    lob(D.x + 4, D.y - 2, 30); PS(st, I + 0.45, 0);
    if (id === 'firebomb') {
      if (lvl === 1) { FXP(st, I, { k: 'hit', x: D.x, y: D.y, ton, d: 0.3, seed: 2 }); FXP(st, I, { k: 'burn', x: D.x, y: D.y, ton, d: 0.6 }); shake(I, 0.25); }
      else { FXP(st, I, { k: 'explode', x: D.x, y: D.y, ton, d: lvl === 3 ? 0.75 : 0.6 }); FXP(st, I, { k: 'shock', x: D.x, y: FY + 1, ton, d: 0.45, r: lvl === 3 ? 56 : 36 }); FXP(st, I + 0.1, { k: 'burn', x: D.x, y: D.y, ton, d: lvl === 3 ? 1.3 : 0.9 }); shake(I, lvl === 3 ? 0.9 : 0.5); snd(I, 'hit', 0.6, 0.6); straw(st, I, lvl - 1); }
      if (lvl === 3) { FXP(st, I + 0.16, { k: 'explode', x: D.x - 14, y: D.y + 6, ton, d: 0.5 }); FXP(st, I + 0.3, { k: 'explode', x: D.x + 14, y: D.y - 10, ton, d: 0.5 }); FXP(st, I + 0.2, { k: 'burn', x: D.x - 14, y: D.y + 8, ton, d: 1.0 }); FXP(st, I + 0.34, { k: 'burn', x: D.x + 14, y: D.y + 8, ton, d: 1.0 }); }
    } else if (id === 'acid') {
      FXP(st, I, { k: 'splat', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.5 : 0.8 }); snd(I, 'hit', 0.35, 1.5); shake(I, 0.2);
      if (lvl >= 2) { FXP(st, I + 0.1, { k: 'burn', x: D.x, y: D.y + 2, ton, d: 1.0 }); FXP(st, I + 0.1, { k: 'smokepuff', x: D.x, y: D.y - 4, ton, d: 1.0, r: 9 }); dAura(I + 0.2, 'weak', lvl === 3 ? 2.6 : 1.8); }
      if (lvl === 3) { FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); FXP(st, I + 0.3, { k: 'smokepuff', x: D.x, y: D.y - 14, ton, d: 1.2, r: 14, n: 8 }); straw(st, I + 0.4, 2); }
    } else if (id === 'tonic') {
      FXP(st, I, { k: 'smokepuff', x: D.x, y: D.y - 4, ton, d: 0.6, r: lvl === 1 ? 6 : 10 }); FXP(st, I, { k: 'healglow', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.7 : 1.1 }); AT(st, I, () => { d.healed = lvl === 1 ? 0.7 : 3.2; play('heal', 0.4); });
      if (lvl === 3) { FXP(st, I + 0.1, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); FXP(st, I + 0.2, { k: 'twinkle', x: D.x, y: D.y, ton, d: 1.2 }); dAura(I + 0.2, 'regen', 2.4); }
    } else {   // smoke
      FXP(st, I, { k: 'smokepuff', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.7 : 1.7, r: lvl === 1 ? 8 : lvl === 2 ? 17 : 23, n: lvl === 1 ? 6 : 10 }); snd(I, 'hit', 0.4, 0.5);
      if (lvl >= 2) { FXP(st, I + 0.2, { k: 'smokepuff', x: D.x - 6, y: D.y - 12, ton, d: 1.4, r: 11, seed: 2 }); dAura(I + 0.3, 'slow', lvl === 3 ? 2.6 : 1.8); }
      if (lvl === 3) { FXP(st, I + 0.3, { k: 'smokepuff', x: D.x + 12, y: D.y + 4, ton, d: 1.4, r: 13, seed: 4 }); FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    }
  } else if (sk.type === 'blink') {   // skuggdansaren: försvinner i en rökpuff och dyker upp bakom dockan
    const B0 = 0.55, bx = D.x - 21, fx2 = D.x + 23; let cur = 0;
    const puff = (t, x, r = 8) => FXP(st, t, { k: 'smokepuff', x, y: FY - 16, ton, d: 0.4, r });
    const jump = (t, x, fl2, pose = 11, gone = 0.12) => { puff(t, hx + cur); AT(st, t, () => { st.hide = true; }); snd(t, 'arrow', 0.35, 1.6); cur = x - hx; DX(st, t + gone, cur); st.flips.push([t + gone, fl2]); PS(st, t + gone, pose); AT(st, t + gone, () => { st.hide = false; }); puff(t + gone, x, 6); return t + gone; };
    const stabAt = (t, fl2, big) => { PS(st, t, 12); PS(st, t + 0.05, 13); FXP(st, t + 0.03, { k: 'xslash', x: D.x + (fl2 ? -2 : 4), y: D.y - 4, ton, d: 0.3, flip: fl2, len: big ? 30 : 20 }); FXP(st, t + 0.06, { k: 'hit', x: D.x, y: D.y - 4, ton, d: 0.35, big, seed: 2 }); snd(t + 0.05, 'hit', big ? 0.5 : 0.35, 1.3); };
    const ghost = (t, x, fl2, pose = 13) => FXP(st, t, { k: 'ghost', u: h, pose, flip: fl2, x, y: FY, col: TON.shade[2], d: 0.5 });
    PS(st, 0, 7);
    if (id === 'vanish') {
      puff(B0, hx, 13); snd(B0, 'arrow', 0.4, 0.6);
      if (!lvl) {   // röken skingras och han står kvar och hostar – eller så smäller rökpåsen
        if (v === 2) { FXP(st, B0, { k: 'explode', x: hx - 2, y: FY - 26, ton, d: 0.5 }); PS(st, B0, 5); DX(st, B0, 4); AT(st, B0, () => { st.soot = 1; play('hit', 0.5, 0.6); }); }
        else { PS(st, B0 + 0.35, 5); FXP(st, B0 + 0.4, { k: 'dust', x: hx - 6, y: FY - 30, ton: 'smoke', d: 0.5 }); FXP(st, B0 + 0.9, { k: 'dust', x: hx - 6, y: FY - 30, ton: 'smoke', d: 0.5 }); snd(B0 + 0.4, 'fel', 0.3, 1.6); }
        return;
      }
      if (lvl === 1) { AT(st, B0 + 0.05, () => { st.hide = true; }); AT(st, B0 + 0.55, () => { st.hide = false; }); puff(B0 + 0.55, hx, 6); PS(st, B0 + 0.55, 0); }
      else { hAura(B0 + 0.1, 'shadow', lvl === 3 ? 2.8 : 1.9); FXP(st, B0 + 0.1, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); PS(st, B0 + 0.3, 0); }
      if (lvl === 3) { FXP(st, B0, { k: 'ringwave', x: hx, y: FY, ton, d: 0.7, r: 80 }); ghost(B0 + 0.3, hx - 12, false, 0); ghost(B0 + 0.5, hx + 12, false, 0); puff(B0 + 0.3, hx - 12, 6); puff(B0 + 0.5, hx + 12, 6); }
      return;
    }
    if (!lvl) {
      if (v === 0) { const a = jump(B0, fx2 + 16, false); PS(st, a + 0.2, 12); PS(st, a + 0.26, 13); FXP(st, a + 0.22, { k: 'arc', x: fx2 + 4, y: FY - 21, r: 18, a0: -PI / 2 + 0.8, a1: -PI - 0.8, th: 5, ton, d: 0.24 }); snd(a + 0.3, 'fel', 0.3, 1.3); PS(st, a + 0.7, 0); }   // dyker upp för långt bort och hugger i luften
      else if (v === 1) { const a = jump(B0, bx, true, 5); FXP(st, a, { k: 'dust', x: bx, y: FY, ton: 'dust', d: 0.4 }); snd(a, 'fel', 0.3, 1.2); AT(st, a, () => { d.av = 3; }); }                                                                                    // landar snett bakom dockan och snubblar
      else { FXP(st, B0, { k: 'explode', x: hx - 2, y: FY - 26, ton, d: 0.5 }); puff(B0 + 0.1, hx, 12); PS(st, B0, 5); DX(st, B0, 4); AT(st, B0, () => { st.soot = 1; play('hit', 0.5, 0.6); }); }                                                                 // rökpåsen smäller i handen
      return;
    }
    let tEnd = 0;
    if (id === 'backstab') {
      const a = jump(B0, bx, true, 11, lvl === 1 ? 0.12 : 0.28), H = a + (lvl === 1 ? 0.2 : 0.3); stabAt(H, true, lvl >= 2); spin(H + 0.06, lvl === 1 ? -5 : lvl === 2 ? -14 : -24);
      if (lvl >= 2) { straw(st, H + 0.08, lvl - 1); ghost(H + 0.1, bx, true); }
      if (lvl === 3) { FXP(st, H + 0.06, { k: 'bigimpact', x: D.x - 2, y: D.y - 4, ton, d: 0.5 }); FXP(st, H + 0.06, { k: 'shock', x: D.x, y: FY + 1, ton, d: 0.5, r: 56 }); }
      tEnd = H + 0.6;
    } else if (id === 'shadowstep') {
      const n = lvl === 1 ? 1 : 3; let t = B0;
      for (let i = 0; i < n; i++) { const back = i % 2 === 0, a = jump(t, back ? bx : fx2, back, 11, 0.08); stabAt(a + 0.08, back, lvl === 3); if (lvl >= 2) ghost(a + 0.16, back ? bx : fx2, back); t = a + 0.3; }
      spin(B0 + 0.2, lvl === 1 ? -5 : 12 + lvl * 3); if (lvl >= 2) straw(st, B0 + 0.5, lvl - 1); if (lvl === 3) FXP(st, t, { k: 'shock', x: D.x, y: FY + 1, ton, d: 0.5, r: 56 });
      tEnd = t + 0.1;
    } else {   // dance
      const n = lvl === 1 ? 1 : lvl === 2 ? 2 : 4; let t = B0;
      for (let i = 0; i < n; i++) { const back = i % 2 === 1, x = back ? bx : fx2, a = jump(t, x, back, 12, 0.06); PS(st, a + 0.05, 13); FXP(st, a + 0.03, { k: 'arc', x: D.x, y: D.y - 2, r: 20, a0: back ? 0 : -PI, a1: back ? TAU : PI, th: lvl === 1 ? 4 : 6, ton, d: 0.26 }); FXP(st, a + 0.08, { k: 'hit', x: D.x, y: D.y - 4, ton, d: 0.3, big: lvl === 3, seed: i + 1 }); snd(a + 0.06, 'hit', 0.35, 1.2 + i * 0.1); if (lvl >= 2) ghost(a + 0.12, x, back); t = a + 0.24; }
      spin(B0 + 0.2, lvl === 1 ? 6 : 12 + lvl * 4); if (lvl >= 2) straw(st, B0 + 0.4, lvl - 1); if (lvl === 3) FXP(st, t - 0.1, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 });
      tEnd = t + 0.1;
    }
    jump(tEnd, hx, false, 0);
  } else if (sk.type === 'cast') {
    const R0 = 0.9, I = 1.36;
    PS(st, 0, 4); FXP(st, 0, { k: 'circle', x: hx, y: FY + 1, ton, d: R0 + 0.25, r: 15 }); FXP(st, 0.08, { k: 'charge', x: tipx, y: tipy, ton, d: R0 - 0.08, g: lvl >= 3 ? 5 : lvl ? 3 : 2 }); snd(0.05, 'zap', 0.25, 1.5);
    if (id === 'rekindle') AT(st, 0, () => { d.down = true; });
    if (!lvl) {
      if (v === 0) { fizz(R0); PS(st, R0 + 0.3, 0); }
      else if (v === 1) {   // gnistan orkar halvvägs och slocknar på golvet
        PS(st, R0, 3); const mx = (tipx + D.x) / 2 + 8;
        FXP(st, R0, { k: 'ball', x: tipx, y: tipy, x1: mx, y1: FY - 2, arc: 10, d: 0.5, r: 2, ton }); FXP(st, R0 + 0.5, { k: 'dust', x: mx, y: FY - 1, ton: 'ink', d: 0.6 }); FXP(st, R0 + 0.5, { k: 'hit', x: mx, y: FY - 3, ton: 'dust', d: 0.3, seed: 1 });
        snd(R0 + 0.5, 'fel', 0.3, 1.2); PS(st, R0 + 0.7, 0);
      } else {   // det smäller i ansiktet: sotig hjälte
        FXP(st, R0, { k: 'explode', x: tipx + 3, y: tipy + 6, ton: ton === 'heal' || ton === 'water' ? ton : 'fire', d: 0.5 }); PS(st, R0, 5); DX(st, R0, 4);
        AT(st, R0, () => { st.soot = 1; play('hit', 0.5, 0.6); });
      }
      return;
    }
    PS(st, R0, 3); FXP(st, R0, { k: 'castflash', x: tipx, y: tipy, ton, d: 0.2 }); PS(st, 1.7, 0); snd(R0, 'zap', 0.4, lvl >= 3 ? 0.7 : 1);
    const ball = (r, t2 = ton) => FXP(st, R0, { k: 'ball', x: tipx, y: tipy, x1: D.x + 4, y1: D.y, arc: 8, d: I - R0, r, ton: t2 });
    if (id === 'ember') {
      ball(lvl === 1 ? 2 : lvl === 3 ? 5 : 4);
      if (lvl === 1) { FXP(st, I, { k: 'hit', x: D.x, y: D.y, ton, d: 0.3, seed: 2 }); FXP(st, I, { k: 'burn', x: D.x, y: D.y, ton, d: 0.5 }); shake(I, 0.2); }
      else { FXP(st, I, { k: 'explode', x: D.x, y: D.y, ton, d: lvl === 3 ? 0.75 : 0.6, big: lvl === 3 }); FXP(st, I + 0.1, { k: 'burn', x: D.x, y: D.y, ton, d: lvl === 3 ? 1.2 : 0.9 }); shake(I, lvl === 3 ? 0.9 : 0.5); snd(I, 'hit', 0.5, 0.7); }
      if (lvl === 3) { FXP(st, I + 0.18, { k: 'explode', x: D.x - 12, y: D.y - 10, ton, d: 0.5 }); FXP(st, I + 0.34, { k: 'explode', x: D.x + 12, y: D.y - 16, ton, d: 0.5 }); FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    } else if (id === 'frost') {
      FXP(st, R0, { k: 'frostwind', x: tipx, y: tipy, x1: D.x, y1: D.y, ton, d: 0.55 });
      FXP(st, I, { k: 'iceform', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.4 : 0.5 }); shake(I, 0.2);
      if (lvl >= 2) { FXP(st, I + 0.5, { k: 'iceshatter', x: D.x, y: D.y, ton, d: 0.6 }); shake(I + 0.5, 0.5); snd(I + 0.5, 'hit', 0.4, 1.6); }
      if (lvl === 3) { FXP(st, I + 0.1, { k: 'iceform', x: D.x - 14, y: D.y + 4, ton, d: 0.5 }); FXP(st, I + 0.2, { k: 'iceform', x: D.x + 14, y: D.y + 4, ton, d: 0.5 }); FXP(st, I + 0.6, { k: 'iceshatter', x: D.x - 14, y: D.y + 4, ton, d: 0.6 }); FXP(st, I + 0.7, { k: 'iceshatter', x: D.x + 14, y: D.y + 4, ton, d: 0.6 }); FXP(st, I + 0.5, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    } else if (id === 'chain') {
      if (lvl === 1) { FXP(st, R0, { k: 'zapline', x: tipx, y: tipy, x1: D.x, y1: D.y, ton, d: 0.25, seed: 3 }); FXP(st, R0 + 0.1, { k: 'crackle', x: D.x, y: D.y, ton, d: 0.4 }); shake(R0 + 0.1, 0.2); }
      else { const xs = lvl === 3 ? [0, -9, 10] : [0]; xs.forEach((ox, i) => { FXP(st, R0 + 0.12 + i * 0.2, { k: 'bolt', x: D.x + ox, y: D.y - 4, ton, d: 0.4, seed: i * 5 + 1 }); snd(R0 + 0.12 + i * 0.2, 'zap', 0.45, 0.8 + i * 0.2); }); FXP(st, R0 + 0.2, { k: 'crackle', x: D.x, y: D.y, ton, d: lvl === 3 ? 1.0 : 0.6, r: 14 }); shake(R0 + 0.12, lvl === 3 ? 0.9 : 0.5); if (lvl === 3) FXP(st, R0, { k: 'zapline', x: tipx, y: tipy, x1: D.x, y1: D.y, ton, d: 0.3, seed: 8 }); }
    } else if (id === 'mend' || id === 'glow') {
      ball(2);
      FXP(st, I, { k: 'healglow', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.7 : 1.1 }); AT(st, I, () => { d.healed = lvl === 1 ? 0.7 : 3.2; play('heal', 0.4); });
      if (id === 'glow') FXP(st, R0, { k: 'ringwave', x: hx, y: FY - 4, ton, d: 0.7, r: lvl === 1 ? 36 : 80 });   // glöden går ut som en ring från prästen, läkningen är en kula
      if (id === 'glow' && lvl >= 2) { FXP(st, I, { k: 'healglow', x: hx, y: FY - 20, ton, d: 1.0 }); }
      if (lvl === 3) { FXP(st, I + 0.1, { k: 'pillar', x: D.x, y: FY, ton: 'holy', d: 0.9, w: 18 }); FXP(st, I + 0.2, { k: 'halo', x: D.x, y: FY - 48, ton: 'holy', d: 1.0 }); }
    } else if (id === 'ward') {
      ball(2);
      if (lvl === 1) FXP(st, I, { k: 'guardup', x: D.x + 9, y: D.y, ton, d: 0.5 });
      else { FXP(st, I, { k: 'buffburst', x: D.x, y: D.y, ton, d: 0.6 }); dAura(I + 0.1, 'protect', lvl === 3 ? 2.6 : 1.8); snd(I, 'heal', 0.4, 1.4); }
      if (lvl === 3) { hAura(I + 0.2, 'protect', 2.4); FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); FXP(st, I + 0.2, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); }
    } else {   // rekindle: dockan ligger omkull och ska resas
      FXP(st, R0 + 0.1, { k: 'revbeam', x: D.x, y: FY, ton, d: lvl === 1 ? 0.7 : 1.2 }); shake(R0 + 0.4, 0.3); snd(R0 + 0.1, 'heal', 0.4, 0.8);
      if (lvl >= 2) { AT(st, R0 + 0.65, () => { d.down = false; d.shake = 0.3; }); FXP(st, R0 + 0.65, { k: 'dust', x: D.x, y: FY, ton: 'dust', d: 0.4 }); FXP(st, R0 + 0.7, { k: 'halo', x: D.x, y: FY - 48, ton, d: 1.0 }); }
      if (lvl === 3) { for (let i = 0; i < 4; i++) FXP(st, R0 + 0.5 + i * 0.12, { k: 'feather', x: D.x - 14 + i * 9, y: FY - 56, ton, d: 1.1, seed: i }); FXP(st, R0 + 0.7, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    }
  } else if (sk.type === 'song') {
    const R0 = 0.9, I = 1.5, mx = hx - 8, my = FY - 28;
    PS(st, 0, 4); for (let i = 0; i < (lvl >= 3 ? 6 : 3); i++) FXP(st, 0.1 + i * 0.16, { k: 'bignote', x: hx + 2, y: FY - 30, ton: lvl ? ton : 'ink', d: 0.8, a: i * 2.1, i }); snd(0.1, 'song', 0.35, lvl ? 1 : 0.8, lvl ? 1 : 0.7, 'bark_archer'); snd(0.4, 'bark_archer', 0.35, lvl ? 1.25 : 0.6);
    if (pl === 'music') for (let i = 0; i < 3; i++) snd(0.3 + i * 0.15, 'equip', 0.2, lvl ? 1.7 + i * 0.25 : 1.2 - i * 0.15);   // klockspelet ringer med
    if (!lvl) {
      if (v === 1) { FXP(st, R0, { k: 'crackle', x: hx + 4, y: FY - 22, ton: 'bolt', d: 0.4, r: 8 }); PS(st, R0, 5); DX(st, R0, 3); snd(R0, 'fel', 0.4, 1.8); }   // en sträng går av
      else { FXP(st, R0, { k: 'notes', x: mx, y: my, x1: (mx + D.x) / 2, y1: FY + 6, ton: 'ink', d: 0.7 }); FXP(st, R0 + 0.65, { k: 'dust', x: (mx + D.x) / 2, y: FY, ton: 'ink', d: 0.5 }); snd(R0, 'fel', 0.3, 1.1); PS(st, R0 + 0.4, 0); }
      return;
    }
    FXP(st, R0, { k: 'notes', x: mx, y: my, x1: D.x, y1: D.y - 6, ton, d: 0.6 }); PS(st, 1.9, 0);
    if (sk.b === 'sleep') FXP(st, I, { k: 'sleepz', x: D.x, y: FY - 40, ton, d: 0.9 }); else if (sk.b === 'regen') FXP(st, I, { k: 'healglow', x: D.x, y: D.y, ton, d: 0.9 });
    FXP(st, I, { k: 'buffburst', x: D.x, y: D.y, ton, d: 0.6 }); snd(I, 'heal', 0.35, 1.4);
    if (pl === 'music' && lvl >= 2) { FXP(st, I + 0.3, { k: 'notes', x: D.x + 6, y: D.y - 12, x1: hx - 10, y1: FY - 32, ton, d: 0.6 }); snd(I + 0.3, 'bark_archer', 0.16, 1.25); snd(I + 0.45, 'bark_archer', 0.1, 1.25); }   // ekot svarar
    if (lvl >= 2) { dAura(I + 0.1, sk.b, lvl === 3 ? 2.6 : 1.8); if (sk.b === 'haste' || sk.b === 'brave') shake(I, 0.8); }
    if (lvl === 3) { FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); hAura(I + 0.2, sk.b === 'sleep' ? '' : sk.b, 2.2); }
  } else if (sk.type === 'melee') {
    const H = 0.6, a = [-PI / 2 + 0.8, -PI - 0.8];
    PS(st, 0, 11); PS(st, 0.5, 12); PS(st, H - 0.04, 13); DX(st, 0.5, -8);
    const arc = (t, wide, i = 0) => FXP(st, t, { k: 'arc', x: hx - 13, y: FY - 21, r: wide ? 26 : 20, a0: a[i % 2], a1: a[1 - (i % 2)], th: wide ? 8 : 6, sy: wide ? 0.72 : 1, ton, d: 0.24 });
    arc(0.5, id === 'cleave' && lvl >= 2); snd(0.5, 'arrow', 0.3, 1.3);
    if (!lvl) {
      if (v === 0) { PS(st, 0.75, 5); DX(st, 0.75, -15); FXP(st, 0.75, { k: 'dust', x: hx - 16, y: FY, ton: 'dust', d: 0.4 }); snd(0.75, 'fel', 0.3, 1.3); PS(st, 1.6, 0); DX(st, 1.6, -6); }      // hugget missar och hjälten snubblar förbi
      else if (v === 1) {   // vapnet fastnar i halmen
        DX(st, H, -11); AT(st, H, () => { st.tug = 1.5; d.shake = 0.3; play('train', 0.4, 0.8, 0.6); });
        for (let i = 0; i < 4; i++) FXP(st, H + 0.3 + i * 0.3, { k: 'dust', x: D.x + 8, y: D.y + 4, ton: 'spore', d: 0.3 });
        PS(st, H + 1.5, 5); DX(st, H + 1.5, 2); FXP(st, H + 1.5, { k: 'dust', x: hx + 6, y: FY, ton: 'dust', d: 0.4 });
      } else { FXP(st, H, { k: 'hit', x: D.x + 9, y: D.y - 4, ton, d: 0.3, seed: 1 }); bonk(1.3); }
      return;
    }
    const hit1 = (t, big, seed = 1) => { FXP(st, t, { k: 'hit', x: D.x + 8, y: D.y - 4, ton, d: 0.35, big, seed }); snd(t, 'train', big ? 0.5 : 0.35, 1, big ? 0.8 : 1.2); };
    PS(st, 1.15, 0); DX(st, 1.15, 0);
    if (id === 'bash' || id === 'reckless') {
      if (lvl === 1) { hit1(H); spin(H, 5); if (id === 'reckless') { FXP(st, H, { k: 'dust', x: hx - 12, y: FY, ton: 'dust', d: 0.4 }); PS(st, 0.9, 5); DX(st, 0.9, 3); PS(st, 1.3, 0); DX(st, 1.3, 0); } }   // det vårdslösa hugget kostar balansen
      else { FXP(st, H, { k: 'bigimpact', x: D.x + 7, y: D.y - 4, ton, d: 0.5 }); snd(H, 'hit', 0.6, 0.6); spin(H, lvl === 3 ? 24 : 15); straw(st, H, lvl === 3 ? 3 : 1); if (id === 'reckless') { FXP(st, H, { k: 'rocks', x: D.x, y: FY - 2, ton: 'earth', d: 0.7 }); PS(st, 0.95, 5); DX(st, 0.95, 3); PS(st, 1.4, 0); DX(st, 1.4, 0); } }
      if (lvl === 3) { FXP(st, H, { k: 'shock', x: D.x, y: FY + 1, ton: id === 'bash' ? 'gold' : 'fire', d: 0.5, r: 56 }); if (id === 'bash') dAura(H + 0.1, 'stun', 2); else FXP(st, H, { k: 'crack', x: hx - 14, y: FY + 3, x1: D.x - 26, y1: FY + 3, ton: 'fire', d: 1.0, seed: 3 }); }
    } else if (id === 'cleave') {
      hit1(H, lvl >= 2); spin(H, lvl === 1 ? 5 : lvl === 2 ? 13 : 22); if (lvl >= 2) straw(st, H + 0.05, lvl);
      if (lvl === 3) { PS(st, 0.9, 12); PS(st, 0.98, 13); arc(0.9, true, 1); FXP(st, 0.98, { k: 'xslash', x: D.x + 4, y: D.y - 4, ton, d: 0.35, len: 30 }); hit1(0.98, true, 4); FXP(st, 0.98, { k: 'shock', x: D.x, y: FY + 1, ton, d: 0.5, r: 56 }); PS(st, 1.5, 0); DX(st, 1.5, 0); }
    } else if (id === 'pilfer') {
      FXP(st, H, { k: lvl === 1 ? 'claw' : 'xslash', x: D.x + 5, y: D.y - 4, ton: 'steel', d: 0.35, len: 22, dir: -1 }); snd(H, 'hit', 0.35, 1.4); spin(H, 5);
      for (let i = 0; i < (lvl === 3 ? 2 : 1); i++) { FXP(st, H + 0.1 + i * 0.3, { k: 'coins', x: D.x, y: D.y, x1: hx - 6, y1: FY - 24, ton, d: lvl === 1 ? 0.6 : 0.8 }); snd(H + 0.5 + i * 0.3, 'coins', 0.35); }
      if (lvl === 3) FXP(st, H + 0.8, { k: 'twinkle', x: hx - 6, y: FY - 20, ton, d: 0.9 });
    } else if (id === 'twin') {
      const n = lvl === 1 ? 2 : lvl === 2 ? 2 : 4;
      for (let i = 0; i < n; i++) { const t = H + i * 0.22; if (i) { PS(st, t - 0.08, 12); PS(st, t - 0.02, 13); arc(t - 0.08, false, i); } if (lvl > 1) FXP(st, t, { k: 'xslash', x: D.x + 5, y: D.y - 6 + (i % 2) * 6, ton, d: 0.3, len: 22, flip: i % 2 }); hit1(t, lvl === 3, i + 1); if (lvl === 3) FXP(st, t, { k: 'ghost', u: h, pose: 13, x: hx - 8 + 6, y: FY, col: TON.steel[2], d: 0.25 }); }
      spin(H, lvl === 1 ? 4 : 10 + lvl * 3); PS(st, H + n * 0.22 + 0.2, 0); DX(st, H + n * 0.22 + 0.2, 0); if (lvl >= 2) straw(st, H + 0.2, lvl - 1);
    } else {   // venom
      FXP(st, H, { k: 'sting', x: D.x + 6, y: D.y - 4, ton, d: 0.4 }); snd(H, 'hit', 0.35, 1.5); spin(H, 4);
      if (lvl >= 2) dAura(H + 0.1, 'poison', lvl === 3 ? 2.6 : 1.8);
      if (lvl === 3) FXP(st, H + 0.05, { k: 'splat', x: D.x, y: D.y, ton, d: 0.6 });
    }
  } else if (sk.type === 'guard') {
    // en knuff på skölden så att säcken kommer runt, sedan skölden upp
    const B0 = 1.15;
    PS(st, 0, 3); DX(st, 0, -6); FXP(st, 0.12, { k: 'hit', x: D.x + 13, y: D.y - 6, ton: 'steel', d: 0.25, seed: 2 }); snd(0.12, 'hit', 0.3, 1.3);
    if (!lvl && v === 1) { PS(st, 0.3, 5); DX(st, 0.3, -13); FXP(st, 0.3, { k: 'dust', x: hx - 14, y: FY, ton: 'dust', d: 0.4 }); snd(0.3, 'fel', 0.3, 1.3); AT(st, 0.12, () => { d.av = 3; }); return; }   // knuffen tar för hårt: hjälten snubblar
    AT(st, 0.14, () => { d.scr = { t0: 0.14, t1: B0, a0: d.ang, a1: d.ang + PI, av: lvl ? -8 : 7 }; });
    if (!lvl) { PS(st, 0.4, 0); DX(st, 0.4, 0); FXP(st, B0, { k: 'hit', x: hx - 4, y: FY - 34, ton: 'steel', d: 0.35, seed: 4 }); PS(st, B0, 5); DX(st, B0, 5); AT(st, B0, () => { st.stun = 1; play('hit', 0.5, 0.7); }); PS(st, B0 + 0.5, 7); return; }   // skölden kommer upp för sent
    PS(st, 0.4, 7); DX(st, 0.4, 0); FXP(st, 0.45, { k: 'guardup', x: hx - 14, y: FY - 20, ton: 'steel', d: 0.5 }); snd(0.45, 'equip', 0.4, 1.2);
    FXP(st, B0, { k: lvl === 3 ? 'bigimpact' : 'hit', x: hx - 13, y: FY - 24, ton: 'steel', d: 0.4, big: lvl >= 2, seed: 3 }); snd(B0, 'hit', 0.5, 0.9);
    if (lvl === 1) { DX(st, B0, 5); FXP(st, B0, { k: 'dust', x: hx + 8, y: FY, ton: 'dust', d: 0.4 }); }
    else { FXP(st, B0, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); hAura(B0 + 0.1, 'protect', lvl === 3 ? 2.6 : 1.8); }
    if (lvl === 3) FXP(st, B0, { k: 'ringwave', x: hx, y: FY, ton, d: 0.6, r: 80 });
    PS(st, 1.9, 0);
  } else if (sk.type === 'shout') {
    const R0 = 0.6, mx = hx - 9, my = FY - 30;
    PS(st, 0, 11);
    if (!lvl) {   // ett pip och en hostning
      PS(st, R0, 3); FXP(st, R0, { k: 'shout', x: mx, y: my, ton: 'dust', d: 0.3, r: 5 }); snd(R0, 'fel', 0.3, 2);
      PS(st, R0 + 0.4, 5); FXP(st, R0 + 0.4, { k: 'dust', x: mx - 2, y: my + 3, ton: 'dust', d: 0.5 }); FXP(st, R0 + 0.9, { k: 'dust', x: mx - 2, y: my + 3, ton: 'dust', d: 0.5 }); if (v) FXP(st, R0 + 0.3, { k: 'notes', x: mx, y: my, x1: mx - 16, y1: FY + 6, ton: 'ink', d: 0.7 });
      return;
    }
    PS(st, R0, 3); DX(st, R0, -3); FXP(st, R0, { k: 'shout', x: mx, y: my, ton, d: 0.6, r: lvl === 1 ? 13 : 30, full: lvl === 3 }); snd(R0, 'hit', 0.5, 0.6); PS(st, 1.5, lvl >= 2 ? 8 : 0); DX(st, 1.5, 0);
    if (lvl >= 2) { hAura(R0 + 0.1, sk.b, lvl === 3 ? 2.8 : 1.9); FXP(st, R0 + 0.1, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); shake(R0 + 0.2, 0.7); spin(R0 + 0.25, id === 'taunt' ? 7 : 4); }
    if (lvl === 3) { FXP(st, R0, { k: 'ringwave', x: hx, y: FY, ton, d: 0.7, r: 90 }); FXP(st, R0 + 0.2, { k: 'shout', x: mx, y: my, ton, d: 0.6, r: 44, full: true }); straw(st, R0 + 0.3, 2); spin(R0 + 0.3, 16); }
  } else {   // shot
    const R0 = 1.25, ox = hx - 22, oy = FY - 17, fl = 0.26;
    if (sk.proj) {
      const P = sk.proj, T0 = 0.9, f2 = P === 'bult' ? 0.1 : P === 'knife' ? 0.2 : 0.16, kx = hx - 12, ky = FY - 24;
      const stickK = (t, i, dx, dy) => AT(st, t, () => { const [cx, cy] = tgtC(i); st.arrows.push({ x: cx + dx, y: cy + dy, i, k: P }); if (st.arrows.length > 9) st.arrows.shift(); });
      const fly = (t, x1, y1, o = {}) => {
        PS(st, t - 0.1, P === 'bult' ? 3 : 11); PS(st, t, P === 'knife' ? 16 : P === 'bult' ? 14 : 12); if (P !== 'knife' && P !== 'bult') PS(st, t + 0.04, 14); snd(t, 'arrow', 0.5, o.rate || 1);
        if (P === 'knife') FXP(st, t, { k: 'knife', x: kx, y: ky, x1, y1, d: f2, arc: 5, ton: id === 'venom' ? 'venom' : null, dir: o.dir || 1 });
        else if (P === 'bult') FXP(st, t, { k: 'bult', x: ox + 4, y: oy - 3, x1, y1, d: f2, ton });
        else FXP(st, t, { k: 'arrow', x: kx - 2, y: ky - 4, x1, y1, d: f2, harp: true });
        return t + f2;
      };
      const hitT = (t, i, big, dx = 0, dy = 0) => { const [cx, cy] = tgtC(i); FXP(st, t, { k: big ? 'bigimpact' : 'hit', x: cx + dx, y: cy + dy, ton: big ? ton : 'steel', d: big ? 0.45 : 0.3, big, seed: i + 1 }); snd(t, 'hit', big ? 0.5 : 0.3, big ? 0.9 : 1.4); AT(st, t, () => { d.shake = big ? 0.5 : 0.25; d.shakeI = i; }); if (P === 'knife' || P === 'bult') stickK(t, i, dx, dy); };
      const tAura = (t, i, b, len) => AT(st, t, () => { d.tAura = i; d.tAuraB = b; d.auraT = len; });
      const lobFx = (t, x1, y1) => { PS(st, t - 0.1, 4); PS(st, t, 12); PS(st, t + 0.04, 13); snd(t, 'arrow', 0.4, 0.7); FXP(st, t, { k: 'lob', x: kx, y: ky - 4, x1, y1, ton: 'steel', d: 0.3, arc: 26, r: 3 }); return t + 0.3; };
      PS(st, 0, P === 'bult' ? 3 : P === 'bird' || P === 'trap' || P === 'wave' ? 4 : 11); if (P === 'bult') { AT(st, 0, () => { st.aim = T0; }); FXP(st, 0.1, { k: 'gear', x: hx - 8, y: FY - 17, r: 3, d: T0 - 0.15, ton: 'brass', sp: 14 }); }
      if (P === 'wave') FXP(st, 0.1, { k: 'charge', x: hx - 6, y: FY - 44, ton, d: T0 - 0.15 });
      if (!lvl) {
        const self = v === 2, mx = 96;
        if (self) {   // det slinter: saxen smäller vid de egna fötterna, nätet hamnar över en själv, fågeln hackar på sin herre
          if (P === 'trap') { FXP(st, T0, { k: 'trap', x: hx - 10, y: FY + 1, ton, snap: 0.15, d: 1.2 }); PS(st, T0 + 0.15, 5); DX(st, T0 + 0.15, 6); snd(T0 + 0.15, 'trap', 0.6, 1, 0.7, 'equip'); }
          else if (P === 'net') { FXP(st, T0, { k: 'net', x: kx, y: ky - 6, x1: hx, y1: FY - 22, arc: 16, fly: 0.3, d: 1.9, ton, r: 13 }); PS(st, T0 + 0.3, 5); AT(st, T0 + 0.3, () => { st.tug = 1.4; play('fel', 0.35, 1.2); }); }
          else if (P === 'bird') { FXP(st, T0, { k: 'bird', x: kx, y: ky - 14, x1: hx - 4, y1: FY - 38, fly: 0.3, peck: 0.2, d: 1.2, ton }); PS(st, T0 + 0.35, 5); FXP(st, T0 + 0.4, { k: 'hit', x: hx - 4, y: FY - 36, ton: 'steel', d: 0.3, seed: 4 }); AT(st, T0 + 0.4, () => { st.stun = 1; play('hit', 0.4, 1.5); }); }
          else if (P === 'wave') { FXP(st, T0, { k: 'splat', x: hx, y: FY - 30, ton, d: 0.7 }); FXP(st, T0, { k: 'geyser', x: hx, y: FY + 1, ton, d: 0.6, h: 30, w: 16 }); PS(st, T0, 5); DX(st, T0, 4); snd(T0, 'fel', 0.35, 0.9); }
          else { PS(st, T0, 5); DX(st, T0, 3); if (P === 'knife') FXP(st, T0, { k: 'knife', x: kx, y: ky, x1: hx - 16, y1: FY + 2, d: 0.2, arc: 14 }); FXP(st, T0 + 0.1, { k: 'dust', x: hx - 17, y: FY + 2, ton: 'dust', d: 0.4 }); snd(T0, 'fel', 0.3, 1.5); }
        } else if (P === 'trap') { const a = lobFx(T0, mx, FY); FXP(st, a, { k: 'trap', x: mx, y: FY + 1, ton, snap: 0.2, d: 1.5 }); snd(a + 0.2, 'trap', 0.5, 1, 0.8, 'equip'); FXP(st, a, { k: 'dust', x: mx, y: FY, ton: 'dust', d: 0.4 }); snd(a + 0.3, 'fel', 0.3, 1.2); }   // saxen landar halvvägs och smäller i tomma luften
        else if (P === 'net') { PS(st, T0, 12); PS(st, T0 + 0.05, 14); FXP(st, T0, { k: 'net', x: kx, y: ky - 6, x1: mx, y1: FY - 2, arc: 22, fly: 0.3, d: 1.6, ton, r: 9 }); snd(T0 + 0.3, 'fel', 0.3, 1.2); }
        else if (P === 'bird') { PS(st, T0, 8); FXP(st, T0, { k: 'bird', x: kx, y: ky - 14, x1: 150, y1: 10, fly: 0.5, peck: 0.2, d: 0.9, ton }); snd(T0 + 0.3, 'fel', 0.3, 1.6); }                                                                    // fågeln flyger sin väg
        else if (P === 'wave') { PS(st, T0, 13); FXP(st, T0, { k: 'wave', x: hx - 30, y: FY + 2, x1: mx - 30, ton, d: 0.6, h: 9 }); snd(T0, 'fel', 0.3, 1.0); }                                                                                  // en skvätt som rinner ut i sanden
        else if (v === 0) { const a = fly(T0, 92, FY + 3); FXP(st, a, { k: 'dust', x: 92, y: FY + 3, ton: 'dust', d: 0.4 }); snd(a, 'fel', 0.3, 1.3); }
        else { const a = fly(T0, 111, FY - 15); FXP(st, a, { k: 'hit', x: 110, y: FY - 14, ton: 'earth', d: 0.3, seed: 2 }); snd(a, 'hit', 0.4, 0.6); }
        PS(st, 2.0, 0); DX(st, 2.0, 0);
        return;
      }
      const c0 = tgtC(0), c1 = tgtC(1), c2 = tgtC(2);
      if (id === 'twin') {   // två knivar i rad, sedan en på varje tavla, till slut fyra
        const seq = lvl === 1 ? [[0, 3, 6], [-1]] : lvl === 2 ? [[0, 0, -2], [1, 0, 0]] : [[0, 0, -3], [1, 0, 0], [2, 0, 0], [0, 2, 3]];
        seq.forEach(([i, dx, dy], k) => { const t = T0 + k * 0.24; if (i < 0) { const a = fly(t, 50, FY + 2, { dir: -1 }); FXP(st, a, { k: 'dust', x: 50, y: FY + 2, ton: 'dust', d: 0.3 }); } else { const [cx, cy] = tgtC(i), a = fly(t, cx + dx, cy + dy, { dir: k % 2 ? -1 : 1, rate: 1.4 + k * 0.15 }); hitT(a, i, lvl === 3, dx, dy); } });
        if (lvl === 3) FXP(st, T0 + 1.2, { k: 'twinkle', x: c0[0], y: c0[1], ton: 'gold', d: 0.9 });
      } else if (id === 'venom') {   // giftkniven: grön svans, stänk och gift som sitter kvar på tavlan
        const off = lvl === 1 ? [2, 4] : [0, 0], a = fly(T0, c1[0] + off[0], c1[1] + off[1]); hitT(a, 1, false, off[0], off[1]); FXP(st, a, { k: 'splat', x: c1[0], y: c1[1] - 6, ton, d: lvl === 1 ? 0.4 : 0.7 });
        if (lvl >= 2) tAura(a + 0.2, 1, 'poison', lvl === 3 ? 2.6 : 1.8);
        if (lvl === 3) { FXP(st, a, { k: 'ringwave', x: c1[0], y: FY - 6, ton, d: 0.6, r: 60 }); FXP(st, a + 0.2, { k: 'smokepuff', x: c1[0], y: c1[1], ton: 'acid', d: 1.0, r: 9 }); }
      } else if (id === 'javelin') {   // harpunen som kastspjut: rakt i den stora tavlan
        const off = lvl === 1 ? [3, 7] : [0, 0], a = fly(T0, c0[0] + off[0], c0[1] + off[1]); hitT(a, 0, lvl >= 2, off[0], off[1]); FXP(st, a, { k: 'stuck', x: c0[0] + off[0] + 1, y: c0[1] + off[1], d: 0.01 });
        FXP(st, a, { k: 'rope', x: kx, y: ky, x1: c0[0] + off[0] + 3, y1: c0[1] + off[1], d: 0.9, sag: 7 });
        if (lvl === 3) { FXP(st, T0, { k: 'streak', x: kx, y: ky + 8, x1: c0[0], y1: c0[1], d: 0.25, ton, len: 50 }); FXP(st, a, { k: 'shock', x: c0[0], y: FY + 2, ton, d: 0.5, r: 50 }); AT(st, a, () => { d.shake = 0.9; }); }
      } else if (id === 'reel') {   // harpunen fastnar och linan spänns: tavlan rycks mot hjälten
        const a = fly(T0, c0[0], c0[1]); hitT(a, 0, false); FXP(st, a, { k: 'rope', x: kx, y: ky, x1: c0[0] + 3, y1: c0[1], d: lvl === 1 ? 0.6 : 1.2, sag: lvl === 1 ? 8 : 2 });
        PS(st, a + 0.1, 7); DX(st, a + 0.15, 4); AT(st, a + 0.2, () => { d.shake = lvl === 1 ? 0.3 : lvl === 2 ? 0.8 : 1.2; play('equip', 0.4, 0.8); });
        if (lvl >= 2) { FXP(st, a + 0.25, { k: 'dust', x: c0[0] + 8, y: FY + 2, ton: 'dust', d: 0.4 }); FXP(st, a + 0.5, { k: 'dust', x: c0[0] + 10, y: FY + 2, ton: 'dust', d: 0.4 }); }
        if (lvl === 3) { FXP(st, a + 0.6, { k: 'bigimpact', x: c0[0] + 4, y: c0[1], ton, d: 0.45 }); FXP(st, a + 0.6, { k: 'ringwave', x: c0[0], y: FY, ton, d: 0.6, r: 60 }); tAura(a + 0.7, 0, 'stun', 2); }
      } else if (id === 'net') {   // nätet: bredvid, över tavlan, och till slut så att den sitter fast
        PS(st, T0, 12); PS(st, T0 + 0.05, 14); snd(T0, 'arrow', 0.5, 0.6);
        FXP(st, T0, { k: 'net', x: kx, y: ky - 6, x1: c0[0] + (lvl === 1 ? 13 : 0), y1: c0[1] + (lvl === 1 ? 12 : 2), arc: 24, fly: 0.34, d: lvl === 1 ? 1.2 : 2.0, ton, r: lvl === 1 ? 8 : 13 });
        if (lvl >= 2) { AT(st, T0 + 0.34, () => { d.shake = 0.3; d.shakeI = 0; play('hit', 0.3, 0.7); }); tAura(T0 + 0.5, 0, 'slow', lvl === 3 ? 2.6 : 1.8); }
        if (lvl === 3) FXP(st, T0 + 0.34, { k: 'ringwave', x: c0[0], y: FY, ton, d: 0.6, r: 60 });
      } else if (id === 'tide') {   // flodvågen: en liten våg, en som når fram, och en som sköljer över alla tavlorna
        const H2 = lvl === 1 ? 16 : lvl === 2 ? 28 : 40, x1 = lvl === 1 ? 50 : -40, WD = lvl === 1 ? 0.6 : 0.8;
        PS(st, T0 - 0.05, 13); FXP(st, T0, { k: 'wave', x: hx - 30, y: FY + 3, x1, ton, d: WD, h: H2 }); snd(T0, 'zap', 0.4, 0.6);
        [c2, c1, c0].forEach((p, k) => { if (lvl === 1 && k < 2) return; const t = T0 + WD * (hx - 30 - p[0]) / (hx - 30 - x1); AT(st, t, () => { d.shake = 0.4 + lvl * 0.15; d.shakeI = 2 - k; }); if (lvl === 3) FXP(st, t, { k: 'iceshatter', x: p[0], y: p[1], ton: 'ice', d: 0.5 }); else if (lvl === 2) FXP(st, t, { k: 'splat', x: p[0], y: p[1] - 10, ton, d: 0.4 }); });
      } else if (id === 'pierce') {   // bulten går igenom: en tavla, två, alla tre
        const far = lvl === 1 ? c0 : lvl === 2 ? [c0[0] - 14, c0[1] + 2] : [-20, c0[1] + 8];
        if (lvl >= 2) FXP(st, 0.4, { k: 'charge', x: ox + 2, y: oy - 3, ton, d: T0 - 0.4, r: 10, n: 6, g: 1 });
        const a = fly(T0, far[0], far[1]); if (lvl === 3) FXP(st, T0, { k: 'streak', x: ox, y: oy + 4, x1: -20, y1: c0[1] + 10, d: 0.25, ton, len: 60 });
        if (lvl === 3) hitT(T0 + 0.03, 2, false); if (lvl >= 2) hitT(T0 + 0.05, 1, false); hitT(a - 0.01, 0, lvl >= 2);
      } else if (id === 'spread') {   // solfjädern: en bult i tavlan och en i marken, sedan en på varje, sedan med kraft
        if (lvl === 1) { hitT(fly(T0, c0[0] + 2, c0[1] + 6), 0, false, 2, 6); const a = fly(T0 + 0.04, 52, FY + 2); FXP(st, a, { k: 'dust', x: 52, y: FY + 2, ton: 'dust', d: 0.3 }); }
        else [c0, c1, c2].forEach((p, i) => hitT(fly(T0 + i * 0.03, p[0], p[1]), i, lvl === 3));
        if (lvl === 3) FXP(st, T0 + 0.2, { k: 'shock', x: 56, y: FY, ton: 'gold', d: 0.5, r: 60 });
      } else if (id === 'trap') {   // saxen läggs framför tavlan och slår igen om stolpen
        const tx = c0[0] + (lvl === 1 ? 14 : 4), a = lobFx(T0, tx, FY + 1); FXP(st, a, { k: 'trap', x: tx, y: FY + 2, ton, snap: 0.25, d: lvl === 1 ? 1.0 : 1.6 }); snd(a + 0.25, 'trap', 0.6, 1, 0.7, 'equip');
        if (lvl >= 2) { FXP(st, a + 0.25, { k: lvl === 3 ? 'bigimpact' : 'hit', x: tx, y: FY - 4, ton, d: 0.4, big: true, seed: 2 }); AT(st, a + 0.25, () => { d.shake = 0.6; d.shakeI = 0; }); }
        if (lvl === 3) { tAura(a + 0.4, 0, 'stun', 2.2); FXP(st, a + 0.25, { k: 'ringwave', x: tx, y: FY, ton, d: 0.6, r: 50 }); }
      } else {   // gizmo: urverksfågeln hackar en, två, tre gånger på mellantavlan
        const n = lvl, FL = 0.34, PK = 0.22, D2 = FL + n * PK + 0.3;
        PS(st, T0, 8); snd(T0, 'gears', 0.5, 1.2, 1.6, 'equip'); FXP(st, T0, { k: 'bird', x: kx, y: ky - 14, x1: c1[0] + 2, y1: c1[1], fly: FL, peck: PK, d: D2, ton });
        for (let i = 0; i < n; i++) { const t = T0 + FL + i * PK + 0.07; FXP(st, t, { k: 'hit', x: c1[0] + 2, y: c1[1], ton: lvl === 3 ? 'gold' : 'steel', d: 0.25, big: lvl === 3 && i === n - 1, seed: i + 1 }); snd(t, 'hit', 0.3, 1.5 + i * 0.1); AT(st, t, () => { d.shake = 0.25; d.shakeI = 1; }); }
        if (lvl === 3) FXP(st, T0 + D2 - 0.3, { k: 'twinkle', x: c1[0], y: c1[1], ton: 'gold', d: 0.9 });
      }
      PS(st, 2.1, 0); DX(st, 2.1, 0);
      return;
    }
    PS(st, 0, 3); AT(st, 0, () => { st.aim = R0; });
    const stick = (t, i, dx, dy) => AT(st, t, () => { const [cx, cy] = tgtC(i); st.arrows.push({ x: cx + dx, y: cy + dy, i }); if (st.arrows.length > 9) st.arrows.shift(); });
    const shot = (t, x1, y1, arc = 0) => { PS(st, t, 14); FXP(st, t, { k: 'arrow', x: ox, y: oy, x1, y1, d: fl, arc }); snd(t, 'arrow', 0.5); };
    if (!lvl) {
      if (v === 0) { shot(R0, 92, FY + 3, 14); FXP(st, R0 + fl, { k: 'stuck', x: 92, y: FY + 4, d: 2.6 }); FXP(st, R0 + fl, { k: 'dust', x: 92, y: FY + 3, ton: 'dust', d: 0.4 }); snd(R0 + fl, 'fel', 0.3, 1.3); }             // pilen hamnar i marken
      else if (v === 1) { shot(R0, 111, FY - 15, 6); FXP(st, R0 + fl, { k: 'stuck', x: 110, y: FY - 13, d: 2.6 }); FXP(st, R0 + fl, { k: 'hit', x: 110, y: FY - 14, ton: 'earth', d: 0.3, seed: 2 }); snd(R0 + fl, 'hit', 0.4, 0.6); } // pilen fastnar i tunnan
      else { PS(st, R0, 5); DX(st, R0, 3); FXP(st, R0, { k: 'stuck', x: hx - 17, y: FY + 3, d: 2.4 }); FXP(st, R0, { k: 'dust', x: hx - 17, y: FY + 2, ton: 'dust', d: 0.4 }); snd(R0, 'fel', 0.3, 1.5); }                         // strängen slinter
      PS(st, 2.0, 0); DX(st, 2.0, 0);
      return;
    }
    if (lvl >= 3) FXP(st, 0.5, { k: 'charge', x: ox - 6, y: oy, ton: 'gold', d: R0 - 0.5, r: 10, n: 6, g: 2 });
    if (id === 'volley') {
      if (lvl === 1) { const [cx, cy] = tgtC(0); shot(R0, cx + 3, cy + 7); FXP(st, R0 + fl, { k: 'hit', x: cx + 3, y: cy + 7, ton, d: 0.3, seed: 1 }); stick(R0 + fl, 0, 3, 7); PS(st, R0 + 0.15, 3); shot(R0 + 0.3, 50, FY + 2, 10); FXP(st, R0 + 0.3 + fl, { k: 'stuck', x: 50, y: FY + 3, d: 2.2 }); }
      else {
        for (let i = 0; i < 3; i++) { PS(st, R0 + i * 0.1 - 0.05, 3); PS(st, R0 + i * 0.1, 14); FXP(st, R0 + i * 0.1, { k: 'arrow', x: ox, y: oy - 4, x1: ox - 40 - i * 12, y1: -20, d: 0.2 }); snd(R0 + i * 0.1, 'arrow', 0.45, 1 + i * 0.12); }
        const n = lvl === 3 ? 6 : 3;
        for (let i = 0; i < n; i++) { const ti = i % 3, [cx, cy] = tgtC(ti), t = R0 + 0.5 + i * 0.1, dx = i < 3 ? 0 : 3, dy = i < 3 ? (ti - 1) * 2 : 4; FXP(st, t, { k: 'rainarrow', x: cx + dx, y: cy + dy, ton, d: 0.5 }); FXP(st, t + 0.16, { k: 'hit', x: cx + dx, y: cy + dy, ton: 'gold', d: 0.3, seed: i }); stick(t + 0.16, ti, dx, dy); snd(t + 0.16, 'hit', 0.3, 1.4); }
        if (lvl === 3) FXP(st, R0 + 0.9, { k: 'shock', x: 56, y: FY, ton: 'gold', d: 0.5, r: 60 });
      }
    } else {
      const ti = id === 'mark' ? 1 : 0, [cx, cy] = tgtC(ti), off = lvl === 1 ? [2, id === 'mark' ? 4 : 7] : [0, 0], tx = cx + off[0], ty = cy + off[1], I = R0 + fl;
      shot(R0, tx, ty); stick(I, ti, off[0], off[1]); AT(st, I, () => { d.tAura = -1; d.shake = 0.25; d.shakeI = ti; });
      if (lvl === 1) { FXP(st, I, { k: 'hit', x: tx, y: ty, ton: 'steel', d: 0.3, seed: 1 }); snd(I, 'hit', 0.3, 1.4); if (id === 'mark') FXP(st, I + 0.1, { k: 'sigil', x: tx, y: ty, ton, d: 0.62, r: 6 }); }
      else if (id === 'mark') { FXP(st, I, { k: 'hit', x: tx, y: ty, ton: 'steel', d: 0.3, seed: 1 }); FXP(st, I + 0.05, { k: 'sigil', x: tx, y: ty, ton, d: 0.9, r: lvl === 3 ? 13 : 10 }); snd(I, 'zap', 0.4, 0.6); AT(st, I + 0.6, () => { d.tAura = ti; d.tAuraB = 'weak'; d.auraT = lvl === 3 ? 2.6 : 1.8; }); if (lvl === 3) FXP(st, I + 0.3, { k: 'ringwave', x: tx, y: FY - 6, ton, d: 0.6, r: 60 }); }
      else { FXP(st, I, { k: lvl === 3 ? 'bigimpact' : 'hit', x: tx, y: ty, ton, d: 0.45, big: true, seed: 2 }); snd(I, 'hit', 0.5, 1.1); if (lvl === 3) { FXP(st, I, { k: 'ringwave', x: tx, y: FY, ton, d: 0.6, r: 70 }); FXP(st, I + 0.1, { k: 'twinkle', x: tx, y: ty, ton, d: 1.0 }); } }
    }
    PS(st, 2.1, 0);
  }
}

// ---------- rullarnas färdigheter i träningen: färdighetens eget nummer ovanpå grundövningen ----------
// Nivå 1 visar en antydan, nivå 2 det mesta och nivå 3 hela numret. Misslyckandena (nivå 0) är grundövningens.
// X: { st, h, lvl, hx, I (när grundövningen träffar), P (var den träffar), c (de tre tavlorna), f (effekt), at, snd, shake, dAura, hAura, tAura }
const NYX = {
  // ===== Rare
  shieldtoss: ({ f, lvl, hx, P, I, shake }) => {
    f(I - 0.12, { k: 'shieldspin', x: hx - 12, y: FY - 24, x1: P[0] + 6, y1: P[1], arc: 6, d: 0.12, ton: 'steel' }); let t = I;
    if (lvl >= 2) { f(I, { k: 'shieldspin', x: P[0] + 6, y: P[1], x1: P[0] + 4, y1: P[1] - 36, arc: 0, d: 0.16, ton: 'steel' }); f(I + 0.16, { k: 'shieldspin', x: P[0] + 4, y: P[1] - 36, x1: P[0] + 6, y1: P[1], arc: 0, d: 0.12, ton: 'steel' }); f(I + 0.28, { k: 'hit', x: P[0] + 6, y: P[1], ton: 'steel', d: 0.3, big: lvl === 3, seed: 5 }); shake(I + 0.28, 0.5); t = I + 0.28; }
    f(t, { k: 'shieldspin', x: P[0] + 6, y: P[1], x1: hx - 12, y1: FY - 24, arc: 18, d: 0.26, ton: 'steel' });
    if (lvl === 3) f(t, { k: 'stars', x: P[0], y: P[1] - 14, ton: 'bolt', d: 0.5, n: 3 });
  },
  firewall: ({ f, lvl, P, I, dAura }) => { const r = 6 + lvl * 8; f(I, { k: 'flamewall', x: P[0] + r, y: FY + 2, x1: P[0] - r, ton: 'fire', d: 0.6 + lvl * 0.25, h: 12 + lvl * 6 }); if (lvl >= 2) dAura(I + 0.3, 'burn', lvl === 3 ? 2.4 : 1.6); },
  cleanse: ({ f, lvl, P, I }) => { f(I, { k: 'pillar', x: P[0], y: FY, ton: 'water', d: 0.7, w: 8 + lvl * 3 }); if (lvl >= 2) for (let i = 0; i < 4; i++) f(I + 0.1 + i * 0.07, { k: 'glint', x: P[0] - 9 + i * 6, y: P[1] - 6 - ((i * 7) % 16), ton: 'water', d: 0.3 }); if (lvl === 3) f(I + 0.1, { k: 'ringwave', x: P[0], y: FY, ton: 'water', d: 0.6, r: 60 }); },
  knifefan: ({ f, lvl, hx, c, I, snd }) => {
    if (lvl >= 2) [1, 2].forEach((i) => { f(I - 0.2, { k: 'knife', x: hx - 12, y: FY - 24, x1: c[i][0], y1: c[i][1], d: 0.2, arc: 6 + i * 5, ton: 'venom', dir: i % 2 ? -1 : 1 }); f(I, { k: 'hit', x: c[i][0], y: c[i][1], ton: 'venom', d: 0.3, seed: i }); });
    c.slice(0, lvl).forEach((p, i) => f(I + 0.02 + i * 0.03, { k: 'splat', x: p[0], y: p[1] - 4, ton: 'venom', d: 0.5 }));
    if (lvl === 3) for (let i = 0; i < 3; i++) { f(I - 0.2, { k: 'knife', x: hx - 12, y: FY - 24, x1: 44 + i * 22, y1: FY + 3, d: 0.22, arc: 12, dir: 1 }); f(I + 0.02, { k: 'stuck', x: 44 + i * 22, y: FY + 3, d: 1.0 }); }
    snd(I, 'hit', 0.3, 1.6);
  },
  snare: ({ f, lvl, hx, P, I, snd }) => { f(I, { k: 'roots', x: P[0], y: FY + 2, ton: 'heal', d: 0.5 + lvl * 0.25 }); snd(I, 'equip', 0.35, 0.7); if (lvl >= 2) f(I - 0.26, { k: 'trail', x: hx - 22, y: FY - 17, x1: P[0], y1: P[1], d: 0.36, ton: 'heal' }); if (lvl === 3) f(I + 0.1, { k: 'ringwave', x: P[0], y: FY, ton: 'heal', d: 0.6, r: 50 }); },
  bloodthirst: ({ f, lvl, hx, P, I, at }) => { for (let i = 0; i <= lvl; i++) f(I + 0.1 + i * 0.06, { k: 'ball', x: P[0] + 6, y: P[1] - 4 + i * 3, x1: hx - 2, y1: FY - 22, d: 0.3, ton: 'blood', arc: 10 + i * 6, r: 2 }); f(I + 0.45, { k: 'healglow', x: hx, y: FY - 20, ton: 'blood', d: 0.4 + lvl * 0.2 }); at(I + 0.45, () => play('heal', 0.35, 0.9)); },
  offkey: ({ f, lvl, hx, P, I }) => { f(I, { k: 'crackle', x: P[0], y: P[1], ton: 'dark', d: 0.5, r: 8 + lvl * 2 }); if (lvl >= 2) f(I - 0.5, { k: 'ringwave', x: hx - 4, y: FY - 26, ton: 'dark', d: 0.6, r: 50 + lvl * 20 }); },
  frostflask: ({ f, lvl, P, I, snd }) => { f(I, { k: 'iceform', x: P[0], y: P[1], ton: 'ice', d: 0.4 }); if (lvl >= 2) { f(I + 0.3, { k: 'iceshatter', x: P[0], y: P[1], ton: 'ice', d: 0.5 }); snd(I + 0.3, 'hit', 0.35, 1.6); } if (lvl === 3) [-14, 14].forEach((ox, i) => { f(I + 0.1 + i * 0.1, { k: 'iceform', x: P[0] + ox, y: P[1] + 6, ton: 'ice', d: 0.4 }); f(I + 0.42 + i * 0.1, { k: 'iceshatter', x: P[0] + ox, y: P[1] + 6, ton: 'ice', d: 0.5 }); }); },
  anchor: ({ f, lvl, hx, P, I, tAura, at, d }) => { f(I - 0.3, { k: 'anchor', x: hx - 12, y: FY - 30, x1: P[0] + 2, y1: P[1] - 2, arc: 40, fly: 0.3, d: 0.75, ton: 'steel' }); f(I, { k: 'shock', x: P[0], y: FY + 2, ton: 'dust', d: 0.45, r: 26 + lvl * 8 }); at(I, () => { d.shake = 0.4 + lvl * 0.25; d.shakeI = 0; }); if (lvl >= 2) f(I, { k: 'rocks', x: P[0], y: FY + 2, ton: 'earth', d: 0.6 }); if (lvl === 3) tAura(I + 0.2, 0, 'stun', 2); },
  needle: ({ f, lvl, P, I, dAura }) => { f(I + 0.04, { k: 'sigil', x: P[0], y: P[1] - 4, ton: 'dark', d: 0.5 + lvl * 0.15, r: 6 + lvl * 2 }); if (lvl >= 2) f(I - 0.02, { k: 'streak', x: P[0] - 22, y: P[1] - 4, x1: P[0] + 26, y1: P[1] - 4, d: 0.22, ton: 'shade', len: 34 }); if (lvl === 3) dAura(I + 0.5, 'weak', 2.2); },
  blastbolt: ({ f, lvl, c, I, at, d, snd }) => {
    const p = c[0]; f(I, { k: 'explode', x: p[0], y: p[1], ton: 'fire', d: 0.4 + lvl * 0.1 }); snd(I, 'hit', 0.5, 0.7); if (lvl >= 2) f(I, { k: 'shock', x: p[0], y: FY + 2, ton: 'fire', d: 0.45, r: 30 + lvl * 8 });
    c.slice(1, lvl).forEach((q, i) => { f(I + 0.02, { k: 'gear', x: p[0], y: p[1], r: 2, vx: (q[0] - p[0]) * 5, vy: (q[1] - p[1]) * 5 - 30, g: 200, d: 0.2, ton: 'brass', sp: 20 }); f(I + 0.14 + i * 0.05, { k: 'hit', x: q[0], y: q[1], ton: 'fire', d: 0.3, seed: i }); at(I + 0.14 + i * 0.05, () => { d.shake = 0.4; d.shakeI = i + 1; }); });
  },
  // ===== Very rare
  fortress: ({ f, lvl, hx, I, snd }) => { f(I - 0.65, { k: 'shieldwall', x: hx - 17, y: FY + 1, ton: 'steel', d: 1.3 }); snd(I - 0.6, 'block', 0.4, 0.85, 0.8, 'equip'); if (lvl >= 2) f(I - 0.55, { k: 'shieldwall', x: hx - 25, y: FY + 3, ton: 'gold', d: 1.2 }); if (lvl === 3) { f(I, { k: 'chain', pts: [[hx - 6, FY - 22], [DUM + 8, FY - 24]], ton: 'gold', d: 0.9, grow: 0.2, sag: 5 }); f(I, { k: 'shock', x: hx - 12, y: FY + 1, ton: 'gold', d: 0.5, r: 50 }); } },
  blizzard: ({ f, lvl, P, I, snd }) => { f(0.85, { k: 'blizz', x: 0, y: 0, ton: 'ice', d: 1.5, n: 14 * lvl }); snd(0.9, 'ice', 0.35, 1, 1.6, 'zap'); if (lvl >= 2) [-15, 15].forEach((ox, i) => { f(I + 0.12 + i * 0.1, { k: 'iceform', x: P[0] + ox, y: P[1] + 5, ton: 'ice', d: 0.4 }); if (lvl === 3) f(I + 0.5 + i * 0.1, { k: 'iceshatter', x: P[0] + ox, y: P[1] + 5, ton: 'ice', d: 0.5 }); }); },
  lightpillar: ({ f, lvl, hx, P, I, shake }) => { f(I, { k: 'pillar', x: P[0], y: FY, ton: 'holy', d: 0.8, w: 12 + lvl * 4 }); shake(I, 0.3 + lvl * 0.2); f(I + 0.3, { k: 'ball', x: P[0], y: P[1] - 10, x1: hx, y1: FY - 22, d: 0.26, ton: 'holy', arc: 22, r: 2 }); f(I + 0.56, { k: 'healglow', x: hx, y: FY - 20, ton: 'heal', d: 0.5 + lvl * 0.15 }); if (lvl === 3) f(I + 0.1, { k: 'halo', x: P[0], y: FY - 50, ton: 'holy', d: 0.9 }); },
  ambush: ({ f, lvl, hx, P, I }) => { f(0.05, { k: 'smokepuff', x: hx, y: FY - 14, ton: 'smoke', d: 0.5, r: 7 + lvl * 2, n: 6 }); if (lvl >= 2) f(I, { k: 'explode', x: P[0] + 4, y: P[1] - 4, ton: 'venom', d: 0.45 }); if (lvl === 3) { f(I, { k: 'bigimpact', x: P[0] + 4, y: P[1] - 4, ton: 'gold', d: 0.45 }); f(I, { k: 'ringwave', x: P[0], y: FY, ton: 'venom', d: 0.6, r: 60 }); } },
  ricochet: ({ f, lvl, c, I, at, d, snd }) => {
    if (lvl === 1) { f(I, { k: 'arrow', x: c[0][0], y: c[0][1], x1: c[0][0] - 18, y1: c[0][1] - 44, d: 0.22 }); return; }
    let t = I; for (let i = 1; i < lvl; i++) { const a = c[i - 1], b = c[i]; f(t, { k: 'arrow', x: a[0], y: a[1], x1: b[0], y1: b[1], d: 0.14, arc: 12 }); f(t, { k: 'trail', x: a[0], y: a[1], x1: b[0], y1: b[1], d: 0.4, ton: 'gold' }); t += 0.14; f(t, { k: 'hit', x: b[0], y: b[1], ton: 'gold', d: 0.3, seed: i, big: lvl === 3 }); snd(t, 'equip', 0.35, 1.3 + i * 0.2); const k = i; at(t, () => { d.shake = 0.4; d.shakeI = k; }); t += 0.06; }
  },
  whirlwind: ({ f, lvl, hx, I, snd }) => { f(I - 0.1, { k: 'tornado', x: hx - 10, y: FY - 2, ton: 'steel', d: 0.3 + lvl * 0.25, r: 16 + lvl * 3, h: 28 + lvl * 6 }); for (let r = 0; r < lvl; r++) { f(I + r * 0.25, { k: 'arc', x: hx - 10, y: FY - 20, r: 26, a0: -PI, a1: PI, th: 6, sy: 0.6, ton: r === 2 ? 'blood' : 'steel', d: 0.25 }); snd(I + r * 0.25, 'arrow', 0.35, 0.8 + r * 0.15); } },
  encore: ({ f, lvl, P, I }) => { f(I, { k: 'pillar', x: P[0], y: FY, ton: 'gold', d: 0.8, w: 12 + lvl * 3 }); if (lvl >= 2) f(I + 0.1, { k: 'twinkle', x: P[0], y: P[1], ton: 'gold', d: 1.0 }); if (lvl === 3) f(I + 0.1, { k: 'ringwave', x: P[0], y: P[1], ton: 'gold', d: 0.5, r: 30 }); },
  chainreact: ({ f, lvl, P, I, snd, shake }) => { [[-17, 7, 'acid'], [18, -9, 'fire']].slice(0, lvl - 1).forEach(([ox, oy, ton], i) => { const t = I + 0.22 + i * 0.2; f(t - 0.08, { k: 'zapline', x: P[0], y: P[1], x1: P[0] + ox, y1: P[1] + oy, ton: 'acid', d: 0.2, seed: i + 2 }); f(t, { k: 'explode', x: P[0] + ox, y: P[1] + oy, ton, d: 0.5 }); snd(t, 'hit', 0.45, 0.9 + i * 0.15); shake(t, 0.6); }); if (lvl === 1) f(I + 0.1, { k: 'crackle', x: P[0], y: P[1], ton: 'acid', d: 0.4, r: 10 }); },
  chainharpoon: ({ f, lvl, hx, c, I, at, d }) => { const pts = [[hx - 12, FY - 24], ...c.slice(0, lvl).map((p) => [p[0] + 2, p[1]])]; f(I - 0.05, { k: 'chain', pts, ton: 'steel', d: 1.1, grow: 0.1 * lvl, sag: 3 }); for (let i = 1; i < lvl; i++) { const k = i; f(I + i * 0.1, { k: 'hit', x: c[i][0], y: c[i][1], ton: 'steel', d: 0.3, seed: i }); at(I + 0.45, () => { d.shake = 0.8; d.shakeI = k; }); } },
  shadowclone: ({ f, lvl, h, hx }) => { f(0.6, { k: 'circle', x: hx + 8, y: FY + 1, ton: 'shade', d: 1.0, r: 13 }); for (let i = 0; i < lvl; i++) f(0.7 + i * 0.12, { k: 'ghost', u: h, pose: i ? 7 : 0, x: hx + 11 + i * 9, y: FY, col: TON.shade[2], d: 1.4 - i * 0.2 }); },
  turret: ({ st, f, at, snd, lvl, hx, c, d }) => {   // tornet kastas ner, fälls upp och skjuter: en bult snett, två bultar, tre rakt i prick
    PS(st, 0, 4); f(0.1, { k: 'gear', x: hx - 8, y: FY - 40, r: 3, d: 0.4, ton: 'brass', sp: 18 }); PS(st, 0.5, 12); PS(st, 0.56, 13);
    f(0.52, { k: 'lob', x: hx - 6, y: FY - 28, x1: hx + 16, y1: FY - 4, ton: 'brass', d: 0.26, arc: 20, r: 3 }); f(0.78, { k: 'dust', x: hx + 16, y: FY, ton: 'dust', d: 0.3 }); f(0.78, { k: 'castflash', x: hx + 18, y: FY - 8, ton: 'brass', d: 0.2 }); snd(0.78, 'equip', 0.6, 0.8);
    at(0.8, () => { st.ha = 'turret'; st.haT = 2.4; }); PS(st, 0.95, lvl >= 2 ? 8 : 0);
    for (let i = 0; i < lvl; i++) { const t = 1.15 + i * 0.3, p = c[i % 3], off = lvl === 1 ? [3, 7] : [0, 0], k = i % 3; f(t, { k: 'bult', x: hx + 11, y: FY - 7, x1: p[0] + off[0], y1: p[1] + off[1], d: 0.1, ton: 'gold' }); f(t, { k: 'castflash', x: hx + 11, y: FY - 7, ton: 'gold', d: 0.1 }); f(t + 0.1, { k: 'hit', x: p[0] + off[0], y: p[1] + off[1], ton: lvl === 3 ? 'gold' : 'steel', d: 0.3, big: lvl === 3, seed: i + 1 }); snd(t, 'arrow', 0.45, 1.5 + i * 0.1); at(t + 0.1, () => { d.shake = 0.3; d.shakeI = k; play('hit', 0.3, 1.4); }); }
    if (lvl === 3) { for (let i = 0; i < 3; i++) f(0.8 + i * 0.05, { k: 'gear', x: hx + 16, y: FY - 8, r: 2, vx: (i - 1) * 40, vy: -70, g: 240, d: 0.45, ton: 'brass', sp: 20 }); f(2.0, { k: 'twinkle', x: c[1][0], y: c[1][1], ton: 'gold', d: 0.8 }); }
    PS(st, 2.2, 0);
  },
  // ===== Legendary
  titan: ({ f, lvl, hx, P, I, shake }) => { f(I, { k: 'shock', x: P[0], y: FY + 1, ton: 'gold', d: 0.6, r: 36 + lvl * 14 }); shake(I, 0.5 + lvl * 0.2); if (lvl >= 2) { f(I + 0.1, { k: 'rocks', x: P[0], y: FY, ton: 'earth', d: 0.7 }); f(I, { k: 'crack', x: hx - 14, y: FY + 3, x1: P[0] - 22, y1: FY + 3, ton: 'gold', d: 1.0, seed: 3 }); } if (lvl === 3) { f(I + 0.3, { k: 'shieldwall', x: hx - 17, y: FY + 1, ton: 'gold', d: 1.0 }); f(I + 0.1, { k: 'scar', s: 'crack', x: P[0], y: FY + 2, r: 30, ton: 'earth', d: 1.7 }); } },
  meteor: ({ f, lvl, P, I, shake, snd }) => { f(I - 0.45, { k: 'meteor', x: P[0], y: P[1], ton: 'fire', d: 0.47, fall: 0.45, r: 3 + lvl * 2 }); f(I, { k: 'shock', x: P[0], y: FY + 1, ton: 'fire', d: 0.5, r: 30 + lvl * 14 }); shake(I, 0.5 + lvl * 0.2); snd(I, 'hit', 0.6, 0.5); if (lvl >= 2) { f(I, { k: 'explode', x: P[0], y: P[1], ton: 'fire', d: 0.8, big: 1 }); f(I + 0.15, { k: 'flamewall', x: P[0] + 26, y: FY + 2, x1: P[0] - 26, ton: 'fire', d: 1.0, h: 16 }); } if (lvl === 3) { f(I + 0.05, { k: 'rocks', x: P[0], y: FY, ton: 'earth', d: 0.8 }); f(I + 0.2, { k: 'scar', s: 'fire', x: P[0], y: FY + 2, r: 28, ton: 'fire', d: 1.6 }); } },
  angel: ({ f, lvl, hx, P }) => { for (let i = 0; i < 1 + lvl; i++) f(1.3 + i * 0.14, { k: 'feather', x: P[0] - 12 + i * 8, y: FY - 58, ton: 'holy', d: 1.0, seed: i }); if (lvl >= 2) f(0.9, { k: 'seraph', x: P[0] + 14, y: FY - 72, ton: 'holy', d: 1.6 }); if (lvl === 3) { f(1.5, { k: 'halo', x: hx, y: FY - 48, ton: 'holy', d: 1.0 }); f(1.3, { k: 'scar', s: 'light', x: P[0] + 14, y: FY + 2, r: 34, ton: 'holy', d: 1.6 }); } },
  thousand: ({ f, lvl, hx, c, I, snd, at, d }) => {
    const n = lvl * 2; for (let i = 0; i < n; i++) { const p = c[i % 3], t = I + 0.1 + i * 0.09, k = i % 3; f(t - 0.13, { k: 'knife', x: hx - 12, y: FY - 26, x1: p[0] + (i % 2) * 3, y1: p[1] - 3 + (i % 3) * 3, d: 0.13, arc: 3, ton: 'venom', dir: i % 2 ? -1 : 1 }); f(t, { k: 'hit', x: p[0], y: p[1], ton: 'venom', d: 0.25, seed: i }); snd(t, 'hit', 0.25, 1.5 + i * 0.05); at(t, () => { d.shake = 0.3; d.shakeI = k; }); if (lvl >= 2 && i % 2) { f(t - 0.1, { k: 'knife', x: hx - 12, y: FY - 26, x1: 40 + i * 9, y1: FY + 3, d: 0.16, arc: 6, dir: 1 }); f(t + 0.06, { k: 'stuck', x: 40 + i * 9, y: FY + 3, d: 1.0 }); } }
    if (lvl === 3) { const t = I + 0.2 + n * 0.09; c.forEach((p) => f(t, { k: 'explode', x: p[0], y: p[1], ton: 'venom', d: 0.5 })); f(t, { k: 'coins', x: c[0][0], y: c[0][1], x1: hx - 6, y1: FY - 24, d: 0.7 }); snd(t + 0.4, 'coins', 0.35); f(t, { k: 'scar', s: 'dark', x: 56, y: FY + 3, r: 34, ton: 'venom', d: 1.3 }); }
  },
  starshot: ({ f, lvl, hx, c, I, snd }) => { f(I - 0.02, { k: 'beam', x: hx - 22, y: FY - 17, x1: -20, y1: c[0][1], ton: 'gold', d: 0.45, w: 3 + lvl * 2 }); snd(I - 0.02, 'zap', 0.4, 1.2); c.slice(0, lvl).forEach((p, i) => f(I + 0.03 + i * 0.03, { k: 'twinkle', x: p[0], y: p[1], ton: 'gold', d: 0.8 })); if (lvl >= 2) for (let i = 0; i < 5; i++) f(0.5 + i * 0.1, { k: 'fallstar', x: hx - 30 + ((i * 17) % 20), y: FY - 22 + ((i * 7) % 10), T: ['#ffffff', '#fff8a0', '#f0c8ff', '#a874d0', '#52307c', '#2a1848'], d: 0.4, fall: 0.2, seed: i }); if (lvl === 3) f(I + 0.1, { k: 'scar', s: 'light', x: 56, y: FY + 3, r: 36, ton: 'gold', d: 1.5 }); },
  mountain: ({ f, lvl, hx, P, I, shake }) => { f(I, { k: 'shock', x: P[0], y: FY + 1, ton: 'fire', d: 0.6, r: 36 + lvl * 16 }); shake(I, 0.6 + lvl * 0.2); if (lvl >= 2) { f(I, { k: 'rocks', x: P[0], y: FY, ton: 'earth', d: 0.9 }); f(I, { k: 'explode', x: P[0], y: FY - 8, ton: 'fire', d: 0.5 }); } if (lvl === 3) { f(I, { k: 'crack', x: P[0], y: FY + 3, x1: P[0] - 34, y1: FY + 4, ton: 'fire', d: 1.0, seed: 5 }); f(I, { k: 'crack', x: P[0], y: FY + 3, x1: hx + 30, y1: FY + 4, ton: 'fire', d: 1.0, seed: 8 }); f(I + 0.1, { k: 'scar', s: 'crack', x: P[0], y: FY + 2, r: 30, ton: 'blood', d: 1.7 }); } },
  symphony: ({ f, lvl, hx, I, snd }) => { for (let i = 0; i < lvl * 4; i++) f(0.2 + i * 0.09, { k: 'bignote', x: hx + 2, y: FY - 30, a: i * 2.4, i, ton: ['gold', 'water', 'heal'][i % 3], d: 0.9 }); ['gold', 'blood', 'heal', 'water'].slice(0, lvl + 1).forEach((ton, i) => { f(I - 0.3 + i * 0.22, { k: 'ringwave', x: hx - 4, y: FY - 28, ton, d: 0.7, r: 60 + lvl * 25 }); snd(I - 0.3 + i * 0.22, 'heal', 0.3, 0.8 + i * 0.15); }); if (lvl === 3) for (let i = 0; i < 5; i++) f(0.3 + i * 0.08, { k: 'smokepuff', x: 20 + i * 40, y: 12 + (i % 2) * 6, ton: 'steel', d: 2.0, r: 11, n: 6, seed: i }); },
  sageflask: ({ f, lvl, hx, P, I, snd }) => { f(I, { k: 'explode', x: P[0], y: P[1] - 14, ton: 'gold', d: 0.5 }); f(I + 0.12, { k: 'explode', x: P[0] - 6, y: P[1] + 2, ton: 'acid', d: 0.5 }); if (lvl >= 2) { f(I + 0.2, { k: 'smokepuff', x: P[0], y: P[1] - 6, ton: 'acid', d: 1.0, r: 12, n: 8 }); f(I + 0.2, { k: 'burn', x: P[0], y: P[1], ton: 'acid', d: 0.9 }); f(I + 0.6, { k: 'healglow', x: hx, y: FY - 20, ton: 'heal', d: 0.7 }); snd(I + 0.6, 'heal', 0.35); } if (lvl === 3) { f(I + 0.4, { k: 'smokepuff', x: hx - 14, y: FY - 16, ton: 'heal', d: 0.8, r: 9, n: 6 }); f(I + 0.3, { k: 'scar', s: 'fire', x: P[0], y: FY + 2, r: 28, ton: 'acid', d: 1.5 }); } },
  maelstrom: ({ f, lvl, c, I, snd }) => { const mx = Math.round((c[0][0] + c[2][0]) / 2); f(I - 0.2, { k: 'vortex', x: mx, y: FY + 4, ton: 'water', d: 1.3, r: 18 + lvl * 10 }); snd(I - 0.2, 'water', 0.4, 1, 0.5, 'zap'); if (lvl >= 2) f(I + 0.4, { k: 'geyser', x: mx, y: FY + 4, ton: 'water', d: 0.7, h: 30 + lvl * 14, w: 14 + lvl * 4 }); if (lvl === 3) { c.forEach((p, i) => f(I + 0.5 + i * 0.05, { k: 'iceshatter', x: p[0], y: p[1], ton: 'ice', d: 0.5 })); f(I + 0.9, { k: 'scar', s: 'ice', x: mx, y: FY + 4, r: 40, ton: 'ice', d: 1.3 }); } },
  midnight: ({ f, lvl, hx, P, I, snd }) => { if (lvl >= 2) { f(0.25, { k: 'eclipse', x: Math.round(SW / 2), y: 20, ton: 'shade', d: 1.9, r: 8 + lvl }); snd(0.25, 'fail', 0.3, 0.6); } f(I, { k: 'streak', x: P[0] + 30, y: P[1] - 4, x1: P[0] - 26, y1: P[1] - 4, d: 0.3, ton: 'shade', len: 40 + lvl * 10 }); if (lvl === 3) { f(I + 0.9, { k: 'xslash', x: P[0], y: P[1] - 4, ton: 'shade', d: 0.34, len: 38 }); f(I + 0.92, { k: 'hit', x: P[0], y: P[1] - 4, ton: 'shade', big: 1, d: 0.36 }); f(I + 1.0, { k: 'smokepuff', x: hx, y: FY - 16, ton: 'shade', d: 0.8, r: 13, n: 8 }); f(I + 0.3, { k: 'scar', s: 'dark', x: P[0], y: FY + 2, r: 30, ton: 'shade', d: 1.6 }); } },
  masterwork: ({ f, lvl, hx, c, I, snd }) => {
    f(0.2, { k: 'gear', x: hx + 12, y: FY - 30, r: 5 + lvl * 2, d: 1.9, ton: 'brass', sp: 9 }); snd(0.2, 'gears', 0.5, 1, 0.5, 'equip');
    if (lvl === 1) { f(I + 0.1, { k: 'burn', x: c[0][0], y: c[0][1], ton: 'fire', d: 0.6 }); return; }
    const dx = Math.min(SW - 40, hx - 4), dy = FY - 62; f(0.3, { k: 'dragon', x: dx, y: dy, ton: 'brass', d: 1.8, open: 0.5 }); f(0.85, { k: 'breath', x: dx - 14, y: dy + 2, x1: c[2][0] - 10, y1: c[1][1], ton: 'fire', d: 0.8 }); snd(0.85, 'fire', 0.5, 1, 0.5, 'zap');
    c.forEach((p, i) => f(1.1 + (2 - i) * 0.09, { k: 'burn', x: p[0], y: p[1], ton: 'fire', d: 0.6 }));
    if (lvl === 3) { c.forEach((p, i) => f(1.5 + i * 0.05, { k: 'trap', x: p[0], y: FY + 3, ton: 'steel', snap: 0.2, d: 0.7 })); snd(1.7, 'trap', 0.6, 1, 0.7, 'equip'); f(1.3, { k: 'scar', s: 'fire', x: 56, y: FY + 3, r: 36, ton: 'fire', d: 1.3 }); }
  },
};
// när grundövningen träffar, per sorts färdighet
const IMPACT = { cast: 1.36, throw: 1.2, song: 1.5, melee: 0.6, guard: 1.15, shout: 0.6, blink: 1.0, shot: 1.51 };
function buildTry(st, h, id, pl) {
  const sk = SKX[id] || SKX.ember;
  if (!sk.as) { buildTry0(st, h, id, pl, sk); return; }
  const lvl = st.lvl, d = st.d, hx = st.x, c = [tgtC(0), tgtC(1), tgtC(2)], own = NYX[id];
  if (!(lvl && sk.own)) buildTry0(st, h, sk.as, pl, sk);
  if (!lvl || !own) return;
  const I = sk.type === 'shot' && sk.proj ? (sk.proj === 'knife' ? 1.1 : sk.proj === 'bult' ? 1.0 : sk.proj === 'wave' ? 1.2 : 1.06) : sk.type === 'blink' ? (sk.as === 'vanish' ? 0.6 : sk.as === 'dance' ? 0.72 : lvl === 1 ? 0.87 : 1.13) : IMPACT[sk.type];
  const P = sk.type === 'shot' ? c[sk.as === 'mark' ? 1 : 0] : sk.type === 'guard' || sk.type === 'shout' ? [hx, FY - 22] : [DUM, FY - 22];
  own({ st, h, lvl, hx, d, I, P, c, f: (dl, o) => FXP(st, dl, o), at: (t, fn) => AT(st, t, fn), snd: (t, n, vol = 0.4, rate = 1, ar, an) => AT(st, t, () => play(n, vol, rate, ar, an)),
    shake: (t, s) => AT(st, t, () => { d.shake = Math.max(d.shake, s); }), dAura: (t, b, len = 1.8) => AT(st, t, () => { d.aura = b; d.auraT = len; }), hAura: (t, b, len = 1.8) => AT(st, t, () => { st.ha = b; st.haT = len; }),
    tAura: (t, i, b, len) => AT(st, t, () => { d.tAura = i; d.tAuraB = b; d.auraT = len; }) });
}

function enter(st, h, id, f, force) {
  const ph = SEQ[st.seq], pl = placeOf(h), sk = SKX[id] || SKX.ember, d = st.d;
  st.ph = ph; st.t = 0; st.q = []; st.poses = []; st.dxs = []; st.dur = DUR[ph]; st.mark = null; st.tug = 0; st.aim = 0; st.flips = []; st.hide = false;
  const spot = spotOf(sk, pl);
  if (ph === 'study' || ph === 'think') { st.x = DESK; st.flip = true; st.soot = 0; st.stun = 0; d.ang %= TAU; }
  else if (ph === 'go' || ph === 'rush') { st.x0 = DESK; st.x1 = spot; st.flip = false; if (ph === 'go') st.dur = Math.max(0.6, (DESK - spot) / 58); else FXP(st, 0, { k: 'dust', x: DESK + 4, y: FY, ton: 'dust', d: 0.35 }); }
  else if (ph === 'back') {
    st.x0 = st.x + dxAt(st0dx, 99); st.x1 = DESK; st.flip = true; st.dur = Math.max(0.6, (DESK - st.x0) / 58); st.ha = ''; st.stun = 0;
    if (d.down) { d.down = false; d.shake = 0.3; FXP(st, 0, { k: 'dust', x: DUM, y: FY, ton: 'dust', d: 0.4 }); }
  } else if (ph === 'try') {
    st.x = spot; st.flip = false; st.n++;
    st.lvl = force?.lvl ?? levelOf(f, st.seq > 4); st.v = force?.v ?? (st.n + Math.floor(hs(st.n, h.id) * 3)) % 3;
    buildTry(st, h, id, pl);
    st.poses.sort((a, b) => a[0] - b[0]); st.dxs.sort((a, b) => a[0] - b[0]);
    const last = Math.max(0, ...st.q.map((e) => e.t), ...st.fx.map((e) => -e.t + (e.d || 0.6) * 0.6));
    st.dur = Math.max(2.2, Math.min(3.4, last + 0.35));
  } else if (ph === 'react') {
    const L0 = st.lvl;
    st.x += st0dx.length ? st0dx[st0dx.length - 1][1] : 0;
    if (!L0) { st.mark = 'q'; PS(st, st.stun ? 0.7 : 0.25, 15); PS(st, 1.25, 0); PS(st, 1.5, 15); if (st.stun || st.soot) PS(st, 0, 5); AT(st, 0.25, () => play('fel', 0.35, 0.8)); }
    else if (L0 === 1) { st.mark = 'hm'; PS(st, 0.2, 4); PS(st, 1.2, 0); st.dur = 1.6; }
    else { st.mark = L0 === 3 ? 'star' : 'ok'; PS(st, 0, 8); FXP(st, 0.1, { k: 'twinkle', x: st.x, y: FY - 20, ton: 'gold', d: 1.8 }); if (L0 === 3) FXP(st, 0.1, { k: 'ringwave', x: st.x, y: FY, ton: 'gold', d: 0.7, r: 60 }); AT(st, 0.05, () => play('success', L0 === 3 ? 0.5 : 0.35)); if (hallLv(pl) === 4) AT(st, 0.3, () => play('levelup', 0.3, 1.2)); }
  } else if (ph === 'idea') { st.x = DESK; st.flip = true; st.mark = 'bulb'; PS(st, 0, 8); PS(st, 0.7, 4); AT(st, 0.02, () => { play('equip', 0.6, 1.7); play('coins', 0.3, 1.3); }); FXP(st, 0.05, { k: 'castflash', x: DESK + 2, y: FY - 56, ton: 'gold', d: 0.3 }); }
  st0dx = st.dxs;
}
let st0dx = [];
const dxAt = (list, t) => { let v = 0; for (const [tt, dx] of list) if (tt <= t) v = dx; return v; };

function stepScene(st, h, id, f, dt, force) {
  if (!st.ph) enter(st, h, id, f, force);
  st.t += dt; st.age += dt;
  st.q.sort((a, b) => a.t - b.t);
  while (st.q.length && st.q[0].t <= st.t) st.q.shift().fn();
  st.fx = st.fx.filter((e) => (e.t += dt) < (e.d || 0.6));
  const d = st.d;
  d.shake = Math.max(0, d.shake - dt); d.auraT = Math.max(0, d.auraT - dt); if (!d.auraT) { d.aura = ''; d.tAura = -1; } d.healed = Math.max(0, d.healed - dt);
  st.haT = Math.max(0, st.haT - dt); if (!st.haT) st.ha = '';
  st.tug = Math.max(0, st.tug - dt);
  if (d.scr && st.ph === 'try') { const k = cl((st.t - d.scr.t0) / (d.scr.t1 - d.scr.t0)); d.ang = d.scr.a0 + (d.scr.a1 - d.scr.a0) * k * k; if (k >= 1) { d.av = d.scr.av; d.scr = null; } }
  else { d.scr = null; d.ang += d.av * dt; d.av *= Math.pow(0.3, dt); if (Math.abs(d.av) < 3) { const tg = Math.round(d.ang / TAU) * TAU; d.ang += (tg - d.ang) * Math.min(1, dt * 4); d.av *= Math.pow(0.05, dt); } }
  if (st.ph === 'go' || st.ph === 'back' || st.ph === 'rush') { const k = cl(st.t / st.dur); st.x = st.x0 + (st.x1 - st.x0) * k; }
  if (st.t >= st.dur) { if (st.ph === 'go' || st.ph === 'rush' || st.ph === 'back') st.x = st.x1; st.seq = (st.seq + 1) % SEQ.length; enter(st, h, id, f, force); }
}

// ======================================================================= RITNINGEN
// det som rör sig på platsen (hallar.js): olika per nivå. st = slingans läge, så att rummet kan svara när hjälten lyckas
function drawAmbient(c, x0, y0, pl, t, st) { hallAmbient(c, x0, y0, pl, hallLv(pl), t, st); }
// ett stycke bild som lutar: raderna skjuts i sidled från fästet (hela bildpunkter, ingen vridning)
function sheared(c, im, x, y, k, fromTop) { for (let r = 0; r < im.height; r += 2) c.drawImage(im, 0, r, im.width, 2, x + Math.round(k * (fromTop ? r : im.height - r)), y + r, im.width, 2); }
// en pil som sitter i en tavla (spetsen i tavlan, fjädrarna åt höger)
function stuckKnife(c, x, y, k) { if (k === 'knife') { R(c, x, y - 1, 7, 3, '#2a1c1e'); R(c, x, y, 3, 1, '#e4ecf8'); R(c, x + 3, y, 3, 1, '#8a5a3c'); R(c, x + 3, y - 1, 1, 3, '#f6d050'); } else { R(c, x, y - 1, 7, 3, '#2a1c1e'); R(c, x, y, 6, 1, '#c98e52'); R(c, x + 5, y - 1, 1, 3, '#a8bcd8'); } }
function stuckArrow(c, x, y) { R(c, x, y - 1, 9, 3, '#2a1c1e'); R(c, x, y, 7, 1, '#c98e52'); R(c, x + 6, y - 1, 2, 3, '#e8604c'); R(c, x + 7, y, 1, 1, '#ff9a84'); }
function drawDummy(c, x0, y0, pl, st, h, t) {
  const d = st ? st.d : null, sh = d && d.shake > 0 ? Math.round(Math.sin(t * 60) * Math.min(2, d.shake * 6)) : 0, lv = hallLv(pl);
  if (pl === 'range') {
    TGT.forEach(([tx, gy, rx, ry, leg], i) => {
      const ox = d && d.shakeI === i ? sh : 0;
      if (lv === 4) {   // tavlorna svävar (står still när det sitter pilar i dem)
        const im = floatTarget(rx, ry), bob = st && st.arrows.length ? 0 : Math.round(Math.sin(t * 1.5 + i * 2));
        shadow(c, x0 + tx - 1, y0 + gy, rx, 1); c.drawImage(im, x0 + tx - 2 - im._cx + ox, y0 + gy - ry - leg - 1 - im._cy + bob);
      } else { const im = targetSpr(rx, ry, leg); shadow(c, x0 + tx + 1, y0 + gy, rx + 3, 1); c.drawImage(im, x0 + tx - im._cx - 2 + ox, y0 + gy - im._gy); }
      if (d && d.tAura === i) auraFront(c, d.tAuraB || 'weak', x0 + tx + 4, y0 + gy - leg + 4, { w: rx * 2 + 6, h: ry * 2 + 2 }, t);
    });
    if (st) for (const a of st.arrows) (a.k ? stuckKnife(c, x0 + a.x, y0 + a.y, a.k) : stuckArrow(c, x0 + a.x, y0 + a.y));
    return;
  }
  const bx = x0 + DUM + sh, by = y0 + FY, size = { w: 26, h: 44 };
  shadow(c, x0 + DUM, by + 1, 9, 2);
  if (d && d.aura) auraBack(c, d.aura, bx, by, size, t);
  if (pl === 'yard' && lv === 1) {   // en halmsäck i ett rep: gungar lite hela tiden och mer när den får en smäll
    c.drawImage(yardPost(), x0 + DUM - 20, by - 51);
    sheared(c, yardSack(), bx - 11, by - 43, Math.sin(t * 1.6) * 0.05 + Math.sin(d ? d.ang : 0) * 0.3, true);
  } else if (pl === 'yard') {
    const ang = d ? d.ang : 0, ex = Math.cos(ang) * 14, dep = Math.sin(ang), beamY = by - 31;
    const end = (s) => { const px = bx + Math.round(ex * s), py = beamY + Math.round(dep * s * 2); if (s > 0) c.drawImage(lv === 4 ? goldShield() : qShield(), px - 6, py - 6); else c.drawImage(qBag(), px - 5, py - 1); };
    const beam = () => { const xa = bx - Math.round(ex), xb = bx + Math.round(ex), ya = beamY - Math.round(dep * 2), yb = beamY + Math.round(dep * 2), n = Math.max(1, Math.abs(xb - xa)); for (let i = 0; i <= n; i++) { const px = Math.round(xa + (xb - xa) * i / n), py = Math.round(ya + (yb - ya) * i / n); R(c, px, py - 1, 1, 4, '#2a1c1e'); R(c, px, py, 1, 2, '#8e6038'); R(c, px, py, 1, 1, '#c49860'); } };
    const front = dep >= 0 ? 1 : -1;
    end(-front); c.drawImage(lv === 4 ? goldQuintain() : quintainBody(), bx - 20, by - 51); beam(); end(front);
  } else {
    const lapp = h.cls !== 'mage' && (h.cls !== 'alchemist' || (st ? st.heal : h.train?.id === 'tonic'));
    // nivå 1 en säck på en påle, 2 halmdockan, 3 halmdockan med hjälm och sköld, 4 en förtrollad rustning som svävar
    const ims = lv === 1 ? [sackPost(), sackBag()] : lv === 4 ? [armorDummy()] : lv === 3 ? [strawDummy(lapp), dummyGear()] : [strawDummy(lapp)];
    if (d && d.down) { c.save(); c.translate(bx - 14, by + 2); c.rotate(-PI / 2); for (const im of ims) c.drawImage(im, -6, -22); c.restore(); }
    else {
      if (lv === 1) { c.drawImage(ims[0], x0 + DUM - 20, by - 51); sheared(c, ims[1], bx - 20, by - 51, Math.sin(t * 1.3) * 0.035, false); }
      else { const hov = lv === 4 ? Math.round(Math.sin(t * 2.2)) : 0; for (const im of ims) c.drawImage(im, bx - 20, by - 51 + hov); }
      if (lapp) {   // skadan som ska läkas: röda revor som sluts och lyser grönt
        if (d && d.healed > 0) { const T = TON.heal; if (Math.floor(t * 8) % 2) { R(c, bx + 2, by - 29, 1, 1, T[0]); R(c, bx - 4, by - 19, 1, 1, T[1]); } R(c, bx + 1, by - 28, 3, 1, T[2]); R(c, bx - 3, by - 20, 2, 1, T[2]); }
        else { R(c, bx + 1, by - 29, 1, 3, '#c23e3a'); R(c, bx + 2, by - 28, 2, 1, '#8c2636'); R(c, bx - 3, by - 21, 2, 2, '#c23e3a'); R(c, bx - 4, by - 20, 1, 1, '#8c2636'); }
      }
    }
  }
  if (d && d.aura) auraFront(c, d.aura, bx, by, size, t);
}
// boken på pulpeten (biblioteket): uppslaget med rader, och ett blad som vänds
function drawBook(c, x0, y0, t, fast, ton) {
  const bx = x0 + 172, by = y0 + FY - 23, T = TON[ton] || TON.gold;
  for (let i = 0; i < 18; i++) { const yy = by - Math.round(i * 0.4); R(c, bx + i, yy - 2, 1, 4, '#2a1c1e'); R(c, bx + i, yy - 1, 1, 2, i === 8 || i === 9 ? '#a89878' : '#f4ecd8'); if (i % 2 && i !== 9 && i > 0 && i < 17) R(c, bx + i, yy, 1, 1, '#b8ac90'); }
  R(c, bx - 1, by - 1, 1, 3, '#8c3038'); R(c, bx + 18, by - 8, 1, 3, '#8c3038');
  const per = fast ? 0.35 : 1.5, ph = (t % per) / per;
  if (ph < (fast ? 0.7 : 0.22)) { const k = ph / (fast ? 0.7 : 0.22), px = bx + 16 - Math.round(k * 12), h = Math.round(Math.sin(k * PI) * 5) + 1; R(c, px, by - 6 - h + Math.round((16 - (px - bx)) * 0.4), 1, h + 1, '#fff8ec'); R(c, px + 1, by - 5 - h + Math.round((16 - (px - bx)) * 0.4), 1, h, '#d8ceb6'); }
  // tecken som stiger ur boken i färdighetens färg
  for (let i = 0; i < 3; i++) { const p2 = (t * 0.45 + i * 0.33) % 1, px = bx + 4 + i * 5 + Math.round(Math.sin(p2 * 7 + i) * 2), py = by - 8 - p2 * 16; if (p2 < 0.85) { R(c, px, py, 1, 1, T[p2 < 0.5 ? 1 : 2]); if (i === 1 && p2 < 0.5) { R(c, px - 1, py, 3, 1, T[1]); R(c, px, py - 1, 1, 3, T[0]); } } }
}
// notbladet på notstället (musiksalen): två sidor med notrader, en not i taget lyser där barden läser, och toner stiger
function drawSheet(c, x0, y0, t, fast, ton) {
  const bx = x0 + 172, by = y0 + FY - 21, T = TON[ton] || TON.gold, per = fast ? 0.7 : 3, cur = Math.floor(((t % per) / per) * 6);
  for (let i = 0; i < 18; i++) {
    const yy = by - Math.round(i * 0.4);
    R(c, bx + i, yy - 11, 1, 12, '#2a1c1e'); if (i === 0 || i === 17) continue;
    R(c, bx + i, yy - 10, 1, 10, i === 9 ? '#d8ceb6' : '#f4ecd8');
    if (i > 1 && i < 16 && i !== 8 && i !== 9) for (const dy of [8, 6, 3]) R(c, bx + i, yy - dy, 1, 1, '#b8ac90');
  }
  [[3, 9], [5, 7], [7, 8], [11, 4], [13, 6], [15, 3]].forEach(([i, dy], k) => R(c, bx + i, by - Math.round(i * 0.4) - dy, 1, 2, k === cur ? T[2] : '#3a2622'));
  for (let i = 0; i < 2; i++) { const p2 = (t * 0.4 + i * 0.5) % 1, px = bx + 5 + i * 8 + Math.round(Math.sin(p2 * 7 + i) * 2), py = by - 16 - p2 * 14; if (p2 < 0.8) { R(c, px - 1, py + 3, 4, 3, '#2a1c1e'); R(c, px + 1, py - 1, 3, 5, '#2a1c1e'); R(c, px, py + 4, 2, 1, T[p2 < 0.4 ? 1 : 2]); R(c, px + 2, py, 1, 4, T[p2 < 0.4 ? 1 : 2]); } }
}
// märket ovanför huvudet: «?», tre punkter, «!», glödlampan, stjärnan
function drawMark(c, kind, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  if (kind === 'q') {
    const pop = t < 0.12 ? 3 : 0, bob = Math.round(Math.sin(t * 5) * 1.5);
    text(c, '?', x - 4, y - 14 + pop + bob, { scale: 2, color: '#fff8ec', outline: '#2a1c1e' });
    if (t > 0.5) text(c, '?', x + 8, y - 6 - bob, { color: '#b8d8ff', outline: '#2a1c1e' });
    if (t > 0.9) text(c, '?', x - 12, y - 4 + bob, { color: '#b8d8ff', outline: '#2a1c1e' });
    const dy = Math.round(((t * 1.2) % 1) * 8); R(c, x + 10, y + 6 + dy, 1, 2, '#6cc4e4'); R(c, x + 10, y + 8 + dy, 1, 1, '#a8e4f0');   // en svettdroppe
  } else if (kind === 'dots') {
    const n = 1 + (Math.floor(t * 2.5) % 3);
    R(c, x - 10, y - 10, 21, 11, '#2a1c1e'); R(c, x - 11, y - 9, 23, 9, '#2a1c1e'); R(c, x - 9, y - 9, 19, 9, '#fff8ec'); R(c, x - 10, y - 8, 21, 7, '#fff8ec'); R(c, x - 3, y + 1, 4, 2, '#2a1c1e'); R(c, x - 2, y, 2, 2, '#fff8ec'); R(c, x - 2, y + 3, 2, 1, '#2a1c1e');
    for (let i = 0; i < n; i++) R(c, x - 6 + i * 5, y - 6, 3, 3, '#2a1c1e');
  } else if (kind === 'hm') {
    if (t > 0.15) text(c, '!', x - 1, y - 9 - Math.round(Math.abs(Math.sin(t * 6)) * 2), { color: '#fff0a0', outline: '#2a1c1e' });
    for (let i = 0; i < 2; i++) { const ph = (t * 1.4 + i * 0.5) % 1; R(c, x - 8 + i * 15, y - 2 - ph * 8, 1, 1, '#f6d050'); }
  } else if (kind === 'bulb') {
    const k = t < 0.06 ? 0 : t < 0.14 ? 2 : 1, yy = y - 12 - (k === 2 ? 2 : 0), on = t < 0.2 || Math.floor(t * 9) % 4 !== 3;
    if (!k) { R(c, x - 1, y - 6, 3, 3, '#fff0a0'); return; }
    c.fillStyle = '#2a1c1e'; for (let dy = -6; dy <= 5; dy++) { const w = dy < 2 ? Math.floor(Math.sqrt(36 - (dy + 1) * (dy + 1) * 1.0)) : 3; c.fillRect(x - w, yy + dy, w * 2 + 1, 1); }
    c.fillStyle = on ? '#f6d050' : '#d8a030'; for (let dy = -5; dy <= 1; dy++) { const w = Math.floor(Math.sqrt(27 - (dy + 1) * (dy + 1) * 1.1)); c.fillRect(x - w, yy + dy, w * 2 + 1, 1); }
    if (on) { R(c, x - 3, yy - 4, 4, 3, '#fff0a0'); R(c, x - 2, yy - 4, 2, 1, '#ffffff'); } R(c, x - 1, yy - 1, 1, 2, '#a87020'); R(c, x + 1, yy - 1, 1, 2, '#a87020');
    R(c, x - 2, yy + 2, 5, 3, '#8a8278'); R(c, x - 2, yy + 3, 5, 1, '#d8d0c0'); R(c, x - 1, yy + 5, 3, 1, '#443e3c');
    if (on) for (let i = 0; i < 7; i++) { const a = -PI + (i / 6) * PI, r0 = 9 + (Math.floor(t * 10) % 2), r1 = r0 + 3; for (let r = r0; r <= r1; r++) R(c, x + Math.cos(a) * r, yy - 1 + Math.sin(a) * r, 1, 1, i % 2 ? '#fff0a0' : '#f6d050'); }
    if (t > 0.3) text(c, '!', x + 12, yy - 8, { scale: 2, color: '#fff0a0', outline: '#2a1c1e' });
  } else if (kind === 'ok' || kind === 'star') {
    const n = kind === 'star' ? 3 : 1;
    for (let i = 0; i < n; i++) { const xx = x + (i - (n - 1) / 2) * 12, yy = y - 8 - Math.round(Math.abs(Math.sin(t * 5 + i)) * 3), r = t < 0.1 ? 2 : 4; R(c, xx - r - 1, yy - 1, r * 2 + 3, 3, '#2a1c1e'); R(c, xx - 1, yy - r - 1, 3, r * 2 + 3, '#2a1c1e'); R(c, xx - 2, yy - 2, 5, 5, '#2a1c1e'); R(c, xx - r, yy, r * 2 + 1, 1, '#f6d050'); R(c, xx, yy - r, 1, r * 2 + 1, '#f6d050'); R(c, xx - 1, yy - 1, 3, 3, '#fff0a0'); R(c, xx, yy, 1, 1, '#ffffff'); }
  }
}
function heroPose(st, pl) {
  const t = st.t;
  if (st.ph === 'go' || st.ph === 'back') return 1 + (Math.floor(t * 6) % 2);
  if (st.ph === 'rush') return 9 + (Math.floor(t * 9) % 2);
  if (st.ph === 'think') return t % 1.3 < 0.8 ? 15 : 0;
  if (st.ph === 'study') {
    if (pl === 'yard') { const k = (t + 0.4) % 2.6; return k < 0.4 ? 0 : k < 1.3 ? 11 : k < 1.6 ? 12 : k < 2.4 ? 13 : 0; }   // härmar tavlans rörelser långsamt
    if (pl === 'range' || pl === 'workshop') { const k = t % 3.2; return k > 1.5 && k < 2.6 ? 4 : 0; }      // känner på vinden, eller håller upp flaskan mot ljuset                                           // känner på vinden
    if (pl === 'music') { const k = t % 3.4; return k > 1.7 && k < 2.7 ? 3 : 0; }   // nynnar på en rad ur notbladet
    return 0;
  }
  let p = 0; for (const [tt, pp] of st.poses) if (tt <= t) p = pp;
  return p;
}
// hela scenen: (x0, y0) = övre vänstra hörnet. st = slingans läge (null = stillbild med hjälten vid boken)
function drawScene(c, x0, y0, h, id, st, o = {}) {
  const pl = o.pl || placeOf(h), sk = SKX[id] || SKX.ember, t = G.t;
  c.save(); c.beginPath(); c.rect(x0 + (o.cx || 0), y0 + (o.cy || 0), o.cw || SW, o.ch || SH); c.clip();
  c.drawImage(placeBg(pl), x0, y0);
  drawAmbient(c, x0, y0, pl, t, st);
  const ph = st ? st.ph : 'study', tt = st ? st.t : t;
  if (pl === 'library') drawBook(c, x0, y0, t, ph === 'think', sk.ton);
  else if (pl === 'music') drawSheet(c, x0, y0, t, ph === 'think', sk.ton);
  drawDummy(c, x0, y0, pl, st, h, t);
  if (o.empty) { c.restore(); return; }   // bara rummet (salens valv när ingen tränar där)
  if (o.done) {   // träningen är klar: hjälten mitt i scenen med segerpose och gnistor
    const hx = x0 + 104, hop = Math.round(Math.abs(Math.sin(t * 5)) * 4);
    shadow(c, hx, y0 + FY + 1, 9, 2); drawHeroAt(c, h, hx, y0 + FY - hop, { pose: 8 });
    drawFx(c, { k: 'twinkle', x: 104, y: FY - 20, ton: 'gold', t: t % 100, d: 999 }, x0, y0); drawFx(c, { k: 'circle', x: 104, y: FY + 1, ton: sk.ton, t: 0.5 + (t % 50), d: 999, r: 18 }, x0, y0);
    drawMark(c, 'star', hx, y0 + FY - 52 - hop, t % 10);
    c.restore(); return;
  }
  // hjälten
  let pose = st ? heroPose(st, pl) : 0, hx = st ? st.x : DESK, flip = st ? st.flip : true, hop = 0, bob = 0;
  if (st) st.heal = id === 'tonic';
  if (st && st.ph === 'try') for (const [tt2, fl2] of st.flips) if (tt2 <= st.t) flip = fl2;
  if (st) {
    hx += dxAt(st.dxs, st.t);
    if (st.tug > 0) hx += Math.floor(st.t * 14) % 2 ? 1 : -1;
    if (st.ph === 'react' && st.lvl >= 2) hop = Math.round(Math.abs(Math.sin(st.t * (st.lvl === 3 ? 7 : 6))) * (st.lvl === 3 ? 7 : 4) * cl(1.6 - st.t));
    else if (st.ph === 'react' && st.lvl === 1 && st.t > 0.25 && st.t < 0.6) hop = Math.round(Math.sin((st.t - 0.25) / 0.35 * PI) * 4);
    else if (st.ph === 'idea') hop = Math.round(Math.abs(Math.sin(cl(st.t / 0.45) * PI)) * 7);
    else if (st.ph === 'rush') hop = Math.floor(st.t * 9) % 2 ? 1 : 0;
    if (st.ph === 'try' && st.aim && st.t < st.aim) bob = Math.floor(st.t * 2.2) % 3 === 0 ? 1 : 0;
  }
  if (ph === 'study' && pl === 'library') bob = (tt * 1.1) % 1.6 < 0.25 ? 1 : 0;   // nickar över boken
  if (ph === 'study' && pl === 'range' && pose === 4 && (h.cls === 'ranger' || h.cls === 'harpooner')) for (let i = 0; i < 3; i++) { const p2 = (t * 0.9 + i * 0.3) % 1; R(c, x0 + hx + 30 - p2 * 50, y0 + FY - 46 + i * 5, 4, 1, '#f4ecd8'); }
  const X = Math.round(x0 + hx), Y = y0 + FY;
  if (st && st.ha) auraBack(c, st.ha, X, Y, { w: 28, h: 40 }, t);
  shadow(c, X, Y + 1, hop > 3 ? 6 : 9, 2);
  const blink = Math.floor(t * 0.9 + h.id) % 6 === 0 && t % 1 < 0.14;
  if (!(st && st.hide)) drawHeroAt(c, h, X, Y - hop + bob, { pose, flip, blink, alpha: st && st.ha === 'shadow' ? 0.5 : undefined });
  if (st && st.soot) { drawHeroAt(c, h, X, Y - hop + bob, { pose, flip, tint: '#2a1c1e', alpha: 0.45 }); for (let i = 0; i < 3; i++) { const p2 = (t * 0.8 + i * 0.33) % 1; c.globalAlpha = p2 < 0.6 ? 0.65 : 0.4; R(c, X - 5 + i * 5 + Math.round(Math.sin(p2 * 6 + i) * 2), Y - 40 - p2 * 16, 2, 2, '#5c5040'); } c.globalAlpha = 1; }
  if (st && st.stun && st.ph === 'react') auraFront(c, 'stun', X, Y, { w: 28, h: 42 }, t);
  if (st && st.ha) auraFront(c, st.ha, X, Y, { w: 28, h: 40 }, t);
  if (ph === 'study' && pl === 'range' && pose === 0 && h.cls === 'ranger') { const ax = X + 12, ay = Y - 20; R(c, ax, ay - 1, 9, 3, '#2a1c1e'); R(c, ax, ay, 8, 1, '#c98e52'); R(c, ax + 7, ay, 2, 1, '#e4ecf8'); R(c, ax, ay - 1, 2, 3, '#e8604c'); }   // synar en pil
  if (st) {
    for (const e of st.fx) drawFx(c, e, x0, y0, { top: y0, w: SW, h: SH });
    if (st.mark) drawMark(c, st.ph === 'think' ? 'dots' : st.mark, X, Y - 50 - hop, st.t);
    else if (st.ph === 'think') drawMark(c, 'dots', X, Y - 50, st.t);
    hallFront(c, x0, y0, pl, hallLv(pl), st);   // gnistor i platsens färg, guldregn i den färdiga hallen
  }
  c.restore();
}

// ======================================================================= RUTORNA
const close = () => G.close();
const CAP = {
  study: { library: ['Reading the book …', 'Läser i boken …'], yard: ['Studying the moves on the board …', 'Studerar rörelserna på tavlan …'], range: ['Checking the arrows and the wind …', 'Synar pilarna och vinden …'], workshop: ['Stirring the cauldron …', 'Rör i kitteln …'], music: ['Reading the notes on the stand …', 'Läser noterna på notstället …'] },
  go: ['Off to try it …', 'Går för att prova …'], try: ['Trying it out …', 'Provar …'], back: ['Back to think it over.', 'Tillbaka för att tänka.'],
  think: ['Hmm. What went wrong?', 'Hm. Vad gick fel?'], idea: ['An idea!', 'En idé!'], rush: ['Now it has to work!', 'Nu måste det gå!'],
  react: [['That did not work …', 'Det där fungerade inte …'], ['Almost!', 'Nästan!'], ['It works!', 'Det fungerar!'], ['A new, bigger trick!', 'Ett nytt, större trick!']],
};
// stjärnorna efter rang V (s202): fem små stjärnor, de tjänade i guld
export function starRow(c, x, y, n, all = MAX_STARS) { for (let i = 0; i < all; i++) starPx(c, x + i * 7, y, i < n); }
function starPx(c, x, y, on) {
  const K = '#2a1c1e', F0 = on ? PAL.gul0 : PAL.nat4, F1 = on ? PAL.gul1 : PAL.nat4;
  R(c, x + 2, y - 1, 1, 1, K); R(c, x + 1, y, 3, 1, K); R(c, x - 1, y + 1, 7, 1, K); R(c, x, y + 2, 5, 1, K); R(c, x, y + 3, 5, 2, K); R(c, x - 1, y + 4, 2, 2, K); R(c, x + 4, y + 4, 2, 2, K);
  R(c, x + 2, y, 1, 2, F0); R(c, x, y + 2, 5, 1, F1); R(c, x + 1, y + 2, 3, 2, F1); R(c, x + 1, y + 2, 1, 1, F0); R(c, x, y + 4, 1, 1, F1); R(c, x + 4, y + 4, 1, 1, F1);
}
function pips(c, x, y, n, next) { for (let i = 0; i < MAX_RANK; i++) { const on = i < n, nx = i === n && next && Math.floor(G.t * 3) % 2; R(c, x + i * 7, y, 6, 6, '#2a1c1e'); R(c, x + i * 7 + 1, y + 1, 4, 4, on ? PAL.gul1 : nx ? PAL.gul3 : PAL.nat4); if (on) R(c, x + i * 7 + 1, y + 1, 2, 1, PAL.gul0); } }

M.trainscene = (c) => {
  const d = G.mdata, h = heroById(d.id);
  if (!h) { G.close(); return; }
  const tr = h.train && heroState(h) === 'train' ? h.train : null;
  if (tr) d.sk = tr.id; else if (!d.sk || !justDone.has(h.id)) { G.close(); return; }
  const id = d.sk, pl = placeOf(h), done = !tr, f = trainFrac(h);
  const r = modal(c, 228, 214, L(PLACES[pl].name), close, 'wood');
  const sx = Math.round(r.x - 8 + (r.w + 16 - SW) / 2), sy = r.y - 3;
  rect(c, sx - 1, sy - 1, SW + 2, SH + 2, PAL.kontur);
  if (!d.st) d.st = newScene();
  const st = d.st, dt = Math.min(0.1, Math.max(0, G.t - st.last)); st.last = G.t;
  if (!done) stepScene(st, h, id, f, dt, d.force);
  drawScene(c, sx, sy, h, id, st, { done });
  G.rects.trainscene = { x: sx, y: sy, w: SW, h: SH };
  let y = sy + SH + 5;
  const rk = skillRank(h, id);
  // färdighetens namn står i scenen, med en list i färdighetens färg (Carl 18 dec: den vi tränar är den vi visar)
  { const nm = fit(L(SKILLS[id].n) + (rk ? ' ' + roman(rk) : ''), SW - 20), T2 = TON[(SKX[id] || SKX.ember).ton] || TON.gold, tw = textW(nm); rect(c, sx + 2, sy + 2, tw + 11, 13, PAL.kontur); rect(c, sx + 3, sy + 3, 2, 11, T2[2]); rect(c, sx + 3, sy + 3, 2, 3, T2[1]); text(c, nm, sx + 8, sy + 5, { color: '#fff8ec' }); }
  if (tr) {   // träna tillsammans (s117): den som tränar på samma plats, och mästaren som lär ut
    const duo = tr.duo && heroById(tr.duo), ms = tr.by && heroById(tr.by); let px = sx + SW - 3;
    for (const [o, lab] of [[ms, '1/2'], [duo && heroState(duo) === 'train' && placeOf(duo) === pl ? duo : null, '-15%']]) {
      if (!o) continue;
      px -= 26; heroBust(c, o, px, sy + 3, 24, 24, { blink: Math.floor(G.t * 0.7 + px) % 5 === 0 });
      const tw = textW(lab) + 4; rect(c, px + 12 - (tw >> 1) - 1, sy + 25, tw + 2, 10, PAL.kontur); rect(c, px + 12 - (tw >> 1), sy + 26, tw, 8, o === ms ? PAL.gul1 : PAL.gras2); text(c, lab, px + 12, sy + 26, { align: 'c', color: PAL.ink, raw: true });
      px -= 2;
    }
  }
  text(c, fit(`${h.name} · ${L(SKILLS[id].n)}`, r.w - 44), r.x, y, { color: PAL.pap0 });
  pips(c, r.x + r.w - 35, y + 1, rk, !done);
  y += 13;
  meter(c, r.x, y, r.w, 8, done ? 1 : f, 'kri');
  y += 12;
  const cap = done ? L(['Training complete! Rank {0}.', 'Träningen är klar! Rang {0}.'], roman(rk)) : L(st.ph === 'study' ? CAP.study[pl] : st.ph === 'react' ? CAP.react[st.lvl] : CAP[st.ph] || CAP.try);
  text(c, fit(cap, r.w - 44), r.x, y, { color: done ? PAL.gul1 : PAL.kri0 });
  if (!done) text(c, fmtTime(trainLeft(h)), r.x + r.w, y, { align: 'r', color: PAL.gul0 });
  if (!done && tr && (tr.by || tr.duo)) {   // varför tiden är kortare (rapporten m214)
    const ms = tr.by && heroById(tr.by), du = tr.duo && heroById(tr.duo), bits = [];
    if (ms) bits.push(L(['{0} is a master: half the time', '{0} är mästare: halva tiden'], ms.name));
    if (du) bits.push(L(['Trains with {0}: 15% faster', 'Tränar med {0}: 15 % fortare'], du.name));
    text(c, fit(bits.join(' · '), r.w), r.x, y + 11, { color: PAL.gras4, raw: true });
  }
  const by = r.y + r.h - 22;
  if (done) button(c, r.x + 30, by, r.w - 60, 21, L(['Hooray!', 'Hurra!']), close, { kind: 'go' });
  else {
    const hurry = trainLeft(h) > HURRY_MIN, nowL = hurryLab(), nw = hurry ? Math.max(Math.floor((r.w - 8) / 3), textW(nowL) + 10) : 0, bw = Math.floor((r.w - 4 - (hurry ? nw + 4 : 0)) / 2);
    button(c, r.x, by, bw, 21, d.sure ? L(['Sure?', 'Säker?']) : L(['Stop training', 'Avbryt']), () => { if (!d.sure) { d.sure = true; return; } cancelTraining(h); G.close(); say1(L(['{0} stopped training.', '{0} slutade träna.'], h.name)); }, { kind: d.sure ? 'red' : 'wood' });
    // Mästarens timglas (p102): gör all träning klar på en gång
    // med priset, och bara när det är mer än 2 minuter kvar (rapporten m216)
    if (hurry) { button(c, r.x + bw + 4, by, nw, 21, fit(nowL, nw - 8), () => G.hurry(), { kind: 'gold' }); G.rects.trainnow = { x: r.x + bw + 4, y: by, w: nw, h: 21 }; } else delete G.rects.trainnow;
    const cx2 = r.x + bw + 4 + (hurry ? nw + 4 : 0);
    button(c, cx2, by, r.x + r.w - cx2, 21, L(['Close', 'Stäng']), close, { kind: 'pap' });
    G.rects.trainclose = { x: cx2, y: by, w: r.x + r.w - cx2, h: 21 };
  }
};

// färdighetens ikon (16×16): en bild per sorts färdighet (SKX.type) i färdighetens färger (TON)
const N6 = (s) => parseInt(s.slice(1), 16);
export const skillIcon = (id) => A.spr('skik:' + id, 16, 16, (P) => {
  const sk = SKX[id] || SKX.ember, T = (TON[sk.ton] || TON.gold).map(N6), ty = sk.type;
  if (ty === 'cast') { P.ellips(8, 9, 4, 4, T[3]); P.ellips(8, 9, 3, 3, T[2]); P.ellips(7, 8, 1, 1, T[1]); P.px(7, 7, T[0]); P.rect(8, 2, 1, 2, T[1]); P.px(3, 4, T[1]); P.px(13, 5, T[1]); P.px(12, 3, T[2]); P.px(4, 13, T[2]); }
  else if (ty === 'song') { P.rect(6, 3, 1, 9, T[2]); P.rect(11, 2, 1, 9, T[2]); P.rect(6, 2, 6, 2, T[1]); P.ellips(5, 12, 2, 1, T[2]); P.ellips(10, 11, 2, 1, T[2]); P.px(4, 11, T[0]); P.px(9, 10, T[0]); P.px(13, 5, T[1]); P.px(2, 5, T[1]); }
  else if (ty === 'melee') { for (let i = 0; i < 8; i++) { P.px(5 + i, 11 - i, 0xe4ecf8); P.px(6 + i, 11 - i, 0xa8bcd8); } P.px(13, 3, 0xffffff); P.linje(3, 10, 6, 13, 0xd8a030); P.px(3, 13, 0x7c4a2a); P.px(2, 14, 0x7c4a2a); for (let i = 0; i < 6; i++) P.px(3 + i, 3 + Math.round(i * i * 0.12), T[2]); P.px(2, 3, T[1]); P.px(9, 7, T[2]); }
  else if (ty === 'guard') { P.rect(4, 3, 9, 6, T[3]); P.rect(5, 9, 7, 2, T[3]); P.rect(6, 11, 5, 1, T[4]); P.rect(7, 12, 3, 1, T[4]); P.px(8, 13, T[4]); P.rect(4, 3, 9, 1, T[1]); P.rect(4, 4, 1, 5, T[2]); P.rect(8, 4, 1, 8, 0xf6d050); P.rect(5, 6, 7, 1, 0xf6d050); P.px(8, 6, 0xfff0a0); }
  else if (ty === 'shout') { P.rect(2, 6, 2, 4, T[1]); P.rect(4, 5, 1, 6, T[2]); for (const [x, hh] of [[7, 4], [10, 8], [13, 12]]) { P.rect(x, 8 - hh / 2, 1, hh, T[2]); P.px(x - 1, 8 - hh / 2 - 1, T[2]); P.px(x - 1, 8 + hh / 2, T[2]); P.px(x, 8 - hh / 2, T[1]); } }
  else if (ty === 'shot') { P.linje(3, 12, 11, 4, 0xc98e52); P.linje(3, 13, 4, 12, 0x7c4a2a); P.rect(10, 2, 4, 1, T[1]); P.rect(13, 2, 1, 4, T[2]); P.px(12, 3, T[1]); P.px(11, 3, T[2]); P.px(12, 4, T[2]); P.px(2, 11, 0xe8604c); P.px(4, 13, 0xe8604c); P.px(2, 13, 0xff9a84); P.px(6, 4, T[1]); P.px(4, 6, T[2]); }
  else if (ty === 'throw') { P.rect(7, 2, 2, 1, 0x8e6038); P.rect(7, 3, 2, 3, 0xbfe4dc); P.ellips(8, 10, 4, 4, 0xbfe4dc); P.ellips(8, 11, 3, 3, T[2]); P.rect(5, 9, 7, 1, T[1]); P.px(6, 8, 0xffffff); P.px(10, 12, T[3]); P.px(12, 4, T[1]); P.px(3, 5, T[2]); }
  else { P.ellips(6, 11, 4, 3, T[4]); P.ellips(5, 10, 2, 1, T[3]); P.ellips(11, 12, 2, 2, T[4]); for (let i = 0; i < 6; i++) P.px(7 + i, 8 - i, 0xe4ecf8); P.px(12, 2, 0xffffff); P.linje(5, 8, 8, 10, T[2]); P.px(5, 10, 0x7c4a2a); P.px(3, 5, T[1]); P.px(13, 8, T[2]); }
});
// ---------- rullarna och sällsyntheten som man ser dem ----------
// rullen (24×24): pergament mellan två rullar, tecken och sigill i sällsynthetens färg. Very rare har glöd bakom sig,
// Legendary har gnistor. dim = en grå skugga (rullen saknas i samlingen).
const RAR_INK = { common: '#1c2240', rare: '#fff8ec', vrare: '#fff8ec', legendary: '#3a2620' };
export const scrollSpr = (rar, dim) => A.spr('rulle:' + rar + (dim ? ':d' : ''), 24, 24, (P) => {
  const Q = RARITY[rar] || RARITY.common, lv = Math.max(0, RARITY_ORDER.indexOf(rar)) + 1, c0 = N6(Q.lite), c1 = N6(Q.col), c2 = N6(Q.dark), PA = [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468, 0x9c7a48];
  if (lv >= 3 && !dim) for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const d = Math.hypot(x - 11.5, y - 11.5); if (d < 12 && ARK.bayer(x, y) < (1 - d / 12) * (lv === 4 ? 0.9 : 0.6)) P.px(x, y, ARK.mix(0x1c2240, c1, 0.6)); }
  for (let y = 5; y < 19; y++) for (let x = 5; x < 19; x++) P.px(x, y, x < 7 ? PA[0] : x > 16 ? PA[3] : y > 16 ? PA[2] : PA[1]);
  for (const yy of [3, 18]) { P.rect(3, yy, 18, 3, PA[2]); P.rect(3, yy, 18, 1, PA[0]); P.rect(3, yy + 2, 18, 1, PA[4]); P.rect(2, yy, 1, 3, c1); P.rect(21, yy, 1, 3, c2); P.px(1, yy + 1, c0); P.px(22, yy + 1, c2); }
  const ink = lv === 1 ? 0x6c5a48 : c2;
  for (let i = 0; i < 3 + (lv > 1 ? 1 : 0); i++) P.rect(7, 8 + i * 2 + (lv > 1 ? 0 : 1), lv === 1 ? 8 - (i % 2) * 3 : 3, 1, ink);
  if (lv >= 2) { P.ellips(14, 11, 2, 2, c1); P.px(14, 11, c0); }
  if (lv >= 3) { P.px(14, 8, c1); P.px(14, 14, c1); P.px(11, 11, c1); P.px(17, 11, c1); }
  if (lv === 4) { for (const [dx, dy] of [[12, 9], [16, 9], [12, 13], [16, 13]]) P.px(dx, dy, 0xf0843c); P.px(14, 11, 0xffffff); }
  P.rect(10, 16, 4, 6, c2); P.rect(10, 16, 1, 6, c1); P.ellips(12, 17, 2, 2, c1); P.px(11, 16, c0);
  P.kontur(0, 0, 24, 24);
  if (dim) { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const v = P.get(x, y); if (v < 0) continue; const g = Math.round((((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) * 0.5); P.px(x, y, ARK.mix((g << 16) | (g << 8) | g, 0x2a3358, 0.45)); } return; }
  if (lv === 4) for (const [dx, dy] of [[2, 1], [21, 7], [3, 21], [20, 22]]) { P.px(dx, dy, 0xfff0a0); P.px(dx - 1, dy, 0xf6d050); P.px(dx + 1, dy, 0xf6d050); P.px(dx, dy - 1, 0xf6d050); P.px(dx, dy + 1, 0xf6d050); }
  if (lv === 3) for (const [dx, dy] of [[2, 2], [21, 21]]) P.px(dx, dy, 0xe0b8f0);
}, false);
// rullen ritad med liv: Legendary gnistrar, Very rare pulserar svagt
export function drawScroll(c, x, y, rar, dim) {
  c.drawImage(scrollSpr(rar, dim), Math.round(x), Math.round(y));
  if (dim) return;
  if (rar === 'legendary') { const k = Math.floor(G.t * 5) % 4, P4 = [[3, 2], [20, 5], [4, 19], [19, 20]][k]; R(c, x + P4[0], y + P4[1] - 1, 1, 3, '#fff8ec'); R(c, x + P4[0] - 1, y + P4[1], 3, 1, '#fff8ec'); }
  else if (rar === 'vrare' && Math.floor(G.t * 3) % 3 === 0) { R(c, x + 2, y + 2, 1, 1, '#fff8ec'); R(c, x + 21, y + 21, 1, 1, '#fff8ec'); }
}
// sällsynthetens bricka: namnet på en platta i sällsynthetens färg (färgen bär aldrig betydelsen ensam). Ger bredden.
export function rarTag(c, x, y, rar) {
  const Q = RARITY[rar] || RARITY.common, nm = L(Q.n), tw = textW(nm) + 6;
  R(c, x, y - 1, tw, 12, '#10122a'); R(c, x + 1, y, tw - 2, 10, Q.col); R(c, x + 1, y, tw - 2, 1, Q.lite); R(c, x + 1, y + 9, tw - 2, 1, Q.dark);
  text(c, nm, x + 3, y + 1, { color: RAR_INK[rar] || '#fff8ec', raw: true });
  return tw;
}
// platsens nivå som fyra prickar i sällsynthetens färger: de tända är det som går att träna där
export function levelDots(c, x, y, lv) {
  RARITY_ORDER.forEach((k, j) => { R(c, x + j * 9, y, 8, 8, '#10122a'); R(c, x + j * 9 + 1, y + 1, 6, 6, j < lv ? RARITY[k].col : PAL.nat4); if (j < lv) { R(c, x + j * 9 + 1, y + 1, 6, 1, RARITY[k].lite); R(c, x + j * 9 + 1, y + 6, 6, 1, RARITY[k].dark); } });
}
const rarName = (rar) => L((RARITY[rar] || RARITY.common).n);
// vad platsens nivå räcker till, som text
const placeSays = (lv) => (!lv ? L(['Not built yet', 'Inte byggt än']) : lv >= PLACE_MAX ? L(['Level {0} · every skill', 'Nivå {0} · alla färdigheter'], lv) : L(['Level {0} · up to {1}', 'Nivå {0} · upp till {1}'], lv, rarName(levelRar(lv))));

// välj färdighet att träna (rapporten s109): alla klassens färdigheter som kort med sällsynthetens kant och bricka.
// Det som går att träna nu står först, sedan det platsen måste byggas ut för, sist rullarna som saknas. Varje låst kort
// säger vad spelaren ska göra, och knappen längst ner gör det: «Träna Isskärva», «Bygg ut och träna», «Hitta rullen».
// G.mdata: { id, sel }. Sällsyntheten läses ur rarityOf(h, id) (traning.js), rullen ur samlingen (rullar.js).
const GRP = { '': 0, build: 1, cap: 1, level: 2, scroll: 3 };
// en rad under den gröna tiden som säger varför den är kortare (rapporten m214)
function fastWhy(h, id) {
  const m = masterOf(h, id), p = duoPartner(h), out = [];
  if (m) out.push(L(['{0} is a master: half the time', '{0} är mästare: halva tiden'], m.name));
  if (p) out.push(L(['Trains with {0}: 15% faster', 'Tränar med {0}: 15 % fortare'], p.name));
  return out.join(' · ');
}
M.train = (c) => {
  const d = G.mdata, h = heroById(d.id);
  if (!h) { G.close(); return; }
  const pl = placeOf(h), hst = heroState(h), home = hst === 'home', lv = placeLevel(pl), upk = placeUp(pl), plName = L(PLACES[pl].name), cost = upk ? upCost(upk) : null;
  const iw = Math.min(228, V.cw - 8) - 16;
  if (!d.init) { d.init = 1; d.sel0 = d.sel; d.nya = newScrolls(h.cls); seenScrolls(h.cls); resetScroll('train'); }
  // rullen som handlaren har i dag (rapporten u203): kortet får priset direkt i stället för «Hitta rullen»
  const market = scrollMarket(), tradeOf = (id) => market.find((x) => x.id === id && !x.sold && !x.locked) || null;
  const info = classSorted(h.cls).map((id, i) => {
    const rk = skillRank(h, id), max = rk >= MAX_RANK, blk = max ? '' : trainBlock(h, id), rar = rarityOf(h, id), st = starsOf(h, id), star = max && canStar(h, id), tr = blk === 'scroll' ? tradeOf(id) : null;
    const fx = !max && !blk && home ? fastWhy(h, id) : '';   // varför tiden är grön: mästaren och sällskapet (m214)
    return { id, i, rk, max, blk, rar, st, star, tr, own: hasScroll(id), pick: (!max && home) || star, grp: max ? 0.5 : tr ? 2.9 : GRP[blk] ?? 0, lines: wrap(L(SKILLS[id].d), iw - 34), fxl: fx ? wrap(fx, iw - 34) : [] };
  }).sort((a, b) => a.grp - b.grp || a.i - b.i);
  const of = (id) => info.find((q) => q.id === id);
  // en ny rulle (hittad men aldrig tränad) är förvald och har märket NY (rapporten m205)
  const isNy = (q) => q && q.own && !q.rk && !q.max && !isStarter(q.id), fresh = (q) => isNy(q) && q.pick && q.blk !== 'level';
  if (!d.selNy) { d.selNy = 1; const ny = info.find((q) => q.id === S.seen.rullTipId && (S.seen.rullTip | 0) === 3 && fresh(q)) || info.find(fresh); if (ny && !fresh(of(d.sel))) d.sel = ny.id; if ((S.seen.rullTip | 0) === 3) { S.seen.rullTip = 9; persist(); } }
  if (!d.sel || !of(d.sel) || !of(d.sel).pick) d.sel = (info.find((q) => q.pick && !q.blk) || info.find((q) => q.pick && (q.blk === 'build' || q.blk === 'cap')) || info.find((q) => q.pick) || { id: '' }).id;
  const chOf = (q) => 30 + q.lines.length * LINE + 16 + q.fxl.length * LINE + (q.tr ? 12 : 0);
  // korten som väntar på en rulle samlas i en rad som öppnas med ett tryck (u203). Raden säger var rullar finns.
  const waits = info.filter((k) => k.blk === 'scroll' && !k.tr), fold = waits.length >= 2;
  if (d.rolls == null) d.rolls = waits.some((k) => k.id === d.sel0) ? 1 : 0;
  if (fold && !d.rolls && waits.some((k) => k.id === d.sel)) d.rolls = 1;
  const where = wrap(towerOpen() ? L(['Scrolls are in boss chests, in the tower and at the trader.', 'Rullar finns i bossarnas kistor, i tornet och hos handlaren.']) : L(['Scrolls are in boss chests and at the trader.', 'Rullar finns i bossarnas kistor och hos handlaren.']), iw - 50);
  const SUMH = Math.max(29, 17 + where.length * LINE + 3), rows = [];
  for (const k of info) { if (fold && waits.includes(k)) { if (!rows.some((x) => x.sum)) rows.push({ sum: true }); if (d.rolls) rows.push({ k }); } else rows.push({ k }); }
  const rhOf = (row) => (row.sum ? SUMH : chOf(row.k));
  const total = rows.reduce((s0, row) => s0 + rhOf(row) + 3, 0);
  const q = of(d.sel), nm = q ? L(SKILLS[q.id].n) : '', dub = q && !q.blk && q.pick && !q.max && canUseSpare(h, q.id), stj = q && q.star && spare(q.id) > 0;
  const HEAD = 30, FOOT = 30 + (dub || stj ? 27 : 0);
  const r = modal(c, 228, Math.min(18 + HEAD + total + FOOT, V.H - V.top - V.bot - 46), fit(L(['Train: {0}', 'Träna: {0}'], h.name), 170), close);
  // överst: vem, var, och platsens nivå som fyra prickar i sällsynthetens färger
  heroFrame(c, h, r.x, r.y + 1);
  text(c, fit(`${h.name} · ${clsName(h.cls)} ${L(['Lv {0}', 'Nv {0}'], h.lvl)}`, r.w - 26), r.x + 24, r.y, { color: PAL.pap0 });
  A.icon(c, PLACES[pl].icon, r.x + 22, r.y + 9);
  if (!lv) { const s1 = fit(L(['{0}: not built', '{0}: inte byggd'], plName), r.w - 44 - (cost != null ? 40 : 0)); text(c, s1, r.x + 40, r.y + 13, { color: PAL.gul1, raw: true }); if (cost != null) { const cx = r.x + 44 + textW(s1); A.icon(c, 'coin', cx, r.y + 9); text(c, fmtN(cost), cx + 17, r.y + 13, { color: PAL.gul0, raw: true }); } }
  else { text(c, fit(L(['{0} · level {1}', '{0} · nivå {1}'], plName, lv), r.w - 82), r.x + 40, r.y + 13, { color: PAL.kri0, raw: true }); levelDots(c, r.x + r.w - 36, r.y + 13, lv); }
  const away = home ? '' : hst === 'train' ? L(['{0} is already training.', '{0} tränar redan.'], h.name) : hst === 'hurt' ? L(['{0} is resting in the infirmary.', '{0} vilar i sjukstugan.'], h.name) : L(['{0} is not at home.', '{0} är inte hemma.'], h.name);
  const whyOf = (k) => (k.max ? L(['Mastered: {0}', 'Fulländad: {0}'], rankEffect(k.id, k.rk)) : !home ? away
    : k.blk === 'scroll' ? L(['Find the scroll: chests in {0}, or the trader for {1} gold.', 'Hitta rullen: kistor i {0}, eller handlaren för {1} guld.'], L(REGIONS[RAR_FROM[k.rar]].name), fmtN(scrollPrice(k.id)))
      : k.blk === 'level' ? L(['Unlocks at level {0} ({1} to go)', 'Låses upp på nivå {0} ({1} kvar)'], unlockLv(h.cls, k.id), unlockLv(h.cls, k.id) - h.lvl) : '');
  const bad = (s) => () => say1(s, 'bad');
  // köp rullen hos handlaren direkt från valet (u203)
  const buyNow = (k) => { const g = k.tr && buyScroll(k.tr.slot); if (!g) return; play0('coins'); say1(L(['New scroll: {0}. It can be trained now!', 'Ny rulle: {0}. Den kan tränas nu!'], L(SKILLS[k.id].n))); G.st8('rulle_kopt'); G.st8('rulle_kopt_' + k.tr.rar); G.st8('rulle_kopt_traning'); d.sel = k.id; G.scrollFound?.({ ...g, src: 'shop' }); };
  // korten rullar mellan huvudet och knappen
  const ly = r.y + HEAD, lh = r.h - HEAD - FOOT;
  if (d.sel && !d.shown) { d.shown = 1; let yy = 0; for (const row of rows) { if (row.k && row.k.id === d.sel) break; yy += rhOf(row) + 3; } scrollTo('train', Math.max(0, Math.min(total - lh, yy - 20))); }
  for (const k of Object.keys(G.rects)) if (k.startsWith('trainsk')) delete G.rects[k];
  delete G.rects.trainscrolls;
  const off = scroll(c, 'train', r.x - 2, ly, r.w + 4, lh, total);
  let y = ly - off, ci = 0;   // ci = kortets plats i listan (trainsk0, trainsk1 … som proven trycker på)
  rows.forEach((row) => {
    if (row.sum) {   // «5 färdigheter väntar på rullar» med en pil som visar om raden är öppen
      const x = r.x, w = r.w, open1 = () => { d.rolls = d.rolls ? 0 : 1; if ((S.seen.guide | 0) < 99) { S.seen.rullGuide = 1; persist(); } };
      if (y + SUMH >= ly - 4 && y <= ly + lh + 4) {
        panel(c, x, y, w, SUMH, 'dark');
        drawScroll(c, x + 4, y + Math.round((SUMH - 24) / 2), 'common', true);
        text(c, fit(L(['{0} skills wait for scrolls', '{0} färdigheter väntar på rullar'], waits.length), w - 50), x + 32, y + 4, { color: PAL.pap0 });
        where.forEach((l, j) => text(c, l, x + 32, y + 15 + j * LINE, { color: PAL.kri0, raw: true }));
        const ax = x + w - 12, ay = y + Math.round(SUMH / 2);
        for (let i = 0; i < 4; i++) R(c, ax - 3 + i, d.rolls ? ay + 1 - i : ay - 2 + i, 7 - i * 2, 1, PAL.gul1);
        hit(x, y, w, SUMH, open1);
        G.rects.trainscrolls = { x, y: Math.max(y, ly), w, h: Math.max(0, Math.min(y + SUMH, ly + lh) - Math.max(y, ly)) };
      }
      y += SUMH + 3; return;
    }
    const k = row.k, i = ci++;
    const sk = SKILLS[k.id], ch = chOf(k), sel = d.sel === k.id, open = !k.max && !k.blk, x = r.x, w = r.w, Q = RARITY[k.rar];
    if (y + ch < ly - 4 || y > ly + lh + 4) { y += ch + 3; return; }
    hit(x, y, w, ch, () => { if (k.pick) d.sel = k.id; else say1(whyOf(k), 'bad'); });   // först, så att handlarens prisknapp ligger överst
    panel(c, x, y, w, ch, sel ? 'gold' : k.own && k.blk !== 'level' ? 'note' : 'dark');
    R(c, x + 2, y + 2, 2, ch - 4, Q.col); R(c, x + 2, y + 2, 2, 1, Q.lite);                      // kanten i sällsynthetens färg
    if (k.own) { well(c, x + 6, y + 4, 22, 22, open || k.max ? { gold: true } : { dim: true }); c.drawImage(skillIcon(k.id), x + 9, y + 7); }
    else drawScroll(c, x + 5, y + 3, k.rar, true);
    text(c, fit(L(sk.n) + (k.rk ? ' ' + roman(k.rk) : ''), w - 76), x + 32, y + 5, { color: k.own ? PAL.ink : PAL.sten1 });
    pips(c, x + w - 39, y + 6, k.rk, false);
    if (k.max && (k.st || k.star)) starRow(c, x + w - 38, y + 16, k.st);   // stjärnorna under rangprickarna (s202)
    let tx = x + 32 + rarTag(c, x + 32, y + 16, k.rar) + 4;
    if (d.nya.includes(k.id) || isNy(k)) tx += newBadge(c, tx, y + 15) + 4;
    if (spare(k.id) > 0) text(c, fit(L(['Spare ×{0}', 'Extra ×{0}'], spare(k.id)), x + w - 42 - tx), tx, y + 17, { color: sel ? '#7c4a2a' : PAL.gul1, raw: true });
    k.lines.forEach((l, j) => text(c, l, x + 32, y + 28 + j * LINE, { color: k.own ? PAL.ink2 : PAL.sten2 }));
    const sy = y + 33 + k.lines.length * LINE, why = sel ? '#7c4a2a' : PAL.gul1;
    if (k.max) text(c, fit(k.st ? L(['Mastered: {0}, stars +{1}%', 'Fulländad: {0}, stjärnor +{1} %'], rankEffect(k.id, k.rk), Math.round(k.st * STAR_P * 100)) : L(['Mastered: {0}', 'Fulländad: {0}'], rankEffect(k.id, k.rk)), w - 36), x + 32, sy, { color: sel ? '#7c4a2a' : PAL.gul1, raw: true });
    else if (k.tr) {   // handlaren har rullen i dag: priset som knapp
      const lab = fmtN(k.tr.price), bw2 = Math.max(52, textW(lab) + 30);
      A.icon(c, 'bag', x + 8, sy - 5); text(c, fit(L(['The trader has it today', 'Handlaren har den i dag']), w - 44 - bw2), x + 32, sy, { color: why, raw: true });
      button(c, x + w - bw2 - 4, sy - 4, bw2, 22, lab, () => buyNow(k), { kind: 'gold', icon: 'coin', disabled: S.gold < k.tr.price, onDisabled: bad(L(['Not enough gold: {0} to go.', 'Guldet räcker inte: {0} kvar.'], fmtN(k.tr.price - S.gold))) });
      G.rects['trainbuy_' + k.id] = { x: x + w - bw2 - 4, y: sy - 4, w: bw2, h: 22 };
    } else if (k.blk === 'scroll') { A.icon(c, 'lock', x + 8, sy - 5, { alpha: 0.8 }); const rg = L(REGIONS[RAR_FROM[k.rar]].name), rw = textW(rg); text(c, fit(L(['Find the scroll', 'Hitta rullen']), w - 44 - rw), x + 32, sy, { color: why, raw: true }); text(c, rg, x + w - 5, sy, { align: 'r', color: sel ? '#3a2620' : PAL.sten1, raw: true }); }
    else if (k.blk === 'level') { A.icon(c, 'lock', x + 8, sy - 5, { alpha: 0.8 }); text(c, fit(L(['Unlocks at level {0} ({1} to go)', 'Låses upp på nivå {0} ({1} kvar)'], unlockLv(h.cls, k.id), unlockLv(h.cls, k.id) - h.lvl), w - 36), x + 32, sy, { color: why, raw: true }); }
    else if (!home) text(c, fit(away, w - 36), x + 32, sy, { color: why, raw: true });
    else if (k.blk === 'build' || k.blk === 'cap') { const cw = cost != null ? textW(fmtN(cost)) + 20 : 0; A.icon(c, 'hammer', x + 8, sy - 5); text(c, fit(k.blk === 'build' ? L(['Build {0} first', 'Bygg {0} först'], plName) : L(['Upgrade {0} to level {1}', 'Bygg ut {0} till nivå {1}'], plName, placeNeed(k.id)), w - 38 - cw), x + 32, sy, { color: why, raw: true }); if (cost != null) { A.icon(c, 'coin', x + w - cw - 2, sy - 4); text(c, fmtN(cost), x + w - 5, sy, { align: 'r', color: sel ? '#3a2620' : PAL.gul0, raw: true }); } }
    else {
      const g = nextGainRank(k.id, k.rk) || k.rk + 1, tm = fmtTime(trainTime(h, k.id)), fast = trainTime(h, k.id) < trainMs(h, k.id);   // kortare med sällskap eller en mästare (s117)
      A.icon(c, 'clock', x + 8, sy - 5); text(c, tm, x + 32, sy, { color: fast ? PAL.gras4 : PAL.ink });
      text(c, fit(L(['Rank {0}: {1}', 'Rang {0}: {1}'], roman(g), rankEffect(k.id, g)), w - 42 - textW(tm)), x + w - 5, sy, { align: 'r', color: PAL.tra3 });
      k.fxl.forEach((l, j) => text(c, l, x + 32, sy + 11 + j * LINE, { color: sel ? '#2c6a34' : PAL.gras4, raw: true }));   // m214
    }
    G.rects['trainsk' + i] = { x, y: Math.max(y, ly), w, h: Math.min(y + ch, ly + lh) - Math.max(y, ly), id: k.id };
    y += ch + 3;
  });
  endScroll(c);
  // knappen säger vad den gör med det valda kortet
  const bx = r.x + 4, bw = r.w - 8; let by = r.y + r.h - 26;
  delete G.rects.trainbuild; delete G.rects.trainspare; delete G.rects.trainstar;
  const go = () => { play('depart', 0.6); G.st8('traning_start'); G.modal = 'trainscene'; G.mdata = { id: h.id }; };
  if (dub) {   // en dubblett av rullen: nästa rang direkt
    // bredvid: skicka extra rullen till en vän (rapporten m215)
    const gift = !!G.giftBtn?.(q.id), gw = gift ? 82 : 0, uw = bw - (gift ? gw + 3 : 0);
    if (gift) { button(c, bx + uw + 3, by - 27, gw, 24, fit(L(['To a friend', 'Till en vän']), gw - 24), () => G.giftOpen(q.id), { kind: 'wood', icon: 'gift' }); G.rects.traingift = { x: bx + uw + 3, y: by - 27, w: gw, h: 24 }; } else delete G.rects.traingift;
    button(c, bx, by - 27, uw, 24, fit(gift ? L(['Spare scroll: rank {0}', 'Extra rulle: rang {0}'], roman(q.rk + 1)) : L(['Use spare scroll: rank {0} now', 'Använd extra rulle: rang {0} direkt'], roman(q.rk + 1)), uw - 26), () => { if (useSpare(h, q.id)) { play0('skill_up'); say1(L(['{0}: {1} is now rank {2}!', '{0}: {1} har nu rang {2}!'], h.name, nm, roman(skillRank(h, q.id)))); G.st8('rulle_dubblett'); } }, { kind: 'teal', icon: 'scroll' });
    G.rects.trainspare = { x: bx, y: by - 27, w: bw, h: 24 };
  }
  if (stj) {   // stjärnrangen (s202): en extra rulle blir en guldstjärna, +4 % kraft
    button(c, bx, by - 27, bw, 24, fit(L(['Give a star: +{0}% power ({1}/{2})', 'Ge stjärna: +{0} % kraft ({1}/{2})'], Math.round(STAR_P * 100), q.st + 1, MAX_STARS), bw - 26), () => { if (gesStjarna(h, q.id)) { play0('levelup'); say1(L(['{0}: {1} got a gold star ({2}/{3})!', '{0}: {1} fick en guldstjärna ({2}/{3})!'], h.name, nm, starsOf(h, q.id), MAX_STARS)); G.st8('rulle_stjarna'); } }, { kind: 'gold', icon: 'star' });
    G.rects.trainstar = { x: bx, y: by - 27, w: bw, h: 24 };
  }
  if (q && (q.blk === 'build' || q.blk === 'cap')) {
    const poor = cost == null || S.gold < cost, one = placeNeed(q.id) <= lv + 1;   // är det mer än en nivå kvar bygger knappen bara
    const lab = q.blk === 'build' ? (one ? L(['Build and train {0}', 'Bygg och träna {0}'], nm) : L(['Build {0}', 'Bygg {0}'], plName)) : one ? L(['Upgrade and train {0}', 'Bygg ut och träna {0}'], nm) : L(['Upgrade {0}', 'Bygg ut {0}'], plName);
    button(c, bx, by, bw, 24, fit(lab, bw - 26), () => { const res = buildAndTrain(h, q.id); if (res) { play0('build'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(UPGRADES[upk].name))); G.st8?.('uppgradering'); if (res === 2) go(); else G.upNews?.(upk); } }, { kind: 'gold', icon: 'hammer', disabled: poor, onDisabled: bad(cost == null ? L(['{0} is fully built.', '{0} är fullt utbyggd.'], plName) : L(['Not enough gold.', 'Inte tillräckligt med guld.'])) });
    G.rects.trainbuild = { x: bx, y: by, w: bw, h: 24 };
  } else if (q && q.tr) button(c, bx, by, bw, 24, fit(L(['Buy the scroll · {0}', 'Köp rullen · {0}'], fmtN(q.tr.price)), bw - 26), () => buyNow(q), { kind: 'gold', icon: 'coin', disabled: S.gold < q.tr.price, onDisabled: bad(L(['Not enough gold: {0} to go.', 'Guldet räcker inte: {0} kvar.'], fmtN(q.tr.price - S.gold))) });
  else if (q && q.blk === 'scroll') button(c, bx, by, bw, 24, fit(L(['Find the scroll: to the map', 'Hitta rullen: till kartan']), bw - 26), () => { say1(whyOf(q)); G.queue.length = 0; G.close(); G.go('map'); }, { kind: 'wood', icon: 'map' });
  else if (q && q.blk === 'level') button(c, bx, by, bw, 24, fit(L(['Unlocks at level {0} ({1} to go)', 'Låses upp på nivå {0} ({1} kvar)'], unlockLv(h.cls, q.id), unlockLv(h.cls, q.id) - h.lvl), bw - 10), null, { disabled: true, onDisabled: bad(whyOf(q)) });
  else if (q && q.max) button(c, bx, by, bw, 24, fit(L(['{0} is mastered', '{0} är fulländad'], nm), bw - 10), null, { disabled: true, onDisabled: bad(L(['{0} is mastered: rank V.', '{0} är fulländad: rang V.'], nm)) });
  else button(c, bx, by, bw, 24, q ? fit(L(['Train {0} · {1}', 'Träna {0} · {1}'], nm, fmtTime(trainTime(h, q.id))), bw - 26) : L(['Start training', 'Börja träna']), () => { const duo = duoPartner(h), ms = masterOf(h, q.id); if (startTraining(h, q.id)) { go(); if (ms) say1(L(['{0} teaches {1}: half the time.', '{0} lär {1}: halva tiden.'], ms.name, h.name)); else if (duo) say1(L(['{0} and {1} train together: 15% faster.', '{0} och {1} tränar tillsammans: 15 % fortare.'], h.name, duo.name)); if (duo || ms) G.st8(ms ? 'traning_mastare' : 'traning_tillsammans'); } }, { kind: 'go', icon: PLACES[pl].icon, disabled: !q, onDisabled: bad(home ? L(['Every skill is mastered.', 'Alla färdigheter är fulländade.']) : away) });
  G.rects.trainstart = { x: bx, y: by, w: bw, h: 24 };
};

// platsens kort: nivån med fyra prickar, vilken sällsynthet den räcker till, vad nästa nivå ger och kostar, och platsens
// hjältar. Valvet i salen och raden «Tränar» öppnar alltid det här kortet. Härifrån går «Titta» till scenen och
// «Välj färdighet» till valet (rapporten u103, s107).
M.place = (c) => {
  const d = G.mdata || {}, pl = PLACES[d.pl] ? d.pl : PLACE_ORDER[0], lv = placeLevel(pl), upk = placeUp(pl), cost = upk ? upCost(upk) : null;
  const ord = { train: 0, home: 1 }, list = S.heroes.filter((h) => placeOf(h) === pl).sort((a, b) => (ord[heroState(a)] ?? 2) - (ord[heroState(b)] ?? 2));
  const iw = Math.min(228, V.cw - 8) - 16, blurb = wrap(L(PLACES[pl].blurb), iw - 4), RH = 34;
  const r = modal(c, 228, 18 + 38 + 13 + (cost != null ? 30 : 0) + blurb.length * LINE + 5 + Math.max(1, list.length) * RH + 2, L(PLACES[pl].name), close);
  const w = Math.min(r.w, SW), bx = Math.round(r.x + (r.w - w) / 2), busy = list.find((h) => heroState(h) === 'train');
  const who = busy || list[0] || { id: 0, cls: pl === 'library' ? 'mage' : pl === 'yard' ? 'guardian' : pl === 'workshop' ? 'alchemist' : pl === 'music' ? 'bard' : 'ranger', skin: 1, hair: 2, gear: {} };
  let y = r.y;
  rect(c, bx - 1, y - 1, w + 2, 36, PAL.kontur);
  drawScene(c, bx - Math.round((SW - w) / 2), y - (FY - 26), who, (busy && busy.train.id) || CLASSES[who.cls].sk[0][0], null, { cx: Math.round((SW - w) / 2), cy: FY - 26, cw: w, ch: 34 });
  if (!lv) { c.fillStyle = 'rgba(28,24,48,0.72)'; c.fillRect(bx, y, w, 34); A.icon(c, 'lock', bx + w - 20, y + 9); }
  y += 39;
  text(c, fit(placeSays(lv), r.w - 44), r.x + 2, y, { color: lv ? PAL.kri0 : PAL.gul1, raw: true });
  levelDots(c, r.x + r.w - 36, y, lv);
  G.rects.placedots = { x: r.x + r.w - 36, y, w: 36, h: 8 };
  y += 13;
  delete G.rects.placebuild; for (const k of Object.keys(G.rects)) if (k.startsWith('place_')) delete G.rects[k];
  if (cost != null) {   // bygget görs här i kortet: «Nivå 2: Sällsynt» med sällsynthetens bricka
    panel(c, r.x, y, r.w, 27, 'dark'); A.icon(c, 'hammer', r.x + 3, y + 5);
    const s1 = lv ? L(['Level {0}:', 'Nivå {0}:'], lv + 1) : L(['Build:', 'Bygg:']);
    text(c, s1, r.x + 22, y + 9, { color: PAL.pap1 });
    rarTag(c, r.x + 26 + textW(s1), y + 8, levelRar(lv + 1));
    button(c, r.x + r.w - 68, y + 2, 65, 23, fmtN(cost), () => { if (upgrade(upk)) { play0('build'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(UPGRADES[upk].name))); G.st8?.('uppgradering'); G.upNews?.(upk); } }, { kind: 'gold', icon: 'coin', disabled: S.gold < cost, onDisabled: () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
    G.rects.placebuild = { x: r.x + r.w - 68, y: y + 2, w: 65, h: 23 };
    y += 30;
  }
  blurb.forEach((l, i) => text(c, l, r.x + 2, y + i * LINE, { color: PAL.ink2 }));
  y += blurb.length * LINE + 5;
  if (!list.length) {
    text(c, fit(L(['No hero for this place yet.', 'Ingen hjälte för den här platsen än.']), r.w - 76), r.x + 2, y + 11, { color: PAL.pap4 });
    button(c, r.x + r.w - 70, y + 3, 70, 24, L(['Recruit', 'Värva']), () => G.swap('recruit'), { kind: 'go', icon: 'plus' });
  }
  list.forEach((h) => {
    const st = heroState(h), fn = st === 'train' ? () => G.swap('trainscene', { id: h.id }) : st === 'home' ? () => G.swap('train', { id: h.id }) : null;
    panel(c, r.x, y, r.w, RH - 3, st === 'train' ? 'teal' : 'note');
    heroFrame(c, h, r.x + 4, y + 5, { dim: st !== 'home' && st !== 'train' });
    const lab = st === 'train' ? L(['Watch', 'Titta']) : st === 'home' ? L(['Pick a skill', 'Välj färdighet']) : '', bw = lab ? Math.max(44, textW(lab) + 14) : 0;
    text(c, fit(h.name, r.w - 34 - bw), r.x + 28, y + 5, { color: PAL.ink });
    const sub = st === 'train' ? `${L(SKILLS[h.train.id].n)} ${roman(skillRank(h, h.train.id) + 1)} · ${fmtTime(trainLeft(h))}` : st === 'home' ? `${clsName(h.cls)} ${L(['Lv {0}', 'Nv {0}'], h.lvl)}` : st === 'hurt' ? L(['Resting {0}', 'Vilar {0}'], fmtTime(Math.max(0, h.hurt - now()))) : st === 'fight' ? L(['In battle', 'I strid']) : L(['Resting by the fire', 'Vilar vid brasan']);
    text(c, fit(sub, r.w - 34 - bw), r.x + 28, y + 17, { color: st === 'train' ? PAL.gul0 : PAL.tra3, raw: st === 'train' });
    if (fn) { hit(r.x, y, r.w, RH - 3, fn); button(c, r.x + r.w - bw - 4, y + 4, bw, 23, lab, fn, { kind: st === 'train' ? 'gold' : 'go' }); G.rects['place_' + h.id] = { x: r.x + r.w - bw - 4, y: y + 4, w: bw, h: 23 }; }
    y += RH;
  });
};

// de tre platserna och vilka som tränar där
const HR = 34;   // en hjälterad i Träningsplatserna: 31 bildpunkter = 44 punkter med knappen
M.trainhall = (c) => {
  if (!S.seen.train) { S.seen.train = 1; persist(); }
  const of = (pl) => S.heroes.filter((h) => placeOf(h) === pl);
  const hOf = (pl) => 38 + wrap(L(PLACES[pl].blurb), 196).length * LINE + 3 + (placeLevel(pl) ? 0 : 33) + (of(pl).length ? of(pl).length * HR : 26) + 6;   // raderna är 44 punkter (u207)
  const total = PLACE_ORDER.reduce((a, pl) => a + hOf(pl), 0);
  const r = modal(c, 228, Math.min(total + 20, 420), L(['Training grounds', 'Träningsplatserna']), close);
  const off = scroll(c, 'trainhall', r.x - 2, r.y, r.w + 4, r.h, total);
  let y = r.y - off;
  for (const pl of PLACE_ORDER) {
    const built = placeLevel(pl) > 0, upk = placeUp(pl), list = of(pl), w = Math.min(r.w, SW), bx = Math.round(r.x + (r.w - w) / 2), who = list[0] || { id: 0, cls: pl === 'library' ? 'mage' : pl === 'yard' ? 'guardian' : pl === 'workshop' ? 'alchemist' : pl === 'music' ? 'bard' : 'ranger', skin: 1, hair: 2, gear: {} };
    if (y > r.y - 140 && y < r.y + r.h) {
      rect(c, bx - 1, y - 1, w + 2, 36, PAL.kontur);
      const busy = list.find((h) => heroState(h) === 'train');
      drawScene(c, bx - Math.round((SW - w) / 2), y - (FY - 26), busy || who, (busy && busy.train.id) || CLASSES[who.cls].sk[0][0], null, { cx: Math.round((SW - w) / 2), cy: FY - 26, cw: w, ch: 34 });
      if (!built) { c.fillStyle = 'rgba(28,24,48,0.72)'; c.fillRect(bx, y, w, 34); A.icon(c, 'lock', bx + w - 20, y + 9); }
      text(c, L(PLACES[pl].name), bx + 4, y + 3, { color: '#fff8ec', outline: '#2a1c1e' });
      if (!built) text(c, L(['Not built yet', 'Inte byggt än']), bx + 4, y + 20, { color: PAL.gul0, outline: '#2a1c1e' });
    }
    y += 38;
    const lines = wrap(L(PLACES[pl].blurb), r.w - 4);
    lines.forEach((l, i) => text(c, l, r.x + 2, y + i * LINE, { color: PAL.ink2 }));
    y += lines.length * LINE + 3;
    if (!built) {   // låst: priset och en knapp som bygger platsen direkt
      const cost = upCost(upk);
      panel(c, r.x, y, r.w, 30, 'dark'); A.icon(c, 'hammer', r.x + 3, y + 7);
      text(c, fit(L(['Build {0} first', 'Bygg {0} först'], L(PLACES[pl].name)), r.w - 96), r.x + 22, y + 12, { color: PAL.pap1 });
      button(c, r.x + r.w - 66, y + 2, 62, 26, fmtN(cost), () => { if (upgrade(upk)) { play0('build'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(UPGRADES[upk].name))); G.st8?.('uppgradering'); G.upNews?.(upk); } }, { kind: 'gold', icon: 'coin', disabled: S.gold < cost, onDisabled: () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
      G.rects['hallbuild_' + pl] = { x: r.x + r.w - 66, y: y + 2, w: 62, h: 26 };
      y += 33;
    }
    if (!list.length) { text(c, L(['No hero for this place yet.', 'Ingen hjälte för den här platsen än.']), r.x + 2, y + 7, { color: PAL.pap4 }); y += 26; }
    list.forEach((h) => {
      const st = heroState(h);
      panel(c, r.x, y, r.w, HR - 3, st === 'train' ? 'teal' : 'note');
      heroFrame(c, h, r.x + 2, y + 4, { dim: st !== 'home' && st !== 'train' });
      text(c, fit(h.name, 70), r.x + 26, y + 6, { color: PAL.ink });
      text(c, fit(`${clsName(h.cls)} ${L(['Lv {0}', 'Nv {0}'], h.lvl)}`, 78), r.x + 26, y + 16, { color: PAL.tra3 });
      const tw2 = Math.max(44, textW(L(['Watch', 'Titta'])) + 14), hw = Math.max(52, textW(L(['Train', 'Träna'])) + 14);
      if (st === 'train') { text(c, fit(`${L(SKILLS[h.train.id].n)} ${fmtTime(trainLeft(h))}`, r.w - 110 - tw2), r.x + r.w - tw2 - 8, y + 11, { align: 'r', color: PAL.ink }); button(c, r.x + r.w - tw2 - 4, y + 3, tw2, 26, L(['Watch', 'Titta']), () => G.swap('trainscene', { id: h.id }), { kind: 'gold' }); G.rects['hallwatch_' + h.id] = { x: r.x + r.w - tw2 - 4, y: y + 3, w: tw2, h: 26 }; }
      else if (st === 'home' && !built) text(c, L(['Not built yet', 'Inte byggt än']), r.x + r.w - 5, y + 11, { align: 'r', color: PAL.pap4 });
      else if (st === 'home') { button(c, r.x + r.w - hw - 4, y + 3, hw, 26, L(['Train', 'Träna']), () => G.swap('train', { id: h.id }), { kind: 'go' }); G.rects['hall_' + h.id] = { x: r.x + r.w - hw - 4, y: y + 3, w: hw, h: 26 }; }
      else text(c, st === 'hurt' ? L(['Resting {0}', 'Vilar {0}'], fmtTime(h.hurt - Date.now() > 0 ? h.hurt - Date.now() : 0)) : st === 'fight' ? L(['In battle', 'I strid']) : L(['Resting by the fire', 'Vilar vid brasan']), r.x + r.w - 5, y + 11, { align: 'r', color: PAL.pap4 });
      y += HR;
    });
    y += 6;
  }
  endScroll(c);
};

// ---------- det de andra filerna ritar genom G (så att ingen fil behöver importera den här) ----------
// knappen i gillesalen
G.trainBtn = (c, x, y, w = 52, lab = L(['Train', 'Träna'])) => {
  button(c, x, y, w, 26, lab, () => G.show('trainhall'), { kind: 'wood', icon: '-', dot: !S.seen.train || newScrolls().length > 0 });   // ikonen (dockan) ritas här under
  c.drawImage(icoSpr(), x + Math.round((w - textW(lab) - 18) / 2), y + 3);
  G.rects.train = { x, y, w, h: 26 };
};
// raden i hjälterutan: «Träna en färdighet» när hjälten är hemma, «Tränar Glöd 0:45 · Titta» när den tränar
G.trainBar = (c, h, x, y, w) => {
  const st = heroState(h);
  if (st === 'train') {
    A.icon(c, PLACES[placeOf(h)].icon, x - 1, y);
    text(c, fit(L(['Training: {0} {1}', 'Tränar: {0} {1}'], L(SKILLS[h.train.id].n), fmtTime(trainLeft(h))), w - 70), x + 17, y + 4, { color: PAL.lila2 });
    button(c, x + w - 48, y, 48, 18, L(['Watch', 'Titta']), () => G.swap('trainscene', { id: h.id }), { kind: 'gold' });
    G.rects.train_btn = { x: x + w - 48, y, w: 48, h: 18 };
  } else if (st === 'home') {
    button(c, x, y, w, 18, L(['Train a skill', 'Träna en färdighet']), () => G.swap('train', { id: h.id }), { kind: 'teal', icon: PLACES[placeOf(h)].icon });
    G.rects.train_btn = { x, y, w, h: 18 };
  }
};
// raden i listan under salen: en liten levande bild av hjälten på sin plats, färdigheten, mätaren och tiden kvar
G.trainRow = (c, h, x, y, w) => {
  if (!h.train) return;
  const id = h.train.id, pl = placeOf(h), left = trainLeft(h);
  panel(c, x, y, w, 27, 'pap');
  const bx = x + 3, by = y + 3, bw = 46, bh = 21;
  rect(c, bx - 1, by - 1, bw + 2, bh + 2, PAL.kontur);
  // utsnittet följer en liten slinga: läser, och provar emellanåt
  const k = (G.t + h.id * 1.7) % 6, pr = k > 4.2, sk = SKX[id] || SKX.ember;
  const cx0 = pl === 'range' ? 122 : 132, cy0 = FY - 40;
  c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip();
  const ox = bx - cx0, oy = by - cy0;
  c.drawImage(placeBg(pl), ox, oy); drawAmbient(c, ox, oy, pl, G.t);
  if (pl === 'library') drawBook(c, ox, oy, G.t, false, sk.ton);
  else if (pl === 'music') drawSheet(c, ox, oy, G.t, false, sk.ton);
  const pose = pr ? (sk.type === 'shot' ? (sk.proj === 'knife' || sk.proj === 'harp' || sk.proj === 'net' ? 11 : sk.proj && sk.proj !== 'bult' ? 4 : 3) : sk.type === 'melee' || sk.type === 'guard' || sk.type === 'blink' ? 12 : 4) : pl === 'library' && (G.t * 1.1) % 1.6 < 0.25 ? 0 : 0;
  drawHeroAt(c, h, ox + DESK - (pl === 'range' ? 8 : 0), oy + FY + (!pr && pl === 'library' && (G.t * 1.1) % 1.6 < 0.25 ? 1 : 0), { pose, flip: !pr || sk.type !== 'shot', blink: Math.floor(G.t + h.id) % 5 === 0 && G.t % 1 < 0.14 });
  if (pr) drawFx(c, { k: 'twinkle', x: DESK - 8, y: FY - 26, ton: sk.ton, t: G.t % 50, d: 999 }, ox, oy);
  c.restore();
  const tx = x + bw + 8;
  text(c, fit(`${h.name} · ${L(SKILLS[id].n)} ${roman(skillRank(h, id) + 1)}`, w - (tx - x) - 6), tx, y + 4, { color: PAL.ink });
  const rx = x + w - 4, tw = textW(fmtTime(left));
  meter(c, tx, y + 16, Math.max(20, rx - tx - tw - 6), 6, trainFrac(h), 'gul');
  text(c, fmtTime(left), rx, y + 15, { align: 'r', color: PAL.ink2 });
  hit(x, y - 1, w, 30, () => G.show('place', { pl }), { quiet: false });
  G.rects['trainrow_' + h.id] = { x, y, w, h: 27 };
  if (!G.rects.trainrow0) G.rects.trainrow0 = { x, y, w, h: 27 };
};

// ---------- gillesalens valv: en glugg rakt in i platsen (Carl 18 dec: «få med dessa rummen … så man kan ha dem i gillet») ----------
// Samma bakgrund, samma slinga och samma ritning som helskärmsscenen (newScene, stepScene, drawScene), bara klippt till
// valvets öppning och utan ljud. Tränar någon där följer utsnittet hjälten, annars glider det sakta genom det tomma rummet.
// Ger tillbaka hur många som tränar på platsen.
const peeks = new Map();
let peekSnd = -9;
G.trainPeek = (c, x, y, w, h, pl) => {
  const list = S.heroes.filter((q) => placeOf(q) === pl && heroState(q) === 'train' && q.train);
  for (const [id, p] of peeks) if (p.pl === pl && !list.some((q) => q.id === id)) peeks.delete(id);
  const y0 = y + h - (FY + 6), cy = FY + 6 - h, lo = w / 2, hi = SW - w / 2;
  if (!list.length) {
    const cam = Math.round(SW / 2 + Math.sin(G.t * 0.16 + pl.length) * (SW / 2 - w / 2 - 6));
    drawScene(c, Math.round(x - (cam - w / 2)), y0, { id: 0, cls: 'guardian', skin: 1, hair: 2, gear: {} }, '', null, { pl, empty: true, cx: Math.round(cam - w / 2), cy, cw: w, ch: h });
    return 0;
  }
  const who = list[Math.floor(G.t / 16) % list.length];
  let p = peeks.get(who.id);
  if (!p) { p = { pl, st: newScene(), cam: DESK }; peeks.set(who.id, p); }
  const st = p.st, dt = Math.min(0.1, Math.max(0, G.t - st.last)); st.last = G.t;
  const keep = st0dx; st0dx = st.dxs; quiet++;
  try { stepScene(st, who, who.train.id, trainFrac(who), dt); } finally { quiet--; st0dx = keep; }
  // scenen är tyst i valvet, men ett nytt försök hörs svagt, högst var femte sekund för hela salen (inte varje bildruta)
  if (st.ph === 'try' && p.ph !== 'try' && !G.modal && G.t - peekSnd > 5) { peekSnd = G.t; play0('train', 0.22, 1, 1, null); }
  p.ph = st.ph;
  // utsnittet: hjälten och det den siktar på (dockan står till vänster)
  const aim = st.ph === 'try' || st.ph === 'react' ? (st.x + DUM) / 2 + 8 : st.x - 6;
  p.cam += (cl(aim, lo, hi) - p.cam) * Math.min(1, dt * 2.5);
  const cam = Math.round(p.cam);
  drawScene(c, Math.round(x - (cam - w / 2)), y0, who, who.train.id, st, { cx: Math.round(cam - w / 2), cy, cw: w, ch: h });
  return list.length;
};
