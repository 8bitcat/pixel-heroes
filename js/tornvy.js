// Det ändlösa tornet och veckans boss som man ser dem (rapporten s114, s115): tornet och bossens fana på kartan,
// rutorna där man ger sig av och rutorna efter striden. Reglerna ligger i torn.js och lagen.js. Gruppen väljs i den
// vanliga uppdragsrutan (modals.js M.quest), som frågar här efter det som skiljer (G.modeSub, G.modeWaves).
import { V, PAL, rect, panel, meter, blit, text, textW, well } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, modal } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { S, now, heroById, bumpStreak, markDay, today, persist, goldKey } from './state.js';
import { MONSTERS, ELEMENTS, REGIONS } from './data.js';
import { monSpr, monSize } from './monster.js';
import { fit, fmtN, fmtTime } from './screens.js';
import { play } from './sound.js';
import { gcAvailable, gcShow, gcWeeklyScore, gcRank, gcCheck } from './gamecenter.js';
import { TOWER_NAME, WEEKLY_NAME, CHEST_EVERY, WEEKLY_TURNS } from './lagen.js';
import {
  TOWER_OPEN, WEEKLY_OPEN, WEEKLY_TRIES, TOWER_CHESTS, GC_WEEKLY, tower, towerOpen, towerCheckpoint, towerChestsLeft, towerNew,
  weeklyOpen, weeklyLeft, weeklyInfo, weeklyNew, claimByRank, gcWeekly, modeBlock,
} from './torn.js';

const close = () => G.close();
const ELCOL = { fire: PAL.glod2, ice: PAL.vat3, bolt: PAL.gul3, holy: PAL.kri3 };

