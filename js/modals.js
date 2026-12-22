// Rutorna i Pixel Heroes: uppdraget och gruppen, gruppen på väg, hemkomsten med berättelsen, hjälten och
// utrustningen, värvning, uppgraderingar, loggen, dagens gåva, erbjudanden, kartområden, Mer, guiden och Fler spel.
import { V, PAL, rect, panel, meter, blit, shadow, text, textW, well, tag, plate } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, focusOnly, MBOX } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, LANGS, langName, setLang } from './i18n.js';
import * as A from './art.js';
import { trophySpr } from './sal.js';
import { gcAvailable, gcShow } from './gamecenter.js';
import { drawHeroAt } from './stridshjalte.js';
import { monSpr, monSize } from './monster.js';
import { plan, threat, recLevel, monStats, heroStats, isBossType } from './battle.js';
import { MONSTERS, BOSS, ELEMENTS, SKILLS, LIMITS, FAMILY } from './data.js';
import { CLASSES, CLS_ORDER, REGIONS, QUESTS, CHAINS, ITEM, SLOTS, STORIES, GIFTS, UPGRADES, UP_ORDER, CLIENTS, BARKS, FROST, CURIOS, CURIO_REWARD, BANNERS, PETS, HOW, DAILY, DAILY_GOLD, DAILY_BONUS, ACHS, FEST, FEST_NAME } from './data.js';
import {
  S, now, persist, heroById, heroState, power, xpNeed, travelMin, startBattle, freeTables, homeHeroes, fitsClass,
  equip, unequip, heal, healCost, dismiss, recruits, recruitCost, hire, maxHeroes, upCost, upgrade, takeGift, giftReady, streakNow,
  regionOpen, owns, goldKey, offerLeft, tables, partiesOut, sellItem, sellPrice, guestUsed, nextUnlock,
  dailyList, festActive, festDaysLeft, festNote, festGiftReady, takeFestGift, bannerOwned, petOwned, banner, pet, setBanner, setPet, curioCount, topRegion,
} from './state.js';
import { achDone, achCount, seeAch } from './mal.js';
import { HURRY_MIN, hurryLab, partyRest } from './screens.js';
import { fmtTime, fmtMin, fmtN, fit, qTitle, clsName, regName, stars, diffStars, heroFrame, productName, productDesc, doBuy, friends, openQuest, newBadge, itemIcon, regionView } from './screens.js';
import { priceText, restore, hasProduct } from './shop.js';
import { notisOn, setNotis, askOnce, declineAsk } from './notify.js';
import { soundOn, musicOn, ambOn, setSfx, setMusic, setAmb, play } from './sound.js';
import { vanner } from './vanner.js';
import { APP_STORE_ID, VERSION, WEB } from './config.js';
import { moreGames, loadMore, moreIcon, openStore } from './flerspel.js';
import { trainOpen, MAX_RANK, skillRank, placeLevel, placeOf, PLACES, CLASS_PLACE, buildCost } from './traning.js';
import { upList } from './traning.js';
import { loadout } from './rullar.js';
import { pathLim } from './vagar.js';
import { scrollTo } from './ui.js';

export const M = {};
const close = () => G.close();
// guldlist mellan avsnitt, ikon i ett fack med guldram och små pärlor som visar steg eller nivå
const sep = (c, x, y, w) => { rect(c, x, y, w, 1, '#a87020'); rect(c, x + 6, y, 2, 1, '#fff0a0'); };
function iconWell(c, name, x, y, s = 30) { well(c, x, y, s, s, { gold: true }); A.icon(c, name, Math.round(x + s / 2 - 8), Math.round(y + s / 2 - 8)); }
function pip(c, x, y, on) { rect(c, x, y, 6, 4, '#10122a'); rect(c, x + 1, y + 1, 4, 2, on ? PAL.gul1 : '#2a3358'); if (on) rect(c, x + 1, y + 1, 2, 1, PAL.gul0); }
// hyllplan i trä (kuriosahyllan)
const plank = (c, x, y, w) => c.drawImage(plate('plank:' + w, w, 6, (P) => { P.rect(0, 0, w, 6, 0x2a1c1e); P.rect(1, 1, w - 2, 1, 0xd8aa70); P.rect(1, 2, w - 2, 2, 0xa87848); P.rect(1, 4, w - 2, 1, 0x6e4a30); for (let i = 5; i < w - 4; i += 9) P.rect(i, 3, 3 + (i % 4), 1, 0x8a6038); P.rect(3, 5, 2, 1, 0x4e3428); P.rect(w - 5, 5, 2, 1, 0x4e3428); }), Math.round(x), Math.round(y));

// ---------- uppdraget: se monstren, välj grupp, till strid ----------
const THREAT = [[['Easy', 'Lätt'], 'gras4'], [['Fair', 'Jämnt'], 'gul3'], [['Hard', 'Svårt'], 'glod3'], [['Deadly', 'Livsfarligt'], 'rod2']];
const ELCOL = { fire: PAL.glod2, ice: PAL.vat3, bolt: PAL.gul3, holy: PAL.kri3 };
M.quest = (c) => {
  const d = G.mdata, q = d.q;
  const r = modal(c, 228, 352, fit(qTitle(q), 180), close);
  let y = r.y + 2;
  const cl = L(CLIENTS[q.client] || CLIENTS.farmer);
  text(c, fit(q.mode ? G.modeSub(q) : L(['Pinned by {0} · {1}', 'Uppsatt av {0} · {1}'], cl, regName(q.r)), r.w), r.x, y, { color: PAL.tra3 });
  y += 12;
  if (q.mode) text(c, fit(G.modeLine ? G.modeLine(q) : L(['Lv {0}', 'Nv {0}'], recLevel(q)) + ' · ' + regName(q.r), r.w), r.x, y, { color: PAL.ink2 });   // tornet och veckans boss: ingen lapp, inget pris
  else {
  stars(c, r.x, y + 2, diffStars(q)); text(c, L(['Lv {0}', 'Nv {0}'], recLevel(q)), r.x + 33, y, { color: PAL.ink2 });
  A.icon(c, 'coin', r.x + r.w - 92, y - 4); text(c, fmtN(q.gold * (goldKey() ? 2 : 1)), r.x + r.w - 75, y, { color: PAL.tra3 });
  A.icon(c, 'rep', r.x + r.w - 40, y - 4); text(c, `+${q.rep}`, r.x + r.w, y, { align: 'r', color: PAL.ink });
  }
  y += 14;
  // monstren i uppdraget, med svaga punkter
  const waves = plan(q), foes = [...new Set(waves.flat())], boss = foes.find((f) => isBossType(f));
  panel(c, r.x, y, r.w, 62, 'dark');
  text(c, q.mode ? G.modeWaves(q) : waves.length > 1 ? L(['{0} waves', '{0} vågor'], waves.length) : L(['1 wave', '1 våg']), r.x + 5, y + 4, { color: PAL.sten1 });
  if (boss) text(c, L(['Boss!', 'Boss!']), r.x + r.w - 5, y + 4, { align: 'r', color: PAL.rod0 });
  const cellW = Math.floor((r.w - 8) / Math.max(1, Math.min(4, foes.length)));
  foes.slice(0, 4).forEach((f, i) => {
    const im = monSpr(f, Math.floor(G.t * 2 + i) % 2), sz = monSize(f), cx = r.x + 4 + i * cellW + cellW / 2;
    c.save(); c.beginPath(); c.rect(r.x + 4 + i * cellW, y + 14, cellW, 34); c.clip();
    const sc = sz.h > 34 ? 0 : 1; c.drawImage(im, Math.round(cx - sz.w / 2), Math.round(y + 48 - Math.min(sz.h, 34) - (sc ? 0 : 0) - (sz.h > 34 ? sz.h - 34 : 0) * 0.4));
    c.restore();
    const m = MONSTERS[f];
    text(c, fit(L(m.n), cellW - 2), cx, y + 47, { align: 'c', color: PAL.pap0 });
    hit(r.x + 4 + i * cellW, y + 14, cellW, 44, () => G.swap('foe', { type: f, lv: recLevel(q) + (isBossType(f) ? 1 : 0) }), { quiet: false });
  });
  y += 64;
  const weak = [...new Set(foes.flatMap((f) => MONSTERS[f].weak))];
  text(c, L(['Weak to:', 'Svaga mot:']), r.x, y + 1, { color: PAL.ink });
  let wx = r.x + textW(L(['Weak to:', 'Svaga mot:'])) + 4;
  weak.forEach((el) => { const s2 = L(ELEMENTS[el]); text(c, s2, wx, y + 1, { color: ELCOL[el] }); wx += textW(s2) + 6; });
  y += 13;
  // gruppen: tre platser
  const sw = Math.floor((r.w - 8) / 3);
  for (let i = 0; i < 3; i++) {
    const sx = r.x + i * (sw + 4), id = d.ids[i], h = id && heroById(id), isGuest = !h && d.guest && i === d.ids.length;
    panel(c, sx, y, sw, 40, h || isGuest ? 'teal' : 'note');
    if (h) { c.save(); c.beginPath(); c.rect(sx + 1, y + 1, 26, 38); c.clip(); blit(c, A.hero(h, 0, false), sx - 3, y - 3); c.restore(); text(c, fit(h.name, sw - 28), sx + 26, y + 6, { color: PAL.ink }); text(c, L(['Lv {0}', 'Nv {0}'], h.lvl), sx + 26, y + 18, { color: PAL.ink2 }); A.icon(c, 'close', sx + sw - 14, y + 24, { alpha: 0.6 }); hit(sx, y, sw, 40, () => { d.ids.splice(i, 1); }); }
    else if (isGuest) { blit(c, A.mini(d.guest.klass, 0), sx + 6, y + 14); text(c, fit(d.guest.namn, sw - 22), sx + 20, y + 6, { color: PAL.ink }); text(c, L(['Guest', 'Gäst']), sx + 20, y + 18, { color: PAL.kri3 }); hit(sx, y, sw, 40, () => { d.guest = null; }); }
    else { well(c, sx + 3, y + 3, sw - 6, 34); text(c, '+', sx + sw / 2, y + 14, { align: 'c', color: PAL.pap4, scale: 2 }); }
  }
  y += 45;
  // hur farligt det ser ut
  const party = d.ids.map(heroById).filter(Boolean).concat(d.guest ? [{ lvl: d.guest.niva, gear: {} }] : []);
  const th = THREAT[threat(q, party)];
  text(c, L(['Danger', 'Fara']), r.x, y + 1, { color: PAL.ink });
  if (party.length) { const s2 = L(th[0]); text(c, s2, r.x + 40, y + 1, { color: PAL[th[1]] }); }
  else text(c, '–', r.x + 40, y + 1, { color: PAL.ink2 });
  if (!q.mode) { A.icon(c, 'clock', r.x + r.w - 66, y - 3); text(c, fmtMin(travelMin(q)), r.x + r.w, y + 1, { align: 'r', color: PAL.ink2 }); }
  y += 14;
  if (G.bandRow) y += G.bandRow(c, r.x, y, r.w, d.ids.map(heroById).filter(Boolean).map((h) => h.cls).concat(d.guest ? [d.guest.klass] : []));   // gillets band (bandvy.js, s205)
  // hjältar hemma att välja bland (och vänners utlånade)
  const avail = S.heroes.filter((h) => !d.ids.includes(h.id));
  const guests = (friends.list || vanner.cachad?.()?.vanner || []).filter((f) => f.lanad && CLASSES[f.lanad.klass] && !guestUsed(f.kod));
  const listH = r.y + r.h - 30 - y;
  const cw = 44, perRow = Math.max(1, Math.floor(r.w / cw)), cells = avail.length + (d.guest ? 0 : guests.length);
  const off = scroll(c, 'questpick', r.x - 2, y, r.w + 4, listH, Math.ceil(cells / perRow) * 46 + 2);
  avail.forEach((h, i) => {
    const cx = r.x + (i % perRow) * cw, cy = y + Math.floor(i / perRow) * 46 - off, st = heroState(h);
    well(c, cx, cy, cw - 3, 43, { gold: st === 'home', dim: st !== 'home' });
    c.save(); c.beginPath(); c.rect(cx + 2, cy + 2, cw - 7, 39); c.clip(); if (st !== 'home') c.globalAlpha = 0.55; blit(c, A.hero(h, 0, st !== 'home'), cx - 2, cy - 5); c.restore();
    tag(c, cx + cw - 17, cy + 2, 12, 10); text(c, String(h.lvl), cx + cw - 11, cy + 3, { align: 'c', color: PAL.ink });
    A.icon(c, A.CLS_ICON[h.cls], cx + cw - 19, cy + 11);
    text(c, fit(h.name, cw - 7), cx + 3, cy + 32, { color: st === 'home' ? PAL.pap0 : PAL.sten1, outline: '#141830', raw: true });
    if (st === 'hurt') A.icon(c, 'heart', cx + 14, cy + 12);
    if (st === 'out' || st === 'fight') A.icon(c, 'clock', cx + 14, cy + 12);
    if (st === 'train') A.icon(c, 'book', cx + 14, cy + 12);
    if (st === 'exp') A.icon(c, 'map', cx + 14, cy + 12);   // på expedition (js/expedition.js)
    hit(cx, cy, cw - 3, 43, () => {
      if (st === 'out' || st === 'fight') { say1(st === 'fight' ? L(['{0} is in battle.', '{0} är i strid.'], h.name) : L(['{0} is resting by the fire.', '{0} vilar vid brasan.'], h.name), 'bad'); return; }
      if (st === 'hurt') { G.swap('hero', { id: h.id }); return; }
      if (st === 'train') { say1(L(['{0} is training.', '{0} tränar.'], h.name), 'bad'); return; }
      if (st === 'exp') { say1(L(['{0} is out exploring.', '{0} är ute och utforskar.'], h.name), 'bad'); return; }
      if (d.ids.length + (d.guest ? 1 : 0) >= 3) { say1(L(['A party has three heroes at most.', 'En grupp har högst tre hjältar.']), 'bad'); return; }
      d.ids.push(h.id); play('equip', 0.5);
    });
  });
  if (!d.guest) guests.forEach((f, j) => {
    const i = avail.length + j, cx = r.x + (i % perRow) * cw, cy = y + Math.floor(i / perRow) * 46 - off;
    panel(c, cx, cy, cw - 3, 43, 'teal');
    blit(c, A.mini(f.lanad.klass, 0), cx + 5, cy + 5);
    tag(c, cx + cw - 17, cy + 2, 12, 10); text(c, `${f.lanad.niva}`, cx + cw - 11, cy + 3, { align: 'c', color: PAL.ink });
    text(c, fit(f.lanad.namn, cw - 7), cx + 3, cy + 22, { color: PAL.ink });
    text(c, fit(f.namn || '', cw - 7), cx + 3, cy + 32, { color: PAL.kri3 });
    hit(cx, cy, cw - 3, 43, () => { if (d.ids.length >= 3) { say1(L(['A party has three heroes at most.', 'En grupp har högst tre hjältar.']), 'bad'); return; } d.guest = { kod: f.kod, namn: f.lanad.namn, klass: f.lanad.klass, niva: f.lanad.niva, van: f.namn }; play('equip', 0.5); });
  });
  endScroll(c);
  // knapparna
  const by = r.y + r.h - 24, bw = Math.floor((r.w - 6) / 2);
  button(c, r.x, by, bw, 22, L(['Best party', 'Bästa gruppen']), () => autoParty(d), { kind: 'wood' });
  G.rects.best = { x: r.x, y: by, w: bw, h: 22 };
  const can = d.ids.length || d.guest, full = freeTables() <= 0;
  button(c, r.x + bw + 6, by, bw, 22, L(['Fight!', 'Till strid!']), () => doSend(d), { kind: 'go', icon: 'sword', disabled: !can || full, onDisabled: () => (full ? G.swap('busy') : say1(L(['Pick at least one hero.', 'Välj minst en hjälte.']), 'bad')) });
  G.rects.send = { x: r.x + bw + 6, y: by, w: bw, h: 22 };
};
// bästa gruppen: helst en som tål stryk, en som helar och den starkaste av resten
function autoParty(d) {
  const hs = homeHeroes().slice().sort((a, b) => power(b) - power(a));
  const pickIds = [];
  const take = (f) => { const h = hs.find((x) => f(x) && !pickIds.includes(x.id)); if (h) pickIds.push(h.id); };
  take((h) => CLASSES[h.cls].role === 'tank');
  take((h) => CLASSES[h.cls].role === 'heal');
  while (pickIds.length < 3) { const h = hs.find((x) => !pickIds.includes(x.id)); if (!h) break; pickIds.push(h.id); }
  d.ids = pickIds.slice(0, d.guest ? 2 : 3);
  if (!d.ids.length) say1(L(['Everyone is busy or resting.', 'Alla är upptagna eller vilar.']), 'bad');
  play('equip', 0.5);
}
function doSend(d) {
  const first = !S.stats.quests;
  const B = startBattle(d.q, d.ids, d.guest);
  if (!B) { say1(L(['That party cannot go right now.', 'Gruppen kan inte ge sig av just nu.']), 'bad'); return; }
  if (d.guest) B.guestKod = d.guest.kod;
  play('depart');
  G.close();
  G.go('battle');
  G.st8(first ? 'forsta_strid' : 'strid');
  G.onSent?.(B);
}
// ett monster: värden, svaga punkter och vad det kan göra
M.foe = (c) => {
  const d = G.mdata, m = MONSTERS[d.type], st = monStats(d.type, d.lv);
  const r = modal(c, 210, 196, fit(L(m.n), 160), close);
  let y = r.y + 4;
  const im = monSpr(d.type, Math.floor(G.t * 2) % 2), sz = monSize(d.type);
  // rutan är lika stor som figuren (förut en liten figur i en stor ruta). Figuren ritas i spelets egen
  // bildpunktsstorlek, aldrig förstorad (pixelstilen: samma bildpunkt överallt), rapporten u8
  const bw0 = Math.max(40, Math.min(66, sz.w + 12)), bh0 = Math.max(40, Math.min(66, sz.h + 10)), by0 = y + Math.round((66 - bh0) / 2), bx0 = r.x + Math.round((66 - bw0) / 2);
  well(c, bx0 - 2, by0 - 2, bw0 + 4, bh0 + 4, { gold: true });
  shadow(c, bx0 + bw0 / 2, by0 + bh0 - 4, Math.max(5, sz.w / 3), 1);
  c.save(); c.beginPath(); c.rect(bx0, by0, bw0, bh0); c.clip(); c.drawImage(im, Math.round(bx0 + bw0 / 2 - sz.w / 2), Math.round(by0 + bh0 - 3 - sz.h)); c.restore();
  const rows = [[L(['Level', 'Nivå']), d.lv], [L(['Life', 'Liv']), st.hp], [L(['Strength', 'Styrka']), st.atk], [L(['Magic', 'Magi']), st.mag], [L(['Defence', 'Försvar']), st.def], [L(['Speed', 'Fart']), st.spd]];
  rows.forEach(([k, v], i) => { text(c, k, r.x + 72, y + i * 11, { color: PAL.ink2 }); text(c, String(v), r.x + r.w, y + i * 11, { align: 'r', color: PAL.ink }); });
  y += 72;
  const list = (els) => els.map((el) => L(ELEMENTS[el])).join(', ') || '–';
  text(c, L(['Weak to: {0}', 'Svag mot: {0}'], list(m.weak)), r.x, y, { color: PAL.gras4 }); y += 12;
  text(c, L(['Resists: {0}', 'Tål: {0}'], list(m.res)), r.x, y, { color: PAL.rod2 }); y += 14;
  para(c, L(['Tip: magic of the right element hits much harder.', 'Tips: magi av rätt element träffar mycket hårdare.']), r.x, y, r.w, { color: PAL.ink2 });
};