// ---------- bilderna på kartan: ett stentorn som försvinner upp i ett moln, och bossens röda fana ----------
const ST = [0xd8d4e4, 0xb4b0c8, 0x8c8aa4, 0x66647e, 0x46445c, 0x2e2c40];
function towerSpr(dim) {
  return A.spr('torn:' + (dim ? 1 : 0), 20, 36, (P) => {
    const T = dim ? [0x9a98aa, 0x82809a, 0x6a6884, 0x54526c, 0x403e56, 0x2e2c40] : ST;
    // kroppen: ljus från vänster, tre toner över bredden och en mörk fot
    for (let y = 9; y <= 34; y++) for (let x = 6; x <= 13; x++) P.px(x, y, x <= 7 ? T[1] : x <= 10 ? T[2] : x <= 12 ? T[3] : T[4]);
    P.rect(6, 9, 1, 26, T[0]);
    for (const [x, y] of [[8, 13], [11, 16], [9, 20], [7, 24], [11, 26], [8, 30], [10, 11]]) { P.px(x, y, T[3]); P.px(x + 1, y, T[3]); }
    P.rect(5, 33, 10, 2, T[3]); P.rect(5, 33, 2, 2, T[2]); P.rect(13, 33, 2, 2, T[4]);
    // krönet med tinnar
    P.rect(4, 6, 12, 3, T[2]); P.rect(4, 6, 12, 1, T[0]); P.rect(4, 6, 2, 3, T[1]); P.rect(13, 7, 3, 2, T[4]); P.rect(5, 9, 10, 1, T[4]);
    for (const x of [4, 8, 12]) { P.rect(x, 4, 3, 2, T[1]); P.px(x, 4, T[0]); P.px(x + 2, 5, T[3]); }
    // gluggar med ljus, och porten
    if (!dim) { P.rect(9, 14, 2, 3, 0xf6d050); P.px(9, 14, 0xfff0a0); P.rect(9, 23, 2, 3, 0xf6d050); P.px(9, 23, 0xfff0a0); }
    else { P.rect(9, 14, 2, 3, T[5]); P.rect(9, 23, 2, 3, T[5]); }
    P.rect(8, 30, 4, 5, 0x3a2620); P.rect(9, 29, 2, 1, 0x3a2620); P.rect(8, 31, 1, 4, 0x6e4418);
    // vimpeln
    P.rect(10, 0, 1, 4, 0x6e4418); if (!dim) { P.rect(11, 0, 4, 2, 0xe8604c); P.px(11, 0, 0xff9a84); P.rect(11, 2, 2, 1, 0xc23e3a); }
  });
}
function bannerSpr(dim, f = 0) {
  return A.spr('bossfana:' + (dim ? 1 : 0) + f, 20, 26, (P) => {
    const R = dim ? [0x8a8a9c, 0x6e6e84, 0x56566c, 0x403e56] : [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636];
    P.rect(3, 1, 2, 24, 0x7c4a2a); P.rect(3, 1, 1, 24, 0xa87848); P.rect(2, 0, 4, 2, dim ? 0x9a98aa : 0xf6d050); P.px(2, 0, dim ? 0xb4b0c8 : 0xfff0a0);
    const sw = f ? 1 : 0;
    for (let y = 3; y <= 16; y++) for (let x = 5; x <= 16; x++) {
      const yy = y + (x > 11 ? sw : 0); if (yy > 16) continue;
      if (y >= 14 && Math.abs(x - 10.5) < (y - 13) * 1.5) continue;   // svalstjärt nertill
      P.px(x, yy, x <= 6 ? R[0] : x <= 12 ? R[1] : x <= 15 ? R[2] : R[3]);
    }
    P.rect(5, 3, 12, 1, R[0]);
    // skallen i grädde
    const B0 = dim ? 0xb4b0c8 : 0xfff8ec, B1 = dim ? 0x82809a : 0xe0c890, K = 0x2a1c1e;
    P.rect(8, 5, 6, 4, B0); P.rect(9, 9, 4, 2, B0); P.rect(12, 6, 2, 3, B1); P.px(12, 10, B1);
    P.px(9, 7, K); P.px(12, 7, K); P.px(10, 9, K); P.px(11, 9, K); P.px(9, 10, K); P.px(11, 10, K);
    // benen vid foten
    P.rect(6, 23, 5, 1, B0); P.px(6, 22, B0); P.px(10, 24, B1); P.rect(8, 24, 2, 1, B1);
  });
}
// bossens fana står nere till höger om Ängsmarkens flaggor, skylten till vänster om fanan (rapporten u201)
const TOWER_AT = [0.115, 0.625], BOSS_AT = [0.64, 0.975];
// screens.js ropar hit när kartan är ritad: o = { X, Y, plaque }
G.mapExtras = (c, o) => {
  const sign = (x, y, lab, badge, dim, left) => {
    const tw = textW(lab) + (badge ? textW(badge) + 17 : 10), x0 = Math.round(Math.max(V.cx + 3, Math.min(V.cx + V.cw - tw - 3, left ? x : x - tw / 2)));
    o.plaque(c, x0, y, tw, 13, dim);
    text(c, lab, x0 + 5, y + 3, { color: dim ? PAL.nat0 : PAL.pap0, shadow: PAL.nat4 });
    if (badge) { const bw = textW(badge) + 7; rect(c, x0 + tw - bw - 1, y + 1, bw, 10, PAL.kontur); rect(c, x0 + tw - bw, y + 1, bw - 1, 10, PAL.gul1); rect(c, x0 + tw - bw, y + 1, bw - 1, 1, PAL.gul0); rect(c, x0 + tw - bw, y + 10, bw - 1, 1, PAL.gul2); text(c, badge, x0 + tw - 4, y + 3, { align: 'r', color: PAL.ink, raw: true }); }
    return { x: x0, w: tw };
  };
  // tornet
  {
    const x = o.X(TOWER_AT[0]), y = o.Y(TOWER_AT[1]), open = towerOpen(), t = tower();
    rect(c, x - 7, y, 15, 2, 'rgba(20,24,48,0.35)');
    blit(c, towerSpr(!open), x - 10, y - 35);
    if (open) { const d = Math.round(Math.sin(G.t * 0.7) * 2); rect(c, x - 9 + d, y - 31, 9, 2, '#f0f4f6'); rect(c, x - 7 + d, y - 32, 5, 1, '#ffffff'); rect(c, x + 2 - d, y - 27, 8, 2, '#d8e4ee'); }
    const s = sign(x + 4, y + 3, L(['Tower', 'Tornet']), open && t.best ? String(t.best) : '', !open);
    const R = { x: Math.min(s.x, x - 12) - 2, y: y - 37, w: Math.max(s.w, 26) + 4, h: 56 };
    hit(R.x, R.y, R.w, R.h, () => (open ? G.show('torn') : say1(L(['The Endless Tower opens after {0} quests.', 'Det ändlösa tornet öppnas efter {0} uppdrag.'], TOWER_OPEN), 'bad')));
    G.rects.map_torn = R;
  }
  // veckans boss
  {
    const x = o.X(BOSS_AT[0]), y = o.Y(BOSS_AT[1]), open = weeklyOpen(), left = open ? weeklyLeft() : 0;
    rect(c, x - 8, y, 13, 2, 'rgba(20,24,48,0.35)');
    blit(c, bannerSpr(!open, open ? Math.floor(G.t * 2) % 2 : 0), x - 10, y - 25);
    const lab = L(WEEKLY_NAME), badge = open && left ? String(left) : '', tw0 = textW(lab) + (badge ? textW(badge) + 17 : 10);
    const s = sign(x - 11 - tw0, y - 13, lab, badge, !open, true);
    const R = { x: s.x - 2, y: y - 22, w: x + 10 - s.x + 2, h: 30 };
    hit(R.x, R.y, R.w, R.h, () => (open ? G.show('veckoboss') : say1(L(['The Boss of the Week comes after {0} quests.', 'Veckans boss kommer efter {0} uppdrag.'], WEEKLY_OPEN), 'bad')));
    G.rects.map_boss = R;
  }
};

// ---------- uppdragsrutan frågar: raden under rubriken och raden om vågorna ----------
G.modeSub = (q) => (q.mode === 'tower' ? L(['Swarm after swarm until the party falls', 'Svärm efter svärm tills gruppen faller']) : L(['Three attempts a week. The damage counts.', 'Tre försök i veckan. Skadan räknas.']));
G.modeWaves = (q) => (q.mode === 'tower' ? L(['From floor {0}', 'Från våning {0}'], q.from) : L(['{0} turns', '{0} turer'], WEEKLY_TURNS));
// «Fly?» i de två lägena: man behåller det man har vunnit
G.modeFlee = (q) => (q.mode === 'tower' ? L(['The climb ends here. The party keeps everything it has won so far.', 'Klättringen slutar här. Gruppen behåller allt den har vunnit hittills.']) : L(['The attempt ends here, and the damage so far counts.', 'Försöket slutar här, och skadan hittills räknas.']));
function go(q) {
  const b = modeBlock(q.mode);
  if (b === 'battle') { say1(L(['Finish the battle that is waiting first.', 'Gör klart striden som väntar först.']), 'bad'); return; }
  G.close(); play('note_tear', 0.7);
  G.show('quest', { q, ids: [], guest: null });
}

// ---------- tornets ruta ----------
M.torn = (c) => {
  const t = tower(), cp = towerCheckpoint(), left = towerChestsLeft();
  const body = L(['Swarm after swarm, and they grow stronger for every floor. Every fifth floor a boss guards a chest, with a better chance of a scroll than the quest board gives.', 'Svärm efter svärm, och de blir starkare för varje våning. Var femte våning vaktar en boss en kista, med bättre chans till en rulle än uppdragstavlan ger.']);
  const rule = L(['The party keeps what it has won when it falls.', 'Gruppen behåller det den vunnit när den faller.']);
  const mw = Math.min(226, V.cw - 8) - 16, bh = wrap(body, mw).length * LINE, rl = wrap(rule, mw).length;   // regeln får två rader på tyska (u208)
  const r = modal(c, 226, 128 + bh + (rl - 1) * LINE + (cp > 1 ? 30 : 0), L(TOWER_NAME), close);
  let y = r.y + 2;
  well(c, r.x, y, 44, 48, { gold: true }); blit(c, towerSpr(false), r.x + 12, y + 7);
  text(c, L(['Best floor', 'Bästa våningen']), r.x + 52, y + 4, { color: PAL.ink2 });
  text(c, String(t.best | 0), r.x + 52, y + 16, { color: PAL.gul0, scale: 2, shadow: PAL.kontur });
  text(c, fit(L(['Chests today: {0} of {1} left', 'Kistor i dag: {0} av {1} kvar'], left, TOWER_CHESTS), r.w - 54), r.x + 52, y + 37, { color: left ? PAL.gras4 : PAL.ink2 });
  y += 54;
  y += para(c, body, r.x, y, r.w, { color: PAL.ink }) * LINE + 4;
  y += para(c, rule, r.x, y, r.w, { color: PAL.kri3 }) * LINE + 3;
  button(c, r.x, y, r.w, 26, L(['Climb from floor 1', 'Klättra från våning 1']), () => go(towerNew(1)), { kind: cp > 1 ? 'wood' : 'go', icon: 'sword' });
  G.rects.torn_1 = { x: r.x, y, w: r.w, h: 26 };
  y += 30;
  if (cp > 1) { button(c, r.x, y, r.w, 26, L(['Climb from floor {0}', 'Klättra från våning {0}'], cp), () => go(towerNew(cp)), { kind: 'go', icon: 'sword' }); G.rects.torn_cp = { x: r.x, y, w: r.w, h: 26 }; }
};