// ---------- en grupp på väg hem ----------
M.party = (c) => {
  const p = S.parties.find((x) => x.id === G.mdata.id);
  if (!p) { G.close(); return; }
  const r = modal(c, 220, 176, fit(qTitle(p.q), 170), close);
  const left = p.t1 - now();
  let y = r.y + 4;
  p.heroes.map(heroById).filter(Boolean).forEach((h, i) => { blit(c, A.hero(h, 0, Math.floor(G.t * 1.1 + i * 2) % 5 === 0 && G.t % 1 < 0.15), r.x + i * 28 - 2, y - 15); });
  if (p.guest) blit(c, A.mini(p.guest.klass, 0), r.x + 6 + p.heroes.length * 28, y + 16);
  text(c, regName(p.q.r), r.x + r.w, y + 4, { align: 'r', color: PAL.kri3 });
  y += 38;
  meter(c, r.x, y, r.w, 9, 1 - Math.max(0, left) / (p.t1 - p.t0), 'kri');
  y += 14;
  text(c, left > 0 ? partyRest(p).txt : L(['They are rested!', 'De är utvilade!']), r.x + r.w / 2, y, { align: 'c', color: PAL.ink });   // den längsta vilotiden (m206)
  y += 14;
  para(c, L(['After the battle the party rests by the fire, even when the app is closed. You will get a note when they are ready.', 'Efter striden vilar gruppen vid brasan, även när appen är stängd. Du får en notis när de är redo.']), r.x, y, r.w, { color: PAL.ink2 });
  const by = r.y + r.h - 24;
  if (left > HURRY_MIN) { button(c, r.x, by, r.w, 22, hurryLab(), () => G.hurry(), { kind: 'gold', icon: 'hourglass' }); G.rects.partynow = { x: r.x, y: by, w: r.w, h: 22 }; } else delete G.rects.partynow;   // bara med mer än 2 minuter kvar (m216)
};