// ---------- veckans boss ----------
const daysLeft = () => 7 - ((new Date(today() + 'T12:00:00').getDay() + 6) % 7);   // dagar till måndag (1–7)
function rankLine(rk) { return rk ? L(['Your place: {0} of {1}', 'Din plats: {0} av {1}'], rk.rank, rk.total) : ''; }
// frågar Game Center efter platsen. När alla försök är gjorda och platsen ligger i övre halvan kommer rullen.
async function askRank(d) {
  if (d.asked) return; d.asked = 1;
  await gcWeeklyScore(gcWeekly());
  const rk = await gcRank(GC_WEEKLY); d.rk = rk;
  if (!rk || weeklyLeft() > 0) return;
  const sc = claimByRank(rk.rank, rk.total);
  if (sc) { play('gift'); G.st8('veckoboss_rulle_plats'); if (sc.id) { if (G.modal === 'veckoboss') G.close(); G.show('bossres', { e: { mode: 'weekly', rankWin: 1, scroll: sc, ...weeklyTotals() } }); G.scrollFound?.(sc); } }
}
const weeklyTotals = () => { const v = weeklyInfo(); return { dmg: v.best, total: v.dmg, goal: v.goal, tries: v.tries, left: weeklyLeft(), gold: 0, xp: 0, ups: [], won: true, heroes: [] }; };
M.veckoboss = (c) => {
  const v = weeklyInfo(), d = G.mdata || (G.mdata = {}), m = MONSTERS[v.type], left = weeklyLeft(), gc = gcAvailable();
  if (gc && v.tries > 0) askRank(d);
  const goalTxt = v.won ? L(['This week’s scroll is yours. Well fought!', 'Veckans rulle är din. Bra kämpat!']) : L(['Reach the goal, or the top half of the leaderboard, and a Very rare scroll is yours.', 'Nå målet, eller den övre halvan av topplistan, så får du en mycket sällsynt rulle.']);
  const mw = Math.min(226, V.cw - 8) - 16, gh = wrap(goalTxt, mw).length * LINE, dh = wrap(L(v.mod.d), mw - 58).length * LINE;
  const r = modal(c, 226, 62 + Math.max(0, dh - 11) + 26 + 22 + gh + 8 + (d.rk ? 12 : 0) + 30 + (gc ? 28 : 0), L(WEEKLY_NAME), close);
  let y = r.y + 2;
  // bossen i en ruta, namnet, särdraget och svagheten
  well(c, r.x, y, 52, 52, { gold: true });
  { const im = monSpr(v.type, Math.floor(G.t * 2.5) % 2), s = monSize(v.type), fc = [s.w / 2, s.h / 2]; c.save(); c.beginPath(); c.rect(r.x + 2, y + 2, 48, 48); c.clip(); c.drawImage(im, Math.round(r.x + 26 - fc[0]), Math.round(y + 50 - Math.min(s.h, 60))); c.restore(); }
  text(c, fit(L(m.n), r.w - 58), r.x + 58, y + 2, { color: PAL.gul0, shadow: PAL.kontur });
  text(c, fit(L(v.mod.n) + ' · ' + L(['Lv {0}', 'Nv {0}'], v.lv + 1), r.w - 58), r.x + 58, y + 13, { color: PAL.rod0 });
  const dl = para(c, L(v.mod.d), r.x + 58, y + 24, r.w - 58, { color: PAL.ink2 });
  let wx = r.x + 58; const wy = y + 26 + dl * LINE;
  if (m.weak.length) { text(c, L(['Weak to:', 'Svaga mot:']), wx, wy, { color: PAL.ink }); wx += textW(L(['Weak to:', 'Svaga mot:'])) + 4; m.weak.forEach((el) => { const s2 = L(ELEMENTS[el]); text(c, s2, wx, wy, { color: ELCOL[el] }); wx += textW(s2) + 6; }); }
  y += Math.max(56, 26 + dl * LINE + 14);
  // försöken och skadan mot målet
  text(c, L(['Attempts', 'Försök']), r.x, y + 1, { color: PAL.ink });
  for (let i = 0; i < WEEKLY_TRIES; i++) { const px = r.x + textW(L(['Attempts', 'Försök'])) + 6 + i * 10, on = i < left; rect(c, px, y, 8, 8, PAL.kontur); rect(c, px + 1, y + 1, 6, 6, on ? PAL.gul1 : PAL.nat3); if (on) rect(c, px + 1, y + 1, 3, 2, PAL.gul0); }
  text(c, L(['New boss in {0} d', 'Ny boss om {0} d'], daysLeft()), r.x + r.w, y + 1, { align: 'r', color: PAL.ink2 });
  y += 13;
  meter(c, r.x, y, r.w, 9, Math.min(1, v.dmg / Math.max(1, v.goal)), v.won ? 'gul' : 'kri');
  y += 12;
  text(c, fit(L(['Damage {0} of {1}', 'Skada {0} av {1}'], fmtN(v.dmg), fmtN(v.goal)), r.w), r.x + r.w / 2, y, { align: 'c', color: v.dmg >= v.goal ? PAL.gras4 : PAL.ink });
  y += 13;
  if (d.rk) { text(c, fit(rankLine(d.rk), r.w), r.x + r.w / 2, y, { align: 'c', color: PAL.kri3 }); y += 12; }
  y += para(c, goalTxt, r.x, y, r.w, { color: v.won ? PAL.gras4 : PAL.ink2, align: 'c' }) * LINE + 6;
  button(c, r.x, y, r.w, 26, left ? L(['Choose the party', 'Välj gruppen']) : L(['No attempts left this week', 'Inga försök kvar i veckan']), () => go(weeklyNew()), { kind: 'go', icon: 'sword', disabled: !left, onDisabled: () => say1(L(['A new boss comes on Monday.', 'En ny boss kommer på måndag.']), 'bad') });
  G.rects.boss_go = { x: r.x, y, w: r.w, h: 26 };
  y += 30;
  if (gc) button(c, r.x, y, r.w, 24, L(['Leaderboard', 'Topplista']), async () => { const res = await gcShow(); if (res === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'bad'); }, { kind: 'teal', icon: 'medal' });
};

// ---------- efter striden ----------
function tiles(c, r, y, list) {
  const tw = Math.floor((r.w - (list.length - 1) * 4) / list.length);
  list.forEach(([ic, v, lab], i) => {
    const tx = r.x + i * (tw + 4);
    panel(c, tx, y - 2, tw, 28, 'note');
    const s2 = `+${fmtN(v)}`, sw = 18 + textW(s2, 2), sx = Math.round(tx + tw / 2 - sw / 2);
    A.icon(c, ic, sx, y + 1); text(c, s2, sx + 18, y + 1, { color: PAL.ink, scale: 2 });
    text(c, lab, tx + tw / 2, y + 16, { align: 'c', color: PAL.tra3 });
  });
  return 32;
}
const goldLab = () => (goldKey() ? L(['+ double gold', '+ dubbelt guld']) : L(['gold', 'guld']));   // Hjältekronan (p103)
function upsRows(c, r, y, e) {
  let h = 0;
  for (const id of e.ups || []) { const hh = heroById(id); if (hh) { A.icon(c, 'up', r.x, y + h - 3); text(c, fit(L(['{0} reached level {1}!', '{0} nådde nivå {1}!'], hh.name, hh.lvl), r.w - 20), r.x + 18, y + h + 1, { color: PAL.gras4 }); h += 14; } }
  return h;
}
const okBtn = (c, r, e) => { const by = r.y + r.h - 26; button(c, r.x + 20, by, r.w - 40, 24, L(['Well done!', 'Bra jobbat!']), () => { G.close(); G.afterMode?.(e); }, { kind: 'go' }); G.rects.result_ok = { x: r.x + 20, y: by, w: r.w - 40, h: 24 }; };
M.tornres = (c) => {
  const e = G.mdata.e, scr = e.chests.filter((ch) => ch.scroll).length;
  const restP = S.parties.find((p) => p.q.mode === 'tower' && p.t1 > now()), rest = restP ? restP.t1 - now() : 0;
  const hgt = 16 + 40 + 34 + e.chests.length * 14 + scr * 30 + (e.ups || []).length * 14 + (e.chests.length ? 0 : 14) + 14 + 34;
  const r = modal(c, 226, hgt, L(TOWER_NAME), null);
  let y = r.y + 2;
  const head = e.cleared ? L(['Floor {0} cleared', 'Våning {0} klarad'], e.top) : L(['The first floor was too much', 'Första våningen blev för svår']);
  text(c, head, r.x + r.w / 2, y, { align: 'c', color: PAL.gul0, scale: textW(head, 2) <= r.w ? 2 : 1, shadow: PAL.kontur });
  y += 22;
  text(c, e.newBest ? L(['A new record!', 'Nytt rekord!']) : L(['Best floor: {0}', 'Bästa våningen: {0}'], e.best), r.x + r.w / 2, y, { align: 'c', color: e.newBest ? PAL.glod2 : PAL.ink2 });
  y += 18;
  y += tiles(c, r, y, [['coin', e.gold, goldLab()], ['up', e.xp, L(['experience', 'erfarenhet'])]]);
  for (const ch of e.chests) {
    blit(c, A.chestSpr(true), r.x - 2, y - 6);
    text(c, fit(L(['Chest on floor {0}: +{1} gold', 'Kistan på våning {0}: +{1} guld'], ch.floor, fmtN(ch.gold)), r.w - 24), r.x + 22, y + 1, { color: PAL.ink });
    y += 14;
    if (ch.scroll && G.resultScroll) y += G.resultScroll(c, r, y + 4, { scroll: ch.scroll });
  }
  if (!e.chests.length) { text(c, fit(e.left ? L(['The next chest waits on floor {0}.', 'Nästa kista väntar på våning {0}.'], Math.max(CHEST_EVERY, (Math.floor(e.top / CHEST_EVERY) + 1) * CHEST_EVERY)) : L(['Today’s tower chests are opened. New ones tomorrow.', 'Dagens tornkistor är öppnade. Nya i morgon.']), r.w), r.x + r.w / 2, y + 1, { align: 'c', color: PAL.ink2 }); y += 14; }
  y += upsRows(c, r, y, e);
  if (rest > 0) text(c, fit(L(['The party rests {0}.', 'Gruppen vilar {0}.'], fmtTime(rest)), r.w), r.x + r.w / 2, y + 1, { align: 'c', color: PAL.ink2 });
  okBtn(c, r, e);
};
M.bossres = (c) => {
  const e = G.mdata.e, won = !!e.scroll;
  const hint = e.won ? (won ? (e.rankWin ? L(['You are in the top half of the leaderboard!', 'Du ligger i den övre halvan av topplistan!']) : L(['The goal is reached: the week’s scroll is yours!', 'Målet är nått: veckans rulle är din!'])) : L(['This week’s scroll is already yours.', 'Veckans rulle är redan din.']))
    : e.left ? L(['{0} attempts left. {1} more damage for the scroll.', '{0} försök kvar. {1} skada till för rullen.'], e.left, fmtN(Math.max(0, e.goal - e.total))) : L(['No attempts left. The top half of the leaderboard still gets the scroll.', 'Inga försök kvar. Den övre halvan av topplistan får ändå rullen.']);
  const mw = Math.min(226, V.cw - 8) - 16, hh = wrap(hint, mw).length * LINE;
  const r = modal(c, 226, 16 + 40 + 26 + hh + 6 + (won ? 30 : 0) + (e.gold ? 34 : 0) + (e.ups || []).length * 14 + 34, L(WEEKLY_NAME), null);
  let y = r.y + 2;
  const head = L(['{0} damage', '{0} i skada'], fmtN(e.dmg));
  text(c, head, r.x + r.w / 2, y, { align: 'c', color: PAL.gul0, scale: textW(head, 2) <= r.w ? 2 : 1, shadow: PAL.kontur });
  y += 24;
  meter(c, r.x, y, r.w, 9, Math.min(1, e.total / Math.max(1, e.goal)), e.total >= e.goal ? 'gul' : 'kri');
  y += 12;
  text(c, fit(L(['This week: {0} of {1}', 'Veckan: {0} av {1}'], fmtN(e.total), fmtN(e.goal)), r.w), r.x + r.w / 2, y, { align: 'c', color: PAL.ink });
  y += 16;
  y += para(c, hint, r.x, y, r.w, { color: won ? PAL.gras4 : PAL.ink2, align: 'c' }) * LINE + 6;
  if (won && G.resultScroll) y += G.resultScroll(c, r, y + 4, { scroll: e.scroll });
  if (e.gold) y += tiles(c, r, y + 2, [['coin', e.gold, goldLab()], ['up', e.xp, L(['experience', 'erfarenhet'])]]) + 2;
  y += upsRows(c, r, y, e);
  okBtn(c, r, e);
};