// ---------- hemkomsten: kistan, berättelsen och bytet ----------
M.result = (c) => {
  const e = G.mdata.e, age = G.t - (G.mdata.t0 ?? (G.mdata.t0 = G.t));
  const great = e.res === 'great', fail = e.res === 'fail';
  const title = e.story && G.storyTitle ? G.storyTitle(e) : e.chain ? L(CHAINS[e.chain.c].parts[e.chain.p]) : L(QUESTS[e.qi][0]);
  // höjden följer innehållet (förut stod halva rutan tom)
  const story = e.story && !e.fled && e.res !== 'fail' && G.storyText ? G.storyText(e) : (e.fled ? L(['{a} shouted "Run!" and nobody argued. The monsters kept the field, but everyone made it home.', '{a} ropade "Spring!" och ingen protesterade. Monstren fick behålla fältet, men alla kom hem.']) : L(STORIES[e.res][e.si])).replace('{a}', e.names[0]).replace('{b}', e.names[1]).replace('{c}', e.names[2]);
  // efter förlust: hur länge de vilar, Sjukstugan och ett lättare uppdrag (rapporten 17 dec, m11)
  const rest = fail && !e.fled ? Math.max(0, ...e.heroes.map((id) => (heroById(id)?.hurt || 0) - now())) : 0;
  const infCost = rest > 0 ? upCost('infirmary') : null;
  const mw = Math.min(230, V.cw - 8) - 16, failTxt = fail ? (e.fled ? L(['Nobody got hurt. Try an easier quest, or level up and come back.', 'Ingen blev skadad. Ta ett lättare uppdrag, eller gå upp i nivå och kom tillbaka.']) : rest > 0 ? L(['The heroes rest for {0}. Better gear, higher levels and magic the monsters are weak to help next time.', 'Hjältarna vilar i {0}. Bättre utrustning, högre nivå och magi som monstren är svaga mot hjälper nästa gång.'], fmtTime(rest)) : L(['The heroes have rested and are ready again.', 'Hjältarna har vilat och är redo igen.'])) : '';
  const estH = 18 + 34 + Math.max(4, wrap(story, mw).length) * LINE + 6 + 32 + (e.item ? 18 : 0) + (G.resultScrollH?.(e) || 0) + (e.trophy ? 16 : 0) + e.ups.length * 14 + (e.chainDone ? 14 : 0) + (e.story?.mantle ? 14 : 0) + (e.curio ? 16 : 0) + (e.festN ? 14 : 0) + (fail ? wrap(failTxt, mw).length * LINE : 0) + (infCost != null ? 30 : 0) + 36;
  const r = modal(c, 230, Math.max(190, estH), fit(title, 180), null, fail ? 'note' : 'pap');
  let y = r.y + 2;
  blit(c, A.chestSpr(age > 0.5), r.x + r.w / 2 - 11, y);
  if (age > 0.5 && !fail) for (let i = 0; i < 5; i++) { const a = G.t * 2 + i * 1.3, rr = 14 + (age * 10 % 6); rect(c, r.x + r.w / 2 + Math.cos(a) * rr, y + 8 + Math.sin(a) * rr * 0.5, 1, 1, PAL.gul0); }
  y += 20;
  const head = great ? L(['A flawless victory!', 'En felfri seger!']) : e.fled ? L(['The party ran away', 'Gruppen flydde']) : fail ? L(['The party was beaten', 'Gruppen blev besegrad']) : L(['Victory!', 'Seger!']);
  text(c, head, r.x + r.w / 2, y, { align: 'c', color: great ? PAL.glod2 : fail ? PAL.rod2 : PAL.gras4, scale: 1 });
  y += 14;
  // berättelsen skrivs fram
  const n = Math.floor(Math.max(0, age - 0.4) * 55);
  sep(c, r.x - 2, y - 2, r.w + 4);
  const lines = para(c, story, r.x, y, r.w, { color: PAL.ink, n });
  if (n < story.length && Math.floor(G.t * 20) % 3 === 0) play('quill', 0.25);
  y += Math.max(4, lines) * LINE + 6;
  sep(c, r.x - 2, y - 4, r.w + 4);
  // bytet: guld och rykte som stora brickor som räknas upp när berättelsen är skriven (rapporten u4)
  const told = 0.4 + story.length / 55, k = Math.max(0, Math.min(1, (age - Math.min(told, 2.5)) / 0.8));
  const tiles = [['coin', e.gold, L(['gold', 'guld'])]];
  if (e.rep) tiles.push(['rep', e.rep, L(['reputation', 'rykte'])]);
  if (e.potion) tiles.push(['potion', 1, L(['potion', 'dryck'])]);
  const tw = Math.floor((r.w - (tiles.length - 1) * 4) / tiles.length);
  // Hjältekronan (p103): «+ dubbelt guld» under guldet, när texten får plats på brickan
  { const dbl = L(['+ double gold', '+ dubbelt guld']); if (goldKey() && e.gold > 0 && !fail && textW(dbl) <= tw - 4) tiles[0][2] = dbl; }
  tiles.forEach(([ic, v, lab], i) => {
    const tx = r.x + i * (tw + 4);
    panel(c, tx, y - 2, tw, 28, 'note');
    const s2 = `+${fmtN(Math.round(v * k))}`, sw = 18 + textW(s2, 2), sx = Math.round(tx + tw / 2 - sw / 2);
    A.icon(c, ic, sx, y + 1);
    text(c, s2, sx + 18, y + 1, { color: PAL.ink, scale: 2 });
    text(c, lab, tx + tw / 2, y + 16, { align: 'c', color: PAL.tra3 });
  });
  if (k > 0 && k < 1 && Math.floor(G.t * 12) % 2 === 0) play('blip', 0.12, 1.2 + k * 0.6);
  if (e.gold > 0) { G.goldHold = true; G.coinFrom = { x: r.x + tw / 2, y: y + 6 }; }   // guldet uppe räknas upp först när mynten flugit dit
  y += 32;
  if (e.item) { const it = ITEM[e.item]; panel(c, r.x, y - 4, r.w, 16, 'teal'); A.icon(c, itemIcon(e.item), r.x + 2, y - 4); text(c, fit(L(['New: {0} +{1}', 'Ny: {0} +{1}'], L(it.n), it.p), r.w - 24), r.x + 20, y, { color: PAL.ink }); y += 18; }
  if (G.resultScroll) y += G.resultScroll(c, r, y, e);   // rullar ur kistorna (js/rullvy.js)
  if (e.trophy) { blit(c, trophySpr(e.trophy), r.x + 2, y - 2); text(c, L(['A new trophy for the shelf!', 'En ny trofé till hyllan!']), r.x + 18, y + 1, { color: PAL.glod2 }); y += 16; }
  for (const id of e.ups) { const h = heroById(id); if (h) { A.icon(c, 'up', r.x, y - 3); text(c, fit(L(['{0} reached level {1}!', '{0} nådde nivå {1}!'], h.name, h.lvl), r.w - 20), r.x + 18, y + 1, { color: PAL.gras4 }); y += 14; } }
  if (e.chainDone) { text(c, L(['The week quest is complete!', 'Veckouppdraget är klart!']), r.x, y + 1, { color: PAL.glod2 }); y += 14; }
  if (e.story?.mantle && G.storyMantle) y += G.storyMantle(c, e, r.x, y, r.w);   // berättelsens mantel (js/vagvy.js)
  if (e.curio) { const cu = CURIOS.find((x) => x.id === e.curio); blit(c, A.curioSpr(e.curio), r.x + 1, y - 3); text(c, fit(L(['A curio for the shelf: {0}', 'Kuriosa till hyllan: {0}'], L(cu.n)), r.w - 20), r.x + 18, y + 1, { color: PAL.lila2 }); y += 16; }
  if (e.festN) { A.icon(c, G.festIcon?.(e.festId) || 'lantern', r.x, y - 3); text(c, fit(G.festRow?.(e) || (e.festN >= FEST.notes ? L(['Festival notes {0}/{1}: the Lantern banner is yours!', 'Festlappar {0}/{1}: Lyktfanan är din!'], Math.min(e.festN, FEST.notes), FEST.notes) : L(['Festival notes {0}/{1}', 'Festlappar {0}/{1}'], Math.min(e.festN, FEST.notes), FEST.notes)), r.w - 20), r.x + 18, y + 1, { color: PAL.glod2 }); y += 14; }
  if (fail) y += para(c, failTxt, r.x, y, r.w, { color: PAL.ink2 }) * LINE + 4;
  if (infCost != null) {
    panel(c, r.x, y, r.w, 26, 'pap');
    A.icon(c, 'potion', r.x + 3, y + 5);
    para(c, L(['Infirmary: rest goes twice as fast', 'Sjukstuga: vilan går dubbelt så fort']), r.x + 22, y + 3, r.w - 92, { color: PAL.ink });
    button(c, r.x + r.w - 64, y + 4, 60, 18, fmtN(infCost), () => { if (upgrade('infirmary')) { play('build'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(UPGRADES.infirmary.name))); G.st8('sjukstuga_efter_forlust'); } }, { kind: 'gold', icon: 'coin', disabled: S.gold < infCost, onDisabled: () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
  }
  // «Nästa uppdrag» när en grupp kan skickas direkt (inte under guiden, som pekar på knappen till vänster)
  const okLab = great ? L(['Wonderful!', 'Underbart!']) : fail ? L(['We will try again', 'Vi försöker igen']) : L(['Well done!', 'Bra jobbat!']);
  const easier = fail && S.board.notes.filter((q) => q.d < e.d || (q.d === e.d && q.r < e.r)).sort((a, b) => a.d - b.d || a.r - b.r)[0];
  const nextQ = (S.seen.guide | 0) >= 99 && freeTables() > 0 && homeHeroes().length > 0 && (fail ? easier : S.board.notes[0]);
  const bw2 = nextQ ? Math.floor((r.w - 6) / 2) : r.w - 40, bx2 = nextQ ? r.x : r.x + 20, by2 = r.y + r.h - 26;
  button(c, bx2, by2, bw2, 24, fit(okLab, bw2 - 8), () => { G.close(); G.afterResult?.(e); }, { kind: nextQ ? 'wood' : 'go' });
  G.rects.result_ok = { x: bx2, y: by2, w: bw2, h: 24 };
  if (nextQ) {
    button(c, r.x + bw2 + 6, by2, bw2, 24, fit(fail ? L(['Easier quest', 'Lättare uppdrag']) : L(['Next quest', 'Nästa uppdrag']), bw2 - 8), () => { G.close(); G.afterResult?.(e); if (!G.modal) { openQuest(nextQ); G.st8('nasta_uppdrag'); } }, { kind: 'go' });
    G.rects.result_next = { x: r.x + bw2 + 6, y: by2, w: bw2, h: 24 };
  }
};

// ---------- hjälten: nivå, värden, färdigheter, utrustning, låna ut, vila ----------
M.hero = (c) => {
  const h = heroById(G.mdata.id);
  if (!h) { G.close(); return; }
  if (h.lvl > (h.seenLvl || 1)) { h.seenLvl = h.lvl; persist(); }
  const mw = Math.min(228, V.cw - 8) - 16;
  const tro = trainOpen(), dw = tro ? 54 : 4;   // med träningen öppen står en «Träna» till höger om varje färdighet (u105)
  // hjälten visar de färdigheter den tar med i striden, högst fyra (rullarna, js/rullar.js). Raden under säger hur
  // många den kan, och «Välj» öppnar valet när den kan fler än fyra (js/rullvy.js, rapporten s110)
  const kan = loadout(h);
  const skRow = (id) => Math.max(tro ? 27 : 0, 10 + wrap(L(SKILLS[id].d), mw - dw).length * LINE + 2);
  const skH = kan.reduce((a, id) => a + skRow(id), 0) + (G.loadRowH?.(h) || 0) + (G.heroRowH?.(h) || 0);
  const r = modal(c, 228, Math.max(376, 18 + 110 + skH + 4 + 99 + 24 + 26), fit(h.name, 160), close);
  let y = r.y + 2;
  well(c, r.x, y, 44, 50, { gold: true });
  shadow(c, r.x + 22, y + 44, 8, 1);
  drawHeroAt(c, h, r.x + 22, y + 44, { pose: Math.floor(G.t / 3) % 4 === 3 ? 8 : 0, blink: Math.floor(G.t * 1.3) % 5 === 0 && G.t % 1 < 0.15 });
  text(c, clsName(h.cls), r.x + 50, y + 2, { color: PAL.tra3 });
  text(c, L(['Level {0}', 'Nivå {0}'], h.lvl), r.x + 50, y + 13, { color: PAL.ink });
  meter(c, r.x + 50, y + 25, r.w - 50, 7, h.xp / xpNeed(h.lvl), 'gul');
  text(c, `${h.xp}/${xpNeed(h.lvl)}`, r.x + r.w, y + 13, { align: 'r', color: PAL.ink2 });
  para(c, L(CLASSES[h.cls].trait), r.x + 50, y + 35, r.w - 50, { color: PAL.ink2 });
  y += 58;
  // värdena (med utrustningen)
  const st = heroStats(h), cols = [[L(['Life', 'Liv']), st.hp], [L(['Magic pts', 'Magipoäng']), st.mp], [L(['Strength', 'Styrka']), st.atk], [L(['Magic', 'Magi']), st.mag], [L(['Defence', 'Försvar']), st.def], [L(['Speed', 'Fart']), st.spd]];
  const cw = Math.floor(r.w / 2);
  panel(c, r.x - 2, y - 4, r.w + 4, 38, 'dark');   // värdena står på en nedsänkt stenplatta
  rect(c, r.x + cw - 2, y - 1, 1, 32, '#2a3358');
  cols.forEach(([k, v], i) => { const xx = r.x + (i % 2) * cw + 3, yy = y + Math.floor(i / 2) * 11; text(c, k, xx, yy, { color: PAL.ink2 }); text(c, String(v), xx + cw - 10, yy, { align: 'r', color: PAL.gul0, raw: true }); });
  y += 38;
  // färdigheterna och genombrottet
  const lim = LIMITS[pathLim(h)];
  text(c, L(['Limit: {0}', 'Genombrott: {0}'], L(lim.n)), r.x, y + 1, { color: PAL.rod2 });
  hit(r.x, y - 1, r.w, 11, () => say1(L(lim.d)), { quiet: true });
  y += 12;
  // varje färdighet med namn och kostnad på första raden och hela texten under (rapporten u5)
  const hst = heroState(h), plv = placeLevel(placeOf(h));
  delete G.rects.train_btn;
  for (const id of kan) {
    const sk = SKILLS[id], rh = skRow(id), rk = skillRank(h, id);
    const nm = fit(L(sk.n), r.w - (tro ? 122 : 40)), mp = `${sk.mp} ${L(['MP', 'MP'])}`;
    text(c, nm, r.x, y, { color: PAL.ink });
    if (tro) { text(c, mp, r.x + textW(nm) + 5, y, { color: PAL.bla2 }); for (let j = 0; j < MAX_RANK; j++) { rect(c, r.x + r.w - 89 + j * 7, y + 1, 6, 6, '#10122a'); rect(c, r.x + r.w - 88 + j * 7, y + 2, 4, 4, j < rk ? PAL.gul1 : PAL.nat4); if (j < rk) rect(c, r.x + r.w - 88 + j * 7, y + 2, 2, 1, PAL.gul0); } }
    else text(c, mp, r.x + r.w, y, { align: 'r', color: PAL.bla2 });
    para(c, L(sk.d), r.x + 4, y + 10, r.w - dw, { color: PAL.tra3 });
    if (tro && hst !== 'train') {   // egen «Träna» som öppnar valet med den här färdigheten vald; hela raden är tryckytan
      const max = rk >= MAX_RANK, open = () => G.swap('train', { id: h.id, sel: id }), bx = r.x + r.w - 48, by = y + Math.round((rh - 24) / 2);
      if (max) text(c, L(['Mastered', 'Fulländad']), r.x + r.w, y + 12, { align: 'r', color: PAL.gul1, raw: true });
      else { hit(r.x, y - 1, r.w, rh, open); button(c, bx, by, 48, 22, plv ? L(['Train', 'Träna']) : L(['Build', 'Bygg']), open, { kind: hst === 'home' ? (plv ? 'teal' : 'gold') : 'wood' }); if (!G.rects.train_btn) G.rects.train_btn = { x: bx, y: by, w: 48, h: 22 }; }
    }
    y += rh;
  }
  if (G.loadRow) y += G.loadRow(c, h, r.x, y, r.w);
  if (G.heroRow) y += G.heroRow(c, h, r.x, y, r.w);   // vägen och berättelsen (js/vagvy.js, rapporten s209/s210)
  y += 4;
  // utrustning (syns på figuren och påverkar striden). «Byt» är 44 pt hög (u105)
  ['w', 'a', 't'].forEach((s2, i) => {
    const yy = y + i * 33, it = h.gear[s2] && ITEM[h.gear[s2]], cnt = S.inv.filter((x) => ITEM[x].s === s2 && fitsClass(h, x)).length;
    panel(c, r.x, yy, r.w, 30, 'note');
    well(c, r.x + 3, yy + 5, 20, 20, it ? {} : { dim: true });
    A.icon(c, itemIcon(h.gear[s2], s2), r.x + 5, yy + 7, it ? {} : { alpha: 0.3 });
    text(c, it ? fit(L(it.n), r.w - 98) : fit(s2 === 't' ? L(SLOTS[s2]) : L(SLOTS[s2]) + ': ' + allowedFam(h, s2), r.w - 76), r.x + 26, yy + 11, { color: it ? PAL.ink : PAL.pap4 });
    if (it) text(c, `+${it.p}`, r.x + r.w - 52, yy + 11, { align: 'r', color: PAL.kri3 });
    if (s2 === 'w') G.rects.gear_w = { x: r.x + r.w - 46, y: yy + 2, w: 43, h: 25 };
    button(c, r.x + r.w - 46, yy + 2, 43, 25, cnt ? L(['Change', 'Byt']) : it ? L(['Off', 'Av']) : '–', () => { if (cnt) G.swap('items', { id: h.id, s: s2 }); else if (it) { unequip(h, s2); play('equip'); } }, { kind: cnt ? 'gold' : 'wood', disabled: !cnt && !it, dot: cnt > 0 && !it });
  });
  y += 99;
  if (hst === 'hurt') { text(c, L(['Resting: {0}', 'Vilar: {0}'], fmtTime(h.hurt - now())), r.x, y + 4, { color: PAL.rod2 }); button(c, r.x + r.w - 92, y, 92, 18, S.potions > 0 ? L(['Potion ({0})', 'Dryck ({0})'], S.potions) : `${healCost(h)}`, () => { if (heal(h)) { play('heal'); say1(L(['{0} feels much better!', '{0} mår mycket bättre!'], h.name)); } else say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad'); }, { kind: 'teal', icon: S.potions > 0 ? 'potion' : 'coin' }); }
  else if (hst === 'out') { A.icon(c, 'lantern', r.x - 1, y); text(c, L(['Resting by the fire.', 'Vilar vid brasan.']), r.x + 17, y + 4, { color: PAL.kri3 }); }
  else if (tro && hst === 'train') G.trainBar?.(c, h, r.x, y, r.w);   // «Tränar 0:45 · Titta» (js/traningsvy.js)
  const lent = S.lend === h.id;
  button(c, r.x, r.y + r.h - 22, r.w - 50, 20, lent ? L(['Lent to friends', 'Utlånad till vänner']) : L(['Lend to friends', 'Låna ut till vänner']), () => G.setLend(lent ? 0 : h.id), { kind: lent ? 'on' : 'wood', icon: 'friends' });
  const can = S.heroes.length > 3 && hst !== 'out' && hst !== 'fight';
  button(c, r.x + r.w - 46, r.y + r.h - 22, 46, 20, G.mdata.sure ? L(['Sure?', 'Säker?']) : L(['Retire', 'Avsked']), () => { if (!G.mdata.sure) { G.mdata.sure = true; return; } if (dismiss(h)) { G.close(); say1(L(['{0} retired to a cosy cottage.', '{0} flyttade till en mysig stuga.'], h.name)); } }, { kind: G.mdata.sure ? 'red' : 'wood', disabled: !can, onDisabled: () => say1(L(['The guild needs at least three heroes.', 'Gillet behöver minst tre hjältar.']), 'bad') });
};
const allowedFam = (h, s2) => (s2 === 'w' ? CLASSES[h.cls].wpn : CLASSES[h.cls].arm).map((f) => L(FAMILY[f])).join(', ');
// välj utrustning till en plats (eller sälj). Klassen kan bara bära sina sorter.
M.items = (c) => {
  const h = heroById(G.mdata.id), s2 = G.mdata.s;
  if (!h) { G.close(); return; }
  const r = modal(c, 220, 270, L(SLOTS[s2]), close);
  const list = [...new Set(S.inv.filter((x) => ITEM[x].s === s2))].sort((a, b) => (fitsClass(h, b) - fitsClass(h, a)) || ITEM[b].p - ITEM[a].p);
  const cur = h.gear[s2] && ITEM[h.gear[s2]];
  if (cur) A.icon(c, itemIcon(h.gear[s2]), r.x, r.y - 3);
  text(c, cur ? L(['Now: {0} +{1}', 'Nu: {0} +{1}'], L(cur.n), cur.p) : L(['Nothing equipped', 'Inget på'], ''), r.x + (cur ? 19 : 0), r.y + 2, { color: PAL.ink2 });
  const off = scroll(c, 'items', r.x - 2, r.y + 14, r.w + 4, r.h - 16, list.length * 26);
  list.forEach((id, i) => {
    const it = ITEM[id], yy = r.y + 14 + i * 26 - off, n = S.inv.filter((x) => x === id).length, ok = fitsClass(h, id);
    panel(c, r.x, yy, r.w, 23, ok ? 'note' : 'dark');
    well(c, r.x + 2, yy + 2, 19, 19, ok ? {} : { dim: true });
    A.icon(c, itemIcon(id), r.x + 3, yy + 3, ok ? {} : { alpha: 0.4 });
    text(c, fit(L(it.n) + (n > 1 ? ` ×${n}` : ''), r.w - 110), r.x + 22, yy + 4, { color: ok ? PAL.ink : PAL.sten1 });
    text(c, ok ? `+${it.p}` + (it.f ? ' · ' + L(FAMILY[it.f]) : '') : L(['Not for a {0}', 'Inte för {0}'], clsName(h.cls)), r.x + 22, yy + 13, { color: !ok ? PAL.rod0 : !cur || it.p > cur.p ? PAL.gras4 : PAL.ink2 });
    if (ok && id === S.seen.gearItem) G.rects.equip_sel = { x: r.x + r.w - 92, y: yy + 3, w: 44, h: 17 };
    if (ok) button(c, r.x + r.w - 92, yy + 3, 44, 17, L(['Equip', 'Ta på']), () => { if (equip(h, id)) { play('equip'); G.st8('utrustning'); if (id === S.seen.gearItem && (S.seen.guide | 0) < 99) { G.queue = G.queue.filter(([m]) => m !== 'hero'); say1(L(['{0} now carries the {1}.', '{0} bär nu {1}.'], h.name, L(it.n))); } G.close(); } }, { kind: 'go' });
    button(c, r.x + r.w - 44, yy + 3, 40, 17, fit(L(['Sell {0}', 'Sälj {0}'], sellPrice(id)), 38), () => { sellItem(id); play('coins'); }, { kind: 'wood' });
  });
  endScroll(c);
};

// ---------- värva hjältar vid dörren ----------
M.recruit = (c) => {
  const r = modal(c, 224, 242, L(['Recruit', 'Värva']), close);
  const list = recruits(), cost = recruitCost(), full = S.heroes.length >= maxHeroes();
  para(c, full ? L(['The bunks are full. Build Bunk Beds in the guild hall (hammer) for more heroes.', 'Sängarna är fulla. Bygg våningssängar i gillesalen (hammaren) för fler hjältar.']) : L(['Two hopefuls knock on the door each day.', 'Två hoppfulla knackar på dörren varje dag.']), r.x, r.y + 2, r.w, { color: PAL.ink2 });
  let y = r.y + 30;
  if (!list.length) text(c, L(['Come back tomorrow for new faces.', 'Kom tillbaka i morgon för nya ansikten.']), r.x + r.w / 2, y + 30, { align: 'c', color: PAL.tra3 });
  list.forEach((cand, i) => {
    panel(c, r.x, y, r.w, 70, 'note');
    well(c, r.x + 4, y + 8, 34, 54, { gold: true });
    shadow(c, r.x + 21, y + 56, 8, 1);
    c.save(); c.beginPath(); c.rect(r.x + 6, y + 10, 30, 50); c.clip(); blit(c, A.hero(cand, 0, Math.floor(G.t * 1.1 + i * 2) % 5 === 0 && G.t % 1 < 0.15), r.x + 5, y + 10); c.restore();
    text(c, cand.name, r.x + 43, y + 6, { color: PAL.ink });
    text(c, `${clsName(cand.cls)} · ${L(['Lv {0}', 'Nv {0}'], cand.lvl)}`, r.x + 43, y + 17, { color: PAL.tra3 });
    // var klassen tränar, och om platsen är byggd (rapporten 18 dec, m106)
    { const pl = CLASS_PLACE[cand.cls] || 'yard', ok = placeLevel(pl) > 0; text(c, fit(L(['Trains at: {0}', 'Tränar i {0}'], L(PLACES[pl].name)) + (ok ? '' : ' ' + L(['(not built)', '(inte byggd)'])), r.w - 48), r.x + 43, y + 28, { color: ok ? PAL.kri0 : PAL.gul1, raw: true }); }
    para(c, L(CLASSES[cand.cls].trait), r.x + 43, y + 40, r.w - 48, { color: PAL.ink2 });
    if (i === 0) G.rects.hire0 = { x: r.x + r.w - 64, y: y + 2, w: 60, h: 20 };
    button(c, r.x + r.w - 64, y + 4, 60, 18, fmtN(cost), () => { const g7 = (S.seen.guide | 0) === 7, h = hire(i); if (h) { tipStep(8); play('door'); say1(L(['{0} joined the guild!', '{0} gick med i gillet!'], h.name)); G.st8('rekryt'); if (g7) G.close(); } else say1(full ? L(['No free bunk.', 'Ingen ledig säng.']) : L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad'); }, { kind: 'gold', icon: 'coin', disabled: full || S.gold < cost, onDisabled: () => say1(full ? L(['No free bunk.', 'Ingen ledig säng.']) : L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
    y += 76;
  });
};

// ---------- gillets uppgraderingar ----------
M.upgrades = (c) => {
  const r = modal(c, 228, 290, L(['Guild upgrades', 'Gillets uppgraderingar']), close);
  // listan rullar (träningsplatserna kom till 18 dec). Tipset om första bygget rullar fram den billigaste raden
  const list = upList(), tip = S.seen.buildTip === 2 ? list.filter((x) => upCost(x) != null && S.gold >= upCost(x)).sort((x, y) => upCost(x) - upCost(y))[0] : '';
  // raderna växer med texten, så att tredje raden på finska inte går ut under kanten (rapporten u208)
  const rh = list.map((k) => Math.max(52, 25 + wrap(L(UPGRADES[k].desc), r.w - 76).length * LINE + 6)), at = []; let sum = 0;
  for (const h of rh) { at.push(sum); sum += h; }
  if (tip) scrollTo('upgrades', Math.max(0, Math.min(sum - r.h, at[list.indexOf(tip)] - 104)));
  for (const k of UP_ORDER) delete G.rects['up_' + k];
  const off = scroll(c, 'upgrades', r.x - 2, r.y, r.w + 4, r.h, sum);
  list.forEach((k, i) => {
    const u = UPGRADES[k], y = r.y + 2 + at[i] - off, lvl = S.up[k], cost = upCost(k);
    if (y < r.y - rh[i] || y > r.y + r.h) return;
    const vis = y + 14 >= r.y && y + 33 <= r.y + r.h;
    panel(c, r.x, y, r.w, rh[i] - 4, 'note');
    well(c, r.x + 3, y + 3, 20, 20, { gold: true });
    A.icon(c, u.icon, r.x + 5, y + 5);
    text(c, fit(L(u.name), r.w - 96), r.x + 27, y + 4, { color: PAL.ink });
    for (let j = 0; j < u.cost.length; j++) pip(c, r.x + 27 + j * 8, y + 15, j < lvl);
    para(c, L(u.desc), r.x + 6, y + 25, r.w - 76, { color: PAL.ink2 });
    if (cost != null && vis) G.rects['up_' + k] = { x: r.x + r.w - 66, y: y + 14, w: 62, h: 19 };
    if (cost == null) text(c, L(['Done', 'Klar']), r.x + r.w - 8, y + 16, { align: 'r', color: PAL.gras4 });
    else button(c, r.x + r.w - 66, y + 14, 62, 19, fmtN(cost), () => { if (upgrade(k)) { if (S.seen.buildTip === 2) S.seen.buildTip = 3; play('build'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(u.name))); G.st8('uppgradering'); G.upNews?.(k); } }, { kind: 'gold', icon: 'coin', disabled: S.gold < cost, onDisabled: () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
  });
  endScroll(c);
};

// ---------- loggen: berättelserna ----------
M.log = (c) => {
  S.seen.log = now();
  const r = modal(c, 230, 340, L(['The guild log', 'Gillets logg']), close);
  if (!S.log.length) { para(c, L(['Nothing yet. Send out your first party!', 'Inget än. Skicka ut din första grupp!']), r.x, r.y + 10, r.w, { color: PAL.ink2, align: 'c' }); return; }
  const items = S.log.map((e) => {
    const story = L(STORIES[e.res][e.si]).replace('{a}', e.names[0]).replace('{b}', e.names[1]).replace('{c}', e.names[2]);
    return { e, story, h: 16 + wrap(story, r.w - 10).length * LINE + 8 };
  });
  const off = scroll(c, 'log', r.x - 2, r.y, r.w + 4, r.h, items.reduce((s, x) => s + x.h, 0));
  let y = r.y - off;
  for (const it of items) {
    if (y + it.h > r.y - 10 && y < r.y + r.h + 10) {
      const e = it.e, title = e.chain ? L(CHAINS[e.chain.c].parts[e.chain.p]) : L(QUESTS[e.qi][0]);
      panel(c, r.x, y, r.w, it.h - 3, 'note');
      A.icon(c, e.res === 'fail' ? 'heart' : e.res === 'great' ? 'star' : 'check', r.x + 2, y + 1);
      text(c, fit(title, r.w - 64), r.x + 20, y + 5, { color: PAL.ink });
      text(c, `+${fmtN(e.gold)}`, r.x + r.w - 5, y + 5, { align: 'r', color: PAL.tra3 });
      para(c, it.story, r.x + 5, y + 17, r.w - 10, { color: PAL.ink2 });
    }
    y += it.h;
  }
  endScroll(c);
};

// ---------- dagens gåva ----------
M.gift = (c) => {
  const d = G.mdata || {};
  const r = modal(c, 226, 200, L(['Daily gift', 'Dagens gåva']), close);
  const day = S.gift.i % 7, cw = Math.floor((r.w - 12) / 7);
  GIFTS.forEach((g, i) => {
    const cur = d.res ? (S.gift.i - 1) % 7 : day, x = r.x + i * (cw + 2), y = r.y + 10, taken = i < cur;
    panel(c, x, y, cw, 46, i === cur ? 'gold' : taken ? 'note' : 'pap');
    text(c, String(i + 1), x + cw / 2, y + 4, { align: 'c', color: PAL.ink2 });
    A.icon(c, g.chest ? 'chest' : g.potion ? 'potion' : g.horse ? 'scroll' : 'coin', x + cw / 2 - 8, y + 15);
    text(c, g.gold ? String(g.gold) : `×${g.potion || g.horse || 1}`, x + cw / 2, y + 34, { align: 'c', color: PAL.ink });
  });
  const sn = streakNow();
  para(c, sn >= 3 ? L(['{0} days in a row: +20% gold on gifts!', '{0} dagar i rad: +20 % guld på gåvorna!'], sn) : L(['Come back tomorrow for the next card. Day 7 is a treasure chest.', 'Kom tillbaka i morgon för nästa kort. Dag 7 är en skattkista.']), r.x, r.y + 64, r.w, { color: PAL.ink2, align: 'c' });
  if (d.res) {
    const g = d.res;
    const t = [g.gold ? `+${g.gold + g.bonus}` : '', g.potion ? L(['+{0} potions', '+{0} drycker'], g.potion) : '', g.horse ? L(['+1 Master’s Hourglass', '+1 Mästarens timglas']) : '', g.item ? L(ITEM[g.item].n) : ''].filter(Boolean).join(' · ');
    text(c, t, r.x + r.w / 2, r.y + 100, { align: 'c', color: PAL.gras4 });
    button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Thank you!', 'Tack!']), close, { kind: 'go' });
  } else button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, giftReady() ? L(['Open the gift', 'Öppna gåvan']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { const res = takeGift(); if (res) { play('gift'); d.res = res; G.mdata = d; G.st8('gava'); } else G.close(); }, { kind: 'go', icon: 'gift', disabled: !giftReady() && !d.res, onDisabled: close });
};

// ---------- belöningsruta (köp, svit, nytt område) ----------
M.reward = (c) => {
  const d = G.mdata;
  const r = modal(c, 210, 162, d.title, close);
  iconWell(c, d.icon || 'star', r.x + r.w / 2 - 15, r.y + 2);
  para(c, d.body, r.x, r.y + 38, r.w, { color: PAL.ink, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Hooray!', 'Hurra!']), close, { kind: 'go' });
};

// ---------- erbjudanden ----------
function offerBox(c, k, title, body, onNo) {
  const r = modal(c, 214, 200, title, () => { close(); onNo?.(); });
  iconWell(c, SHOP_ICON[k] || 'star', r.x + r.w / 2 - 15, r.y + 2);
  para(c, body, r.x, r.y + 38, r.w, { color: PAL.ink, align: 'c' });
  button(c, r.x + 10, r.y + r.h - 50, r.w - 20, 22, `${productName(k)}  ${priceText(k)}`, async () => { const res = await doBuy(k); if (res === 'ok') G.close(); }, { kind: 'go' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 20, L(['Not now', 'Inte nu']), () => { close(); onNo?.(); }, { kind: 'wood' });
  return r;
}
const SHOP_ICON = { guldnyckel: 'crown', askkarta: 'map', bord3: 'friends', startgille: 'gift', hastar: 'hourglass', frostkarta: 'map', lyktpaket: 'lantern', larlingspaket: 'scroll' };
// startpaketet: fyra brickor som visar vad man får, och nedräkningen (rapporten u8)
const OFFER_ROGUE = { cls: 'rogue', name: '', skin: 2, hair: 1, lvl: 1 };
M.offer = (c) => {
  // efter den första rullen (rapporten p104): guldet räcker inte till hallens nivå 2
  const why = G.mdata?.why === 'rulle' ? L(['Your first scroll! The 500 gold helps you build the hall where it is trained.', 'Din första rulle! De 500 guldet hjälper dig att bygga hallen där den tränas.']) : '';
  const r = modal(c, 214, 212 + (why ? Math.max(0, wrap(why, Math.min(214, V.cw - 8) - 16).length - 1) * LINE : 0), productName('startgille'), close);
  const tw = Math.floor((r.w - 4) / 2), th = 52;
  const tiles = [['rogue', L(['A Rogue', 'En skälm'])], ['banner', L(['One more party', 'En grupp till'])], ['potion', L(['3 potions', '3 drycker'])], ['coin', L(['500 gold', '500 guld'])]];
  tiles.forEach(([ic, lab], i) => {
    const tx = r.x + (i % 2) * (tw + 4), ty = r.y + 2 + Math.floor(i / 2) * (th + 4);
    panel(c, tx, ty, tw, th, 'note'); well(c, tx + 3, ty + 3, tw - 6, th - 17);
    if (ic === 'rogue') { shadow(c, tx + tw / 2, ty + 34, 7, 1); c.save(); c.beginPath(); c.rect(tx + 5, ty + 5, tw - 10, th - 21); c.clip(); blit(c, A.hero(OFFER_ROGUE, Math.floor(G.t * 2) % 2 ? 0 : 0, Math.floor(G.t * 0.8) % 6 === 0), tx + tw / 2 - 16, ty - 11); c.restore(); }
    else { const bob = Math.round(Math.sin(G.t * 3 + i) * 1); shadow(c, tx + tw / 2, ty + 32, 7, 1); A.icon(c, ic, tx + tw / 2 - 8, ty + 12 + bob); }
    text(c, fit(lab, tw - 6), tx + tw / 2, ty + th - 12, { align: 'c', color: PAL.ink });
  });
  let y = r.y + 2 + 2 * (th + 4) + 2;
  if (why) para(c, why, r.x, y, r.w, { color: PAL.ink, align: 'c' });
  else para(c, L(['Only for new guilds. Ends in {0}.', 'Bara för nya gillen. Slutar om {0}.'], fmtTime(offerLeft())), r.x, y, r.w, { color: PAL.rod2, align: 'c' });
  button(c, r.x + 10, r.y + r.h - 52, r.w - 20, 24, `${L(['Get it', 'Hämta'])}  ${priceText('startgille')}`, async () => { const res = await doBuy('startgille'); if (res === 'ok') G.close(); }, { kind: 'gold' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, L(['Not now', 'Inte nu']), close, { kind: 'wood' });
};
M.busy = (c) => {
  const first = partiesOut().sort((a, b) => a.t1 - b.t1)[0];
  if (!owns('bord3')) offerBox(c, 'bord3', L(['Every banner is out', 'Alla fanor är ute']), L(['All {0} parties are on the road. With the Third Banner one more party can be out at the same time, forever.', 'Alla {0} grupper är ute. Med tredje fanan kan en grupp till vara ute samtidigt, för alltid.'], tables()));
  else {
    const r = modal(c, 210, 140, L(['Every banner is out', 'Alla fanor är ute']), close);
    para(c, first ? L(['The next party is rested in {0}.', 'Nästa grupp har vilat klart om {0}.'], fmtTime(first.t1 - now())) : L(['Finish the battle that is waiting first.', 'Gör klart striden som väntar först.']), r.x, r.y + 6, r.w, { color: PAL.ink, align: 'c' });
    button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, 'OK', close, { kind: 'go' });
  }
};
M.horses = (c) => { offerBox(c, 'hastar', productName('hastar'), L(['Every party on the way home is back right now, and all training is finished at once.', 'Alla grupper på väg hem är tillbaka direkt, och all träning blir klar på en gång.'])); };
// fly från striden?
M.flee = (c) => {
  const r = modal(c, 210, 128, L(['Run away?', 'Fly?']), close);
  para(c, S.battle?.q.mode ? G.modeFlee(S.battle.q) : L(['The party gets home safe, but there is no reward and the quest note is gone.', 'Gruppen kommer hem oskadd, men det blir ingen belöning och lappen är borta.']), r.x, r.y + 6, r.w, { color: PAL.ink, align: 'c' });
  const bw = Math.floor((r.w - 6) / 2);
  button(c, r.x, r.y + r.h - 24, bw, 22, L(['Keep fighting', 'Slåss vidare']), close, { kind: 'go' });
  button(c, r.x + bw + 6, r.y + r.h - 24, bw, 22, L(['Run', 'Fly']), () => { G.close(); G.flee?.(); }, { kind: 'red' });
};

// ---------- ett område på kartan ----------
M.region = (c) => {
  const i = G.mdata.r, reg = REGIONS[i], open = regionOpen(i), cs = CLS_ORDER.filter((k) => CLASSES[k].reg === i), cls = cs[0], two = cs.length > 1 && i > 0;
  const r = modal(c, 214, cls ? (two ? 296 : 232) : 172, regName(i), close);
  const done = S.log.filter((e) => e.r === i && e.res !== 'fail').length;
  const vw = 96, tx = r.x + vw + 6, tw = r.w - vw - 6, ty = r.y + 4;
  regionView(c, i, r.x, r.y + 2, vw, 80);   // en bit av kartan: så här ser området ut
  if (!open) { well(c, r.x + vw / 2 - 11, r.y + 31, 22, 22, { gold: true }); A.icon(c, 'lock', r.x + vw / 2 - 8, r.y + 34); }
  if (open) para(c, L(['Open. {0} quests done here. New notes from {1} appear on the quest board.', 'Öppet. {0} uppdrag klara här. Nya lappar från {1} kommer upp på tavlan.'], done, regName(i)), tx, ty, tw, { color: PAL.ink });
  else para(c, L(['Opens when the guild has {0} reputation (now {1}).', 'Öppnas när gillet har {0} i rykte (nu {1}).'], reg.rep, S.rep), tx, ty, tw, { color: PAL.ink });
  if (cls) {   // klassen (eller klasserna) som området ger: stridshjälten i ett fack och klassens egenhet bredvid
    (two ? cs.slice(0, 2) : [cls]).forEach((k, n) => {
      const cy = r.y + 88 + n * 64;
      panel(c, r.x, cy, r.w, 58, 'note');
      well(c, r.x + 4, cy + 4, 36, 50, { gold: true });
      shadow(c, r.x + 22, cy + 48, 8, 1);
      drawHeroAt(c, { cls: k, skin: n ? 0 : 2, hair: n ? 1 : 3, gear: {} }, r.x + 22, cy + 48, { pose: 0, blink: Math.floor(G.t * 1.3 + n) % 5 === 0 && G.t % 1 < 0.15 });
      text(c, L(['New class: {0}', 'Ny klass: {0}'], clsName(k)), r.x + 45, cy + 6, { color: PAL.gul3 });
      para(c, L(CLASSES[k].trait), r.x + 45, cy + 19, r.w - 50, { color: PAL.ink2 });
    });
  }
  if (!open && i === 3) button(c, r.x + 10, r.y + r.h - 26, r.w - 20, 22, `${productName('askkarta')}  ${priceText('askkarta')}`, async () => { G.st8('erbjudande_visat'); const res = await doBuy('askkarta'); if (res === 'ok') G.close(); }, { kind: 'go', icon: 'map' });
  else if (!open && i === FROST && hasProduct('frostkarta')) button(c, r.x + 10, r.y + r.h - 26, r.w - 20, 22, `${productName('frostkarta')}  ${priceText('frostkarta')}`, async () => { G.st8('erbjudande_visat'); const res = await doBuy('frostkarta'); if (res === 'ok') G.close(); }, { kind: 'go', icon: 'snow' });
  else button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'wood' });
};

// ---------- välj hjälte att låna ut ----------
M.lend = (c) => {
  const r = modal(c, 220, 280, L(['Lend a hero', 'Låna ut en hjälte']), close);
  para(c, L(['Friends can take this hero along on one quest a day. You get part of the gold, and your hero stays here too.', 'Vänner kan ta med hjälten på ett uppdrag om dagen. Du får en del av guldet, och hjälten stannar kvar här också.']), r.x, r.y + 2, r.w, { color: PAL.ink2 });
  const off = scroll(c, 'lend', r.x - 2, r.y + 50, r.w + 4, r.h - 52, S.heroes.length * 26 + 26);
  S.heroes.forEach((h, i) => {
    const y = r.y + 50 + i * 26 - off, on = S.lend === h.id;
    panel(c, r.x, y, r.w, 23, on ? 'teal' : 'note');
    heroFrame(c, h, r.x + 2, y + 1);
    text(c, fit(`${h.name} · ${clsName(h.cls)} ${L(['Lv {0}', 'Nv {0}'], h.lvl)}`, r.w - 30), r.x + 26, y + 7, { color: PAL.ink });
    hit(r.x, y, r.w, 23, () => { G.setLend(h.id); G.close(); });
  });
  const y = r.y + 50 + S.heroes.length * 26 - off;
  button(c, r.x + 30, y + 2, r.w - 60, 18, L(['Lend nobody', 'Låna inte ut']), () => { G.setLend(0); G.close(); }, { kind: 'wood' });
  endScroll(c);
};

// ---------- notisfrågan (spelets egen ruta före Apples) ----------
M.notis = (c) => {
  const r = modal(c, 214, 182, L(['Home again!', 'Hemma igen!']), () => { declineAsk(); close(); });
  iconWell(c, 'bell', r.x + r.w / 2 - 15, r.y + 2);
  para(c, L(['Want a note when your heroes come home, and when new quests are pinned to the board?', 'Vill du få en notis när hjältarna kommer hem och när nya uppdrag sätts upp på tavlan?']), r.x, r.y + 38, r.w, { color: PAL.ink, align: 'c' });
  button(c, r.x + 10, r.y + r.h - 50, r.w - 20, 22, L(['Yes, tell me', 'Ja, säg till']), () => { askOnce(); close(); }, { kind: 'go' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); close(); }, { kind: 'wood' });
};

// ---------- Mer: inställningar ----------
M.more = (c) => {
  const r = modal(c, 214, 376, L(['More', 'Mer']), close);
  const rows = [
    [musicOn() ? L(['Music: on', 'Musik: på']) : L(['Music: off', 'Musik: av']), 'music', () => setMusic(!musicOn()), musicOn()],
    [soundOn() ? L(['Sounds: on', 'Ljud: på']) : L(['Sounds: off', 'Ljud: av']), 'sound', () => setSfx(!soundOn()), soundOn()],
    [ambOn() ? L(['Ambience: on', 'Miljöljud: på']) : L(['Ambience: off', 'Miljöljud: av']), 'lantern', () => setAmb(!ambOn()), ambOn()],
    [notisOn() ? L(['Notifications: on', 'Notiser: på']) : L(['Notifications: off', 'Notiser: av']), 'bell', () => setNotis(!notisOn()), notisOn()],
    [`${L(['Language', 'Språk'])}: ${langName(LANG)}`, 'globe', () => G.swap('lang')],
    [L(['The guild log', 'Gillets logg']), 'scroll', () => { G.close(); G.show('log'); }],
    [L(['How to play', 'Så spelar du']), 'book', () => { G.guideStep = 0; G.close(); G.show('guide'); }],
    [L(['Achievements', 'Prestationer']), 'medal', () => { G.close(); G.show('ach'); }],
    [L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'star', () => { G.close(); G.show('flerspel'); }],
    [L(['Restore purchases', 'Återställ köp']), 'bag', async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases work in the app.', 'Köp fungerar i appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : L(['Purchases restored.', 'Köpen är återställda.'])); }],
    [L(['Rate Pixel Heroes', 'Betygsätt Pixel Heroes']), 'heart', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`)],
    [L(['Privacy', 'Integritet']), 'lock', () => openUrl(WEB + 'privacy.html')],
  ];
  rows.forEach(([lab, ic, fn, on], i) => button(c, r.x, r.y + 2 + i * 27, r.w, 23, lab, fn, { kind: on ? 'on' : 'wood', icon: ic }));   // påslaget = guldram
  text(c, `Pixel Heroes ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 8, { align: 'c', color: PAL.pap4 });
};
export function openUrl(u) { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { location.href = u; } }
M.lang = (c) => {
  const r = modal(c, 200, 330, L(['Language', 'Språk']), close);
  const cw = Math.floor((r.w - 4) / 2);
  LANGS.forEach(([id, name], i) => button(c, r.x + (i % 2) * (cw + 4), r.y + 2 + Math.floor(i / 2) * 25, cw, 21, name, () => { if (id !== LANG) setLang(id); else G.close(); }, { kind: id === LANG ? 'on' : 'wood' }));
};

// ---------- så spelar du (öppnas från Mer) ----------
const GUIDE = [
  ['note', ['The quest board', 'Uppdragstavlan'], ['Townsfolk pin jobs to the board in the GUILD tab. Tap a quest to see its monsters, their weak spots and how dangerous it looks for your party.', 'Stadsborna sätter upp jobb på tavlan under fliken GILLE. Tryck på ett uppdrag för att se monstren, deras svaga punkter och hur farligt det ser ut för din grupp.']],
  ['sword', ['Turn-based battles', 'Turbaserade strider'], ['The row at the top shows who acts next. On a hero’s turn pick Attack, Skills (cost magic points), Guard (halves damage and gives back magic), Potion or the Limit.', 'Raden överst visar vem som agerar härnäst. På en hjältes tur väljer du Anfall, Färdigheter (kostar magipoäng), Försvar (halverar skadan och ger tillbaka magi), Dryck eller Genombrottet.']],
  ['star', ['The Limit', 'Genombrottet'], ['The gold bar fills when a hero deals and takes damage. When it is full the Limit button lights up: every class has its own big move.', 'Den gula mätaren fylls när hjälten slår och blir träffad. När den är full lyser knappen Genombrott: varje klass har sitt eget stora drag.']],
  ['book', ['Weak spots', 'Svaga punkter'], ['Fire, ice, lightning and light hit some monsters much harder. Tap a monster on the quest note to see what it is weak to.', 'Eld, is, blixt och ljus träffar vissa monster mycket hårdare. Tryck på ett monster på lappen för att se vad det är svagt mot.']],
  ['clock', ['The walk home', 'Hemvägen'], ['After the battle the party walks home in real time, even when the app is closed. Each banner in the hall is one party that can be out.', 'Efter striden går gruppen hem i riktig tid, även när appen är stängd. Varje fana i salen är en grupp som kan vara ute.']],
  ['heroes', ['Gear and levels', 'Utrustning och nivåer'], ['In HEROES you equip weapons, armour and charms. Gear shows on the hero and changes their numbers. New levels teach new skills.', 'Under HJÄLTAR ger du hjältarna vapen, rustning och amuletter. Utrustningen syns på hjälten och ändrar värdena. Nya nivåer lär dem nya färdigheter.']],
  ['map', ['Reputation and the map', 'Rykte och kartan'], ['Every victory raises the guild’s reputation. It opens Gloomfen, Wreck Coast, the Cinder Wastes and the Skyreach Ruins, with new classes, monsters and bosses.', 'Varje seger höjer gillets rykte. Det öppnar Dystermyren, Vrakkusten, Sotödemarken och Himlaruinerna, med nya klasser, monster och bossar.']],
  ['tasks', ['Every day', 'Varje dag'], ['The bar under the hall has three daily tasks, the Curio Shelf, your banners and pets, and the achievements.', 'Raden under salen har tre uppgifter om dagen, kuriosahyllan, dina fanor och husdjur och prestationerna.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [ic, t, body] = GUIDE[i];
  const r = modal(c, 214, 212, L(t), close);
  iconWell(c, ic, r.x + r.w / 2 - 15, r.y + 2);
  para(c, L(body), r.x, r.y + 38, r.w, { color: PAL.ink, align: 'c' });
  for (let k = 0; k < n; k++) pip(c, r.x + r.w / 2 - n * 5 + k * 10, r.y + r.h - 32, k <= i);
  const bw = Math.floor((r.w - 8) / 2), by = r.y + r.h - 24;
  // bladvändning mellan sidorna (saknas filen hörs trycket som förut)
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; play('page', 0.8, 1, 1, 'tap'); }, { kind: 'wood', quiet: true });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) { G.guideStep = i + 1; play('page', 0.8, 1, 1, 'tap'); } else { play('tap'); G.close(); } }, { kind: 'go', quiet: true });
};

// ---------- fler spel från 8bitcat ----------
M.flerspel = (c) => {
  loadMore();
  const r = modal(c, 220, 340, L(['More games', 'Fler spel']), close);
  const list = moreGames();
  const off = scroll(c, 'flerspel', r.x - 2, r.y, r.w + 4, r.h, list.length * 30);
  list.forEach((g, i) => {
    const y = r.y + i * 30 - off;
    panel(c, r.x, y, r.w, 27, 'note');
    const im = moreIcon(g);
    if (im) c.drawImage(im, r.x + 2, y + 2); else well(c, r.x + 2, y + 2, 23, 23);
    text(c, fit(g.namn, r.w - 34), r.x + 30, y + 9, { color: PAL.ink });
    hit(r.x, y, r.w, 27, () => openStore(g));
  });
  endScroll(c);
};

// ======================================================================= 1.1
// ---------- dagens uppgifter ----------
M.daily = (c) => {
  const list = dailyList(), d = S.daily;
  const r = modal(c, 222, 238, L(['Daily tasks', 'Dagens uppgifter']), close);
  para(c, L(['Three new tasks every day. {0} gold each, and {1} gold and a potion for all three.', 'Tre nya uppgifter varje dag. {0} guld var, och {1} guld och en dryck för alla tre.'], DAILY_GOLD, DAILY_BONUS), r.x, r.y + 2, r.w, { color: PAL.ink2, align: 'c' });
  list.forEach((k, i) => {
    const y = r.y + 34 + i * 40, done = d.done.includes(k), n = DAILY[k].n, pr = Math.min(n, d.prog[k] | 0);
    panel(c, r.x, y, r.w, 36, done ? 'teal' : 'note');
    A.icon(c, done ? 'check' : 'tasks', r.x + 4, y + 4);
    text(c, fit(L(DAILY[k].t), r.w - 70), r.x + 24, y + 5, { color: PAL.ink });
    meter(c, r.x + 24, y + 20, r.w - 90, 6, pr / n, done ? 'gras' : 'gul');
    text(c, `${pr}/${n}`, r.x + r.w - 62, y + 19, { color: PAL.ink2 });
    A.icon(c, 'coin', r.x + r.w - 40, y + 10); text(c, String(DAILY_GOLD), r.x + r.w - 6, y + 14, { align: 'r', color: PAL.tra3 });
  });
  const by = r.y + 34 + 3 * 40 + 2;
  text(c, d.bonus ? L(['All three done today. See you tomorrow!', 'Alla tre klara i dag. Vi ses i morgon!']) : L(['New tasks at midnight.', 'Nya uppgifter vid midnatt.']), r.x + r.w / 2, by + 2, { align: 'c', color: d.bonus ? PAL.gras4 : PAL.ink2 });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' });
};

// ---------- kuriosahyllan ----------
M.curios = (c) => {
  S.seen.curio = curioCount();
  const r = modal(c, 226, 296, L(['The Curio Shelf', 'Kuriosahyllan']), close);
  G.bestBtn?.(c, r);   // bestiariet (bestiarium.js, s206)
  para(c, L(['Odd treasures turn up on quests, two in each region. Fill the shelf for {0} gold and the Snow Fox.', 'Konstiga skatter dyker upp på uppdragen, två i varje område. Fyll hyllan så får du {0} guld och snöräven.'], CURIO_REWARD), r.x, r.y + 2, r.w, { color: PAL.ink2, align: 'c' });
  const cw = Math.floor(r.w / 2);
  CURIOS.forEach((cu, i) => {
    const x = r.x + (i % 2) * cw, y = r.y + 40 + Math.floor(i / 2) * 40, has = !!S.curios[cu.id];
    well(c, x + 2, y + 2, cw - 6, 24, has ? {} : { dim: true });
    plank(c, x + 1, y + 23, cw - 4);
    blit(c, A.curioSpr(cu.id, !has), x + 6, y + 9);
    text(c, fit(has ? L(cu.n) : '???', cw - 32), x + 24, y + 5, { color: has ? PAL.ink : PAL.pap4 });
    text(c, fit(regName(cu.r), cw - 32), x + 24, y + 14, { color: cu.r === FROST ? PAL.bla2 : PAL.tra3 });
  });
  const n = curioCount();
  text(c, n >= CURIOS.length ? L(['The shelf is full! The Snow Fox lives by the fire.', 'Hyllan är full! Snöräven bor vid brasan.']) : L(['{0} of {1} found', '{0} av {1} hittade'], n, CURIOS.length), r.x + r.w / 2, r.y + r.h - 40, { align: 'c', color: n >= CURIOS.length ? PAL.gras4 : PAL.ink });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' });
};

// ---------- utseende: fanan och husdjuret ----------
// rutans text på en eller två rader (villkoren är längre än namnen)
function cellLabel(c, s, x, y, cw, own) {
  const ln = wrap(s, cw - 6), o = { align: 'c', color: own ? PAL.ink : PAL.pap4 };
  if (ln.length < 2) { text(c, fit(s, cw - 4), x + cw / 2, y + 26, o); return; }   // fyra i bredd: ett långt namn kortas
  text(c, ln[0], x + cw / 2, y + 22, o);
  text(c, fit(ln.slice(1).join(' '), cw - 6), x + cw / 2, y + 33, o);
}
M.decor = (c) => {
  if (!S.seen.decor) { S.seen.decor = 1; persist(); }
  const K = BANNERS.length > 9 || PETS.length > 6 ? 4 : 3;   // fyra i bredd sedan festernas fanor och husdjur kom (rapporten s208)
  const bRows = Math.ceil(BANNERS.length / K);   // tre rader sedan fanan Rullmästaren kom (rullalbumet)
  const r = modal(c, 228, 230 + bRows * 50 - Math.max(0, bRows - 3) * 30 + Math.max(0, Math.ceil(PETS.length / K) - 2) * 50, L(['Guild looks', 'Gillets utseende']), close);
  text(c, L(['Banner over the fire', 'Fanan över brasan']), r.x, r.y + 2, { color: PAL.ink });
  const cw = Math.floor(r.w / K);
  BANNERS.forEach((b, i) => {
    const x = r.x + (i % K) * cw, y = r.y + 14 + Math.floor(i / K) * 50, own = bannerOwned(b.id), on = banner() === b.id;
    panel(c, x + 1, y, cw - 3, 46, on ? 'gold' : own ? 'pap' : 'note');
    if (own) blit(c, A.bannerIcon(b.id), x + cw / 2 - 8, y + 4); else { c.save(); c.globalAlpha = 0.35; blit(c, A.bannerIcon(b.id), x + cw / 2 - 8, y + 4); c.restore(); A.icon(c, 'lock', x + cw / 2 - 8, y + 6, { alpha: 0.8 }); }
    cellLabel(c, own ? L(b.n) : L(HOW[b.how]), x, y, cw, own);
    hit(x + 1, y, cw - 3, 46, () => { if (setBanner(b.id)) { play('equip', 0.6); G.st8('fana_' + b.id); } else say1(L(HOW[b.how]), 'bad'); });
  });
  const py = r.y + 20 + bRows * 50;
  text(c, L(['A pet by the fire', 'Ett husdjur vid brasan']), r.x, py, { color: PAL.ink });
  PETS.forEach((pp, i) => {
    const x = r.x + (i % K) * cw, y = py + 12 + Math.floor(i / K) * 50, own = petOwned(pp.id), on = pet() === pp.id;
    panel(c, x + 1, y, cw - 3, 46, on ? 'gold' : own ? 'pap' : 'note');
    if (own) blit(c, A.petSpr(pp.id, 0), x + cw / 2 - 8, y + 6); else { c.save(); c.globalAlpha = 0.3; blit(c, A.petSpr(pp.id, 0), x + cw / 2 - 8, y + 6); c.restore(); A.icon(c, 'lock', x + cw / 2 - 8, y + 4, { alpha: 0.8 }); }
    cellLabel(c, own ? L(pp.n) : L(HOW[pp.how]), x, y, cw, own);
    hit(x + 1, y, cw - 3, 46, () => { if (on) { setPet(''); return; } if (setPet(pp.id)) { play('equip', 0.6); G.st8('djur_' + pp.id); } else say1(L(HOW[pp.how]), 'bad'); });
  });
  if (!owns('lyktpaket') && hasProduct('lyktpaket')) button(c, r.x + 6, r.y + r.h - 24, r.w - 12, 22, `${productName('lyktpaket')}  ${priceText('lyktpaket')}`, async () => { G.st8('erbjudande_visat'); await doBuy('lyktpaket'); }, { kind: 'gold', icon: 'lantern' });
  else button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' });
};

// ---------- prestationer (+ Game Center) ----------
M.ach = (c) => {
  seeAch();
  const r = modal(c, 226, 340, L(['Achievements', 'Prestationer']), close);
  text(c, L(['{0} of {1}', '{0} av {1}'], achCount(), ACHS.length), r.x + r.w / 2, r.y + 1, { align: 'c', color: PAL.ink2 });
  const gc = gcAvailable(), listH = r.h - 14 - (gc ? 28 : 0);
  const off = scroll(c, 'ach', r.x - 2, r.y + 12, r.w + 4, listH, ACHS.length * 30);
  ACHS.forEach((a, i) => {
    const y = r.y + 12 + i * 30 - off, done = achDone(a.id);
    panel(c, r.x, y, r.w, 27, done ? 'gold' : 'note');
    A.icon(c, done ? 'medal' : 'lock', r.x + 3, y + 5, { alpha: done ? 1 : 0.5 });
    text(c, fit(L(a.n), r.w - 60), r.x + 22, y + 4, { color: done ? PAL.ink : PAL.ink2 });
    text(c, fit(L(a.d), r.w - 26), r.x + 22, y + 15, { color: PAL.tra3 });
    text(c, `+${a.p * 3}`, r.x + r.w - 4, y + 4, { align: 'r', color: done ? PAL.gras4 : PAL.pap4 });
  });
  endScroll(c);
  if (gc) button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, 'Game Center', async () => { const res = await gcShow(); if (res === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'bad'); }, { kind: 'teal', icon: 'medal' });
};

// ---------- Frostlyktefesten (händelsen som lanserar 1.1) ----------
M.fest = (c) => {
  const r = modal(c, 222, 262, L(FEST_NAME), close);
  if (!festActive()) { para(c, L(['The festival is over. Thank you for the lanterns!', 'Festen är slut. Tack för lyktorna!']), r.x, r.y + 20, r.w, { color: PAL.ink, align: 'c' }); button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' }); return; }
  A.icon(c, 'lantern', r.x + r.w / 2 - 8, r.y + 2);
  para(c, L(['Lanterns light up the guild for {0} more days! Every day there is a festival note with extra gold and a gift by the fire. Finish {1} festival notes for the Lantern banner.', 'Lyktor lyser upp gillet i {0} dagar till! Varje dag finns en festlapp med extra guld och en gåva vid brasan. Klara {1} festlappar så får du Lyktfanan.'], festDaysLeft(), FEST.notes), r.x, r.y + 22, r.w, { color: PAL.ink, align: 'c' });
  const y = r.y + 104;
  text(c, L(['Festival notes {0}/{1}', 'Festlappar {0}/{1}'], Math.min(S.fest.n, FEST.notes), FEST.notes), r.x, y, { color: PAL.ink });
  for (let i = 0; i < FEST.notes; i++) { const on = i < S.fest.n; well(c, r.x + i * 18 - 1, y + 11, 18, 18, on ? { gold: true } : { dim: true }); A.icon(c, 'lantern', r.x + i * 18, y + 12, { alpha: on ? 1 : 0.3 }); }
  const fn = festNote();
  if (fn) button(c, r.x, y + 34, r.w, 22, L(['Today’s festival note', 'Dagens festlapp']), () => { G.close(); openQuest(fn); }, { kind: 'gold', icon: 'note' });
  else text(c, S.parties.some((p) => p.q.fest) ? L(['Today’s festival note is out on the road.', 'Dagens festlapp är ute på vägen.']) : L(['Today’s festival note is done. New one tomorrow!', 'Dagens festlapp är klar. En ny i morgon!']), r.x + r.w / 2, y + 40, { align: 'c', color: PAL.gras4 });
  button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, festGiftReady() ? L(['Open the festival gift', 'Öppna festgåvan']) : L(['Gift opened today', 'Gåvan öppnad i dag']), () => { const g = takeFestGift(); if (g) { play('gift'); say1(L(['+{0} gold and a potion!', '+{0} guld och en dryck!'], g.gold)); G.st8('festgava'); } }, { kind: 'go', icon: 'gift', disabled: !festGiftReady(), onDisabled: () => say1(L(['Come back tomorrow.', 'Kom tillbaka i morgon.'])) });
};


// ---------- guiden första gången (grundregel 1c: spelaren gör för att komma vidare) ----------
// Varje steg pekar på en riktig knapp. Resten av skärmen tonas ner och tar inte emot tryck; guiden går vidare först när
// spelaren trycker på just den knappen. Steget där gruppen reser är bara en förklaring (ingen spärr) tills kistan står
// vid dörren. «Hoppa över» finns alltid, och Mer → Så spelar du visar allt igen.
//   0 lappen → 1 Till strid → 2 Anfall (och välj fiende) → 3 Färdigheter (och välj) → 4 Fortsätt efter segern → 5 berättelsen
//   → 6 Värva en hjälte (när alla är ute, annars hoppas 6–7 över) → 7 välj hjälten → 8 HJÄLTAR → 9 KARTA
//   → 10 GILLE → 11 valvet där hjälten som är hemma tränar → 12 Välj färdighet → 13 Bygg och träna → klar (trainTip)
const TIPS = [
  { step: 0, where: 'note0', screen: 'guild', text: ['Tap a quest on the board to see the monsters.', 'Tryck på ett uppdrag på tavlan för att se monstren.'] },
  { step: 1, where: 'send', modal: 'quest', text: ['The best party is picked for you. Tap Fight!', 'Bästa gruppen är vald åt dig. Tryck på Till strid!'] },
  { step: 2, where: 'cmd0', alt: 'tgt0', screen: 'battle', text: ['It is your hero’s turn. Tap Attack!', 'Det är din hjältes tur. Tryck på Anfall!'], altText: ['Now tap the monster to hit.', 'Tryck nu på monstret som ska träffas.'] },
  { step: 3, where: 'cmd1', alt: 'skill0', alt2: 'tgt0', screen: 'battle', text: ['Skills use magic points. Tap Skills!', 'Färdigheter kostar magipoäng. Tryck på Färdigheter!'], altText: ['Pick a skill.', 'Välj en färdighet.'], alt2Text: ['Tap who it is for.', 'Tryck på vem den är till.'] },
  { step: 4, where: 'cont', screen: 'battle', text: ['You won! Tap Continue.', 'Ni vann! Tryck på Fortsätt.'], hint: ['Keep fighting until the monsters are gone. Tip: Auto lets the party fight on its own.', 'Slåss tills monstren är borta. Tips: Auto låter gruppen slåss själv.'] },
  { step: 5, where: 'result_ok', modal: 'result', text: ['The reward is yours. Now the party walks home for a while.', 'Belöningen är din. Nu går gruppen hem en stund.'] },
  { step: 6, where: 'recruit', screen: 'guild', skip: 2, text: ['All your heroes are out. Tap Recruit a hero, and you can take the next quest right away.', 'Alla hjältar är ute. Tryck på Värva en hjälte, så kan du ta nästa uppdrag direkt.'] },
  { step: 7, where: 'hire0', modal: 'recruit', text: ['Pick a hero. They join the guild at once.', 'Välj en hjälte. Den går med i gillet direkt.'] },
  { step: 8, where: 'tab_heroes', screen: 'guild', text: ['Tap HEROES to give them new gear and see their skills.', 'Tryck på HJÄLTAR för att ge dem ny utrustning och se deras färdigheter.'] },
  { step: 9, where: 'tab_map', screen: 'heroes', text: ['Tap MAP: reputation opens new regions.', 'Tryck på KARTA: rykte öppnar nya områden.'] },
];
export const GUIDE_DONE = 14;
export function drawTips(c) {
  const g = S.seen.guide | 0;
  // mätningen (rapporten p203): guide_steg_1 … guide_steg_14 första gången steget nås (överhoppade steg räknas med)
  if (g < GUIDE_DONE) for (let n = (S.seen.gst | 0) + 1; n <= g + 1; n++) { S.seen.gst = n; persist(); G.st8('guide_steg_' + n); }
  if (g >= 99) { buildTip(c); G.modeTip?.(c); return; }   // pilen mot tornet eller veckans boss en gång (js/gillenytt.js)
  // steg 7: rutan stängdes utan att någon värvades → tillbaka till steg 6 (som hoppar vidare om Värva inte syns)
  if (g === 7 && !G.modal && G.screen === 'guild') { S.seen.guide = 6; persist(); return; }
  if (g === 9 && gearTip(c)) return;
  if (g >= 10) { trainTip(c, g); return; }
  const tip = TIPS.find((t) => t.step === g);
  if (!tip) return;
  // steg 6: ingen Värva-knapp (någon är hemma, eller guldet räcker inte) → hoppa till HJÄLTAR
  if (tip.skip && !G.modal && G.screen === tip.screen && !G.rects[tip.where]) { tipStep(g + tip.skip); return; }
  if (tip.modal ? G.modal !== tip.modal : (G.modal || G.screen !== tip.screen)) return;
  // steg 1: guiden bjuder på gruppen så att Skicka ut alltid går
  if (tip.step === 1 && G.mdata && !G.mdata.ids.length && !G.mdata.autoT) { G.mdata.autoT = 1; autoParty(G.mdata); }
  let R2 = G.rects[tip.where], msg = tip.text;
  if (!R2 && tip.alt && G.rects[tip.alt]) { R2 = G.rects[tip.alt]; msg = tip.altText || msg; }
  if (!R2 && tip.alt2 && G.rects[tip.alt2]) { R2 = G.rects[tip.alt2]; msg = tip.alt2Text || msg; }
  if (!R2 && tip.hint) {                              // under striden: en förklaring utan spärr
    const lines = wrap(L(tip.hint), Math.min(190, V.cw - 30)), w = Math.max(...lines.map((l) => textW(l))) + 14, h = lines.length * LINE + 8;
    const x = Math.round(V.cx + V.cw / 2 - w / 2), y = V.top + 56;
    panel(c, x, y, w, h, 'gold'); lines.forEach((l, i) => text(c, l, x + 7, y + 4 + i * LINE, { color: PAL.ink }));
    return;
  }
  if (!R2 && tip.wait) {                              // gruppen är på väg: en förklaring utan spärr
    const p = partiesOut().sort((a, b) => a.t1 - b.t1)[0];
    if (!p) return;
    msg = [L(tip.wait, fmtTime(p.t1 - now())), L(tip.wait, fmtTime(p.t1 - now()))];
    const lines = wrap(L(msg), Math.min(190, V.cw - 30)), w = Math.max(...lines.map((l) => textW(l))) + 14, h = lines.length * LINE + 8;
    const x = Math.round(V.cx + V.cw / 2 - w / 2), y = V.top + 30;
    panel(c, x, y, w, h, 'gold'); lines.forEach((l, i) => text(c, l, x + 7, y + 4 + i * LINE, { color: PAL.ink }));
    return;
  }
  if (!R2) return;
  pointAt(c, R2, msg);
}
// första vinstens vapen (rapporten 17 dec, m8): HJÄLTAR → hjälten → Byt vid vapnet → Ta på, innan guiden går vidare till KARTA
function gearTip(c) {
  const id = S.seen.gearItem, h = id && heroById(S.seen.gearHero);
  if (!h || h.gear.w || !S.inv.includes(id)) return false;
  const it = L(ITEM[id].n), m = G.mdata && G.mdata.id === h.id;
  if (!G.modal && G.screen === 'heroes' && G.rects['hero_' + h.id]) pointAt(c, G.rects['hero_' + h.id], L(['You found a {0}! Tap {1} to give it to them.', 'Ni hittade {0}! Tryck på {1} för att ge vapnet till hjälten.'], it, h.name));
  else if (G.modal === 'hero' && m && G.rects.gear_w) pointAt(c, G.rects.gear_w, L(['Tap Change next to the weapon.', 'Tryck på Byt vid vapnet.']));
  else if (G.modal === 'items' && m && G.rects.equip_sel) pointAt(c, G.rects.equip_sel, L(['Tap Equip on the {0}.', 'Tryck på Ta på vid {0}.'], it));
  else return G.modal === 'hero' || G.modal === 'items';   // en annan hjältes ruta: ingen pil, men inte heller KARTA-steget
  return true;
}
// bygget och träningen (rapporten 18 dec, m104): tillbaka till gillet, valvet där hjälten som är hemma tränar (hammaren
// står på det så länge det inte är byggt), Välj färdighet i platsens kort och Bygg och träna i valet. Guldet som saknas
// till den första platsen lägger gillet till, så att steget alltid går. Guiden är klar när hjälten tränar.
function trainTip(c, g) {
  const set = (n) => { S.seen.guide = n; persist(); }, P = (s) => [s, s];
  if (G.modal === 'trainscene' || S.heroes.some((h) => heroState(h) === 'train')) { tipStep(GUIDE_DONE); return; }
  if (g === 10) {
    if (G.screen === 'guild') { set(11); return; }
    if (!G.modal && G.screen !== 'battle' && G.rects.tab_guild) pointAt(c, G.rects.tab_guild, P(L(['Tap GUILD: a hero at home can train while the others rest.', 'Tryck på GILLE: en hjälte som är hemma kan träna medan de andra vilar.'])));
    return;
  }
  let h = heroById(S.seen.trainHero);
  if (!h || heroState(h) !== 'home') { h = homeHeroes()[0]; if (!h) return; S.seen.trainHero = h.id; }
  const pl = placeOf(h), built = placeLevel(pl) > 0;
  if (G.modal === 'train' && G.mdata.id === h.id) {
    if (g !== 13) set(13);
    const cost = G.mdata.sel ? buildCost(h, G.mdata.sel) : null;
    // först raden med rullarna (rapporten m202): färdigheterna finns på rullar, och var man hittar dem
    const SR = G.rects.trainscrolls;
    if (!S.seen.rullGuide && SR && SR.h > 20) { pointAt(c, SR, P(L(['Skills come on scrolls. Boss chests give scrolls, and the market sells two a day. Tap to see them.', 'Färdigheterna finns på rullar. Bossarnas kistor ger rullar, och marknaden säljer två om dagen. Tryck för att se dem.']))); return; }
    if (cost != null && S.gold < cost) { S.gold = cost; persist(); say1(L(['The guild chips in for your first training ground.', 'Gillet lägger till det som saknas för första träningsplatsen.'])); }
    if (G.rects.trainstart) pointAt(c, G.rects.trainstart, P(cost != null ? L(['Tap Build and train: the place is built and {0} starts training.', 'Tryck på Bygg och träna: platsen byggs och {0} börjar träna.'], h.name) : L(['Tap Train: {0} starts training.', 'Tryck på Träna: {0} börjar träna.'], h.name)));
  } else if (G.modal === 'place' && G.mdata.pl === pl) {
    if (g !== 12) set(12);
    if (G.rects['place_' + h.id]) pointAt(c, G.rects['place_' + h.id], P(L(['Tap Pick a skill.', 'Tryck på Välj färdighet.'])));
  } else if (!G.modal) {
    if (g !== 11) set(11);
    if (G.screen !== 'guild') { if (G.screen !== 'battle' && G.rects.tab_guild) pointAt(c, G.rects.tab_guild, P(L(['Tap GUILD: a hero at home can train while the others rest.', 'Tryck på GILLE: en hjälte som är hemma kan träna medan de andra vilar.']))); return; }
    const R2 = G.rects['vault_' + pl];
    if (!R2) { G.hallTo?.('place', pl); return; }
    pointAt(c, R2, P(built ? L(['{0} trains here. Tap the archway.', '{0} tränar här. Tryck på valvet.'], h.name) : L(['{0} trains here, but it is not built yet. Tap the hammer.', '{0} tränar här, men platsen är inte byggd än. Tryck på hammaren.'], h.name)));
  }
}
// första gången guldet räcker till en uppgradering (rapporten 17 dec, m12): hammaren, sedan den billigaste uppgraderingen.
// Visas en gång; köp, stäng eller Hoppa över gör det klart.
function buildTip(c) {
  const b = S.seen.buildTip | 0, done = () => { S.seen.buildTip = 3; persist(); };
  if (b !== 1 && b !== 2) return;
  const k = upList().filter((x) => upCost(x) != null && S.gold >= upCost(x)).sort((x, y) => upCost(x) - upCost(y))[0];
  if (b === 1 && k && !G.modal && G.screen === 'guild' && G.rects.hammer) pointAt(c, G.rects.hammer, L(['You can afford to build! Tap the hammer to upgrade the guild.', 'Nu har ni råd att bygga! Tryck på hammaren för att bygga ut gillet.']), done);
  if (b === 2) {
    if (G.modal !== 'upgrades') { done(); return; }
    if (k && G.rects['up_' + k]) pointAt(c, G.rects['up_' + k], L(['Tap the price to build: {0}.', 'Tryck på priset för att bygga: {0}.'], L(UPGRADES[k].name)), done);
  }
}
// pilen och nertoningen runt det spelaren ska trycka på (msg är text eller ett par [engelska, svenska]); onSkip = Hoppa över
export function pointAt(c, R2, msg, onSkip) {
  G.rects.guide_at = { x: R2.x, y: R2.y, w: R2.w, h: R2.h };   // provet trycker där guiden pekar
  // allt utom målet tonas ner och tar inte emot tryck
  const tx = Math.round(R2.x) - 2, ty = Math.round(R2.y) - 2, tw = Math.round(R2.w) + 4, th = Math.round(R2.h) + 4;
  c.save(); c.fillStyle = 'rgba(30,20,24,0.62)';
  c.fillRect(0, 0, V.W, ty); c.fillRect(0, ty + th, V.W, V.H - ty - th); c.fillRect(0, ty, tx, th); c.fillRect(tx + tw, ty, V.W - tx - tw, th);
  c.restore();
  const lines = wrap(L(msg), Math.min(190, V.cw - 30)), sk = L(['Skip guide', 'Hoppa över']), sw = textW(sk) + 16, w = Math.max(sw + 10, ...lines.map((l) => textW(l) + 14)), h = lines.length * LINE + 37;
  // ligger målet i en ruta står bubblan ovanför rutan när den får plats där, så att den inte täcker rutans innehåll (u205)
  const overBox = !!G.modal && MBOX.w > 0 && MBOX.y - 14 - h >= V.top + 4 && R2.y >= MBOX.y;
  const above = overBox || R2.y > V.H / 2;
  const x = Math.round(Math.max(V.cx + 4, Math.min(V.cx + V.cw - w - 4, R2.x + R2.w / 2 - w / 2))), y = Math.round(overBox ? MBOX.y - 14 - h : above ? R2.y - h - 14 : R2.y + R2.h + 14);
  // målet lyser och pulserar, med en hand som pekar
  const p = Math.floor(G.t * 4) % 2;
  c.save(); c.strokeStyle = p ? PAL.gul0 : PAL.glod1; c.lineWidth = 2; c.strokeRect(tx - 0.5, ty - 0.5, tw + 1, th + 1); c.restore();
  const bob = Math.round(Math.sin(G.t * 6) * 2), hx = Math.round(R2.x + R2.w / 2), hy = above ? ty - 6 + bob : ty + th + 6 - bob;
  for (let k = 0; k < 5; k++) rect(c, hx - 4 + k, above ? hy - 5 + k : hy + 5 - k, 9 - k * 2, 1, PAL.gul1);
  rect(c, hx - 1, above ? hy - 9 : hy + 6, 3, 4, PAL.gul1);
  panel(c, x, y, w, h, 'gold');
  lines.forEach((l, i) => text(c, l, x + 7, y + 5 + i * LINE, { color: PAL.ink }));
  // «Hoppa över» är en egen knapp på en egen rad, 44 pt hög med sin tryckyta (u108)
  const sx = x + w - sw - 5, sy = y + h - 31, skip = onSkip || (() => { S.seen.guide = 99; persist(); G.st8('guide_hoppad'); });
  hit(sx - 3, sy, sw + 6, 30, skip);
  button(c, sx, sy + 4, sw, 23, sk, skip, { kind: 'wood' });
  G.rects.guide_skip = { x: sx - 3, y: sy, w: sw + 6, h: 30 };
  focusOnly([{ x: tx, y: ty, w: tw, h: th }, { x: sx - 3, y: sy, w: sw + 6, h: 30 }]);
}
export function tipStep(to) { if ((S.seen.guide | 0) < to && (S.seen.guide | 0) < 99) { S.seen.guide = to; persist(); if (to >= GUIDE_DONE) { S.seen.guide = 99; persist(); G.st8('guide_klar'); } } }

export function drawModal(c) { (M[G.modal] || (() => { G.close(); }))(c); }
void [partiesOut, CLASSES, BARKS, nextUnlock, tables];