// main.js lämnar över hit när en strid i ett av lägena är slut
G.onModeDone = (e) => {
  play('chest');
  if ((e.ups || []).length) setTimeout(() => play('levelup'), 900);
  G.show(e.mode === 'tower' ? 'tornres' : 'bossres', { e });
  G.st8('strid_slut'); G.st8('strid_slut_' + e.mode);
  if (e.mode === 'tower') { G.st8('torn_klart'); if (e.newBest) G.st8('torn_rekord'); if (e.top >= 10) G.st8('torn_vaning_' + Math.min(50, Math.floor(e.top / 10) * 10)); }
  else { G.st8('veckoboss_forsok_' + e.tries); if (e.scroll) G.st8('veckoboss_rulle'); gcWeeklyScore(gcWeekly()).then(() => gcCheck()).catch(() => {}); }
  for (const sc of e.mode === 'tower' ? e.chests.map((ch) => ch.scroll) : [e.scroll]) if (sc) { G.st8('rulle_hittad'); G.st8('rulle_hittad_' + sc.rar); }
  bumpStreak(); markDay(); persist();
};
G.afterMode = (e) => { const sc = [e.scroll, ...(e.chests || []).map((ch) => ch.scroll)].filter(Boolean).sort((a, b) => (b.rar === 'legendary') - (a.rar === 'legendary'))[0]; if (sc) G.scrollFound?.(sc, e.heroes && e.heroes[0]); };
void REGIONS;
