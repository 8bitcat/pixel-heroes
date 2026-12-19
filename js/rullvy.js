// Rullarna som man ser dem utanför träningen: rullen i kistan och i resultatet, rullhandlaren på marknaden,
// hjältens fyra färdigheter i striden och rullalbumet. Reglerna ligger i rullar.js, rullens bild i traningsvy.js.
// De andra filerna ritar genom G (G.lootScroll, G.resultScroll …), så att ingen av dem behöver importera den här.
import { V, PAL, panel, rect, text, textW, well, frame } from './gfx.js';
import { wrap, para, LINE } from './font.js';
import { hit, button, modal, scroll, endScroll, resetScroll } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { S, today, heroById, owns, goldKey } from './state.js';
import { hasProduct, priceText } from './shop.js';
import { M } from './modals.js';
import { L } from './i18n.js';
import { SKILLS, REGIONS, CLS_ORDER } from './data.js';
import { fit, fmtN, clsName, doBuy, productName } from './screens.js';
import { drawFx, star5 } from './stridfx.js';
import { play, rarLjud } from './sound.js';
import { RARITY, skillRank, roman } from './traning.js';
import { scrollSpr, drawScroll, rarTag, skillIcon } from './traningsvy.js';
import { bigScroll, rays, goldRain, shine } from './rullfynd.js';
import { RARS, classOf, scrollMarket, buyScroll, slot2Open, lanternIn, SLOT2_REGION, allScrolls, rarIx, LOAD_MAX, knownSkills, classSkills, loadout, autoLoad, setLoad, setAutoLoad, skillRar, ALBUM_GOLD, RAR_FROM, newScrolls, seenScrolls, classScrolls, classFound, classDone, pennant, albumCount, albumTotal, spare, sellSpare, scrollSell, scrollPrice, topStars } from './rullar.js';

const cl01 = (v) => Math.max(0, Math.min(1, v));
const Q = (rar) => RARITY[rar] || RARITY.common;
export const scrollLine = (sc) => (sc.dup ? L(['Spare scroll: {0}', 'Extra rulle: {0}'], L(SKILLS[sc.id].n)) : L(['Scroll: {0}', 'Rulle: {0}'], L(SKILLS[sc.id].n)));

// ---------- kistan i striden (s105, rapporten 19 dec u202, m201, m203, a201) ----------
// kistan öppnas: glöden får rullens färg och styrka (stridfx lootglow läser ch.ton och ch.lvl). Den allra första
// rullen får en egen stor skylt (m203).
G.chestScroll = (ch, e) => {
  const sc = e && e.scroll; if (!sc) return;
  ch.ton = Q(sc.rar).ton; ch.lvl = RARS.indexOf(sc.rar) + 1;
  ch.first = !sc.dup && Object.values(S.scrolls || {}).reduce((a, b) => a + (b | 0), 0) === 1;
};
// Bytet står i en kolumn ovanför kistan, under «Seger!» (som går upp när kistan öppnas): rullen överst med namnet och
// brickan bredvid, föremålet under. Allt ligger inne i scenen. Ger raderna en gång per kista.
const ROW_IT = 18, FIRST = ['Your first scroll!', 'Din första rulle!'];
G.lootLayout = (ch, e, sx, sy, x, w, name) => {
  if (ch.lay) return ch.lay;
  const sc = e && e.scroll && SKILLS[e.scroll.id] ? e.scroll : null, scn = G.stridScen || { top: sy - 140 };
  const tagW = sc ? textW(L(Q(sc.rar).n)) + 6 : 0, big = sc && ch.first && 28 + textW(L(FIRST), 2) <= w - 16;
  const scW = !sc ? 0 : ch.first ? 28 + Math.max(textW(L(FIRST), big ? 2 : 1), tagW + 4 + textW(firstTo(sc))) : 28 + Math.max(textW(scrollLine(sc)), tagW);
  const rs = !sc ? 0 : ch.first ? (big ? 34 : 30) : 28, itW = name ? 20 + textW(name) : 0, bw = Math.min(w - 16, Math.max(scW, itW));
  const hh = rs + (name ? ROW_IT : 0) + (ch.first ? 4 : 0);
  const top = Math.max(scn.top + 38, Math.round(sy - 32 - hh));
  const bx = Math.round(Math.max(x + 8, Math.min(x + w - 8 - bw, sx - bw / 2)));
  return (ch.lay = { bx, bw, top, rs, big, sc: sc ? { x: bx + 12, y: top + Math.round(rs / 2) - 1 } : null, ix: bx + 8, iy: top + rs + (ch.first ? 4 : 0) + 8, nx: bx + 20, ny: top + rs + (ch.first ? 4 : 0) + 4 });
};
const firstTo = (sc) => { const h = S.heroes.find((x) => x.cls === classOf(sc.id)); return h ? L(['{0} for {1}', '{0} till {1}'], L(SKILLS[sc.id].n), h.name) : L(SKILLS[sc.id].n); };
// en sällsynt rulle får en egen stund innan den går till sin rad (a201): Legendary i guld, Very rare kortare i lila
const MOM = { legendary: { d: 2.6, dark: 0.55, c0: '#fff0a0', c1: '#f6d050' }, vrare: { d: 1.4, dark: 0.3, c0: '#e0b8f0', c1: '#a874d0' } };
const T0 = 0.95, RISE = 0.5, BACK = 0.65;
G.lootWait = (ch) => { const sc = ch.e && ch.e.scroll, m = sc && MOM[sc.rar]; return m ? T0 + RISE + m.d + BACK + 0.3 : 1.9; };
// en liten rulle som snurrar ett varv kring sin lodräta axel (kolumner faller bort, ingen omskalning)
function spinScroll(c, rar, ix, iy, q) {
  const im = scrollSpr(rar), cs = Math.cos(Math.min(1, q) * Math.PI * 2), wd = Math.max(1, Math.round(Math.abs(cs) * 24));
  if (q >= 1) { drawScroll(c, ix - 12, iy - 12, rar); return; }
  for (let i = 0; i < wd; i++) { const s0 = Math.min(23, Math.floor((i + 0.5) * 24 / wd)); c.drawImage(im, cs < 0 ? 23 - s0 : s0, 0, 1, 24, Math.round(ix - wd / 2) + i, iy - 12, 1, 24); }
}
const ease = (q) => 1 - (1 - q) * (1 - q);
G.lootScroll = (c, ch, sc, sx, sy, k, x, w) => {
  if (!sc || !SKILLS[sc.id] || k < T0) return;
  // ljudet: rullen rullas upp när den stiger (reserv: det som spelades här förut), sedan fyndets sällsynthet
  if (!ch.rullLjud) { ch.rullLjud = 1; play('scroll_open', 0.6, 1, sc.rar === 'legendary' ? 0.8 : 1.1, sc.rar === 'common' ? 'blip' : 'levelup'); }
  if (ch.rullLjud === 1 && k - T0 >= 0.6) { ch.rullLjud = 2; play(rarLjud(sc.rar), 0.7, 1, 1, null); }
  const lay = G.lootLayout(ch, ch.e, sx, sy, x, w, ''), m = MOM[sc.rar], scn = G.stridScen || { x, w, top: sy - 140, bot: sy + 60 };
  const tx = lay.sc.x, ty = lay.sc.y, ton = Q(sc.rar).ton, lvl = RARS.indexOf(sc.rar) + 1;
  let ix, iy, q;
  if (m) {
    // stunden: rullen stiger till scenens mitt, allt mörknar, strålar slår ut och den rullar upp sig med namnet under
    const mx = Math.round(x + w / 2), my = Math.round(scn.top + (scn.bot - scn.top) * 0.36), t = k - T0;
    const tm = t - RISE, tb = tm - m.d;
    if (tm < 0 || tb >= 0) {
      if (tm < 0) { q = cl01(t / RISE); ix = Math.round(sx + (mx - sx) * ease(q)); iy = Math.round(sy - 30 + (my - sy + 30) * ease(q)); }
      else { q = cl01(tb / BACK); ix = Math.round(mx + (tx - mx) * ease(q)); iy = Math.round(my + (ty - my) * ease(q)); }
      if (tb >= 0 && q >= 1) { landed(c, ch, sc, lay, k); return; }
      drawFx(c, { k: 'lootglow', x: ix, y: iy, t, d: 99, ton, lvl }, 0, 0, null);
      spinScroll(c, sc.rar, ix, iy, tm < 0 ? q : 1);
      return;
    }
    if (!ch.momLjud) { ch.momLjud = 1; play('levelup', 0.8, sc.rar === 'legendary' ? 0.7 : 0.95); if (sc.rar === 'legendary') play('chest', 0.6, 0.8); }
    const fin = m.d - tm, a = Math.min(tm, fin) < 0.08 ? m.dark * 0.33 : Math.min(tm, fin) < 0.16 ? m.dark * 0.66 : m.dark;   // mörkret kommer och går i tre steg
    c.save(); c.beginPath(); c.rect(scn.x ?? x, scn.top, scn.w ?? w, scn.bot - scn.top); c.clip();
    rect(c, x, scn.top, w, scn.bot - scn.top, `rgba(16,10,28,${a.toFixed(2)})`);
    const op = cl01((tm - 0.25) / 0.5) * cl01(fin / 0.25);
    rays(c, mx, my, G.t, m.c0, m.c1, sc.rar === 'legendary' ? 16 : 10, 14, Math.round(26 + (sc.rar === 'legendary' ? 46 : 28) * cl01(tm / 0.4)));
    if (sc.rar === 'legendary' && tm > 0.3 && tm < 1.6) goldRain(c, x, scn.top, w, scn.bot - scn.top, tm, 24);
    if (op <= 0) spinScroll(c, sc.rar, mx, my, 1); else bigScroll(c, mx, my, sc.rar, op);
    if (op >= 1) {   // namnet och brickan inne i scenen, under rullen
      const nm = L(SKILLS[sc.id].n), big = textW(nm, 2) <= w - 12, ns = big ? nm : fit(nm, w - 12), s2 = big ? 2 : 1, ny = my + 25;
      text(c, ns, mx, ny, { align: 'c', scale: s2, color: Q(sc.rar).lite, shadow: PAL.kontur, outline: PAL.kontur });
      shine(c, ns, mx, ny, s2, (tm - 0.8) / 0.6);
      const rw = textW(L(Q(sc.rar).n)) + 6; rarTag(c, Math.round(mx - rw / 2), ny + (big ? 20 : 13), sc.rar);
    }
    c.restore();
    return;
  }
  q = cl01((k - T0) / 0.6);
  if (q >= 1) { landed(c, ch, sc, lay, k); return; }
  ix = Math.round(sx + (tx - sx) * ease(q)); iy = Math.round(sy - 30 + (ty - sy + 30) * ease(q));
  drawFx(c, { k: 'lootglow', x: ix, y: iy, t: k - T0, d: 99, ton, lvl }, 0, 0, null);
  spinScroll(c, sc.rar, ix, iy, q);
};
// rullen har landat på sin rad: rullen, namnet och brickan bredvid. Den första rullen får skylten «Din första rulle!».
function landed(c, ch, sc, lay, k) {
  const { x: ix, y: iy } = lay.sc, bob = Math.round(Math.sin(G.t * 3 + 1) * 1.5);
  if (ch.first) frame(c, lay.bx - 5, lay.top - 4, lay.bw + 10, lay.rs + 6);
  drawFx(c, { k: 'lootglow', x: ix, y: iy + bob, t: k - T0, d: 99, ton: Q(sc.rar).ton, lvl: RARS.indexOf(sc.rar) + 1 }, 0, 0, null);
  drawScroll(c, ix - 12, iy - 12 + bob, sc.rar);
  const nx = lay.bx + 28, top = lay.top;
  if (ch.first) {   // skylten: en ram runt raden, rubriken stor i guld
    const ty = top + (lay.big ? 18 : 14);
    if (lay.big) text(c, L(FIRST), nx, top + 1, { color: PAL.gul0, scale: 2, shadow: PAL.kontur }); else text(c, fit(L(FIRST), lay.bw - 28), nx, top + 1, { color: PAL.gul0, outline: PAL.kontur });
    const tw = rarTag(c, nx, ty, sc.rar);
    text(c, fit(firstTo(sc), lay.bw - 32 - tw), nx + tw + 4, ty + 1, { color: '#fff8ec', outline: PAL.kontur });
  } else {
    text(c, fit(scrollLine(sc), lay.bw - 28), nx, top + 1, { color: Q(sc.rar).lite, outline: PAL.kontur });
    rarTag(c, nx, top + 14, sc.rar);
  }
}

// ---------- resultatet (s105) ----------
const rows = (e) => [e.scroll, e.swarm && e.swarm.scroll].filter((sc) => sc && SKILLS[sc.id]);
G.resultScrollH = (e) => rows(e).length * 30 + (e.swarm && !e.swarm.scroll ? 13 : 0);
G.resultScroll = (c, r, y, e) => {
  let h = 0;
  for (const sc of rows(e)) {
    panel(c, r.x, y + h - 4, r.w, 28, 'dark');
    rect(c, r.x + 2, y + h - 2, 2, 24, Q(sc.rar).col);
    drawScroll(c, r.x + 5, y + h - 2, sc.rar);
    const tw = textW(L(Q(sc.rar).n)) + 6;
    text(c, fit((sc.src === 'swarm' ? L(['Swarm chest', 'Svärmkistan']) + ' · ' : '') + scrollLine(sc), r.w - 36), r.x + 32, y + h, { color: Q(sc.rar).lite, raw: true });
    rarTag(c, r.x + 32, y + h + 11, sc.rar);
    text(c, fit(sc.dup ? L(['Gives a rank at once', 'Ger en rang direkt']) : L(['Now trainable', 'Kan nu tränas']), r.w - 42 - tw), r.x + 36 + tw, y + h + 12, { color: PAL.pap1, raw: true });
    h += 30;
  }
  if (e.swarm && !e.swarm.scroll) { text(c, fit(e.swarm.gold ? L(['Swarm chest: +{0} gold', 'Svärmkistan: +{0} guld'], e.swarm.gold) : L(['Swarm chest: a potion', 'Svärmkistan: en dryck']), r.w), r.x, y + h, { color: PAL.tra3 }); h += 13; }
  return h;
};

// ---------- rullhandlaren på marknaden (s106) ----------
const TR = 53;   // fyra rader: namnet, sällsyntheten, vad den gör och vem i gillet som kan lära sig den (m211)
const traderNote = () => { const d = lanternIn(today()); return !slot2Open() || !allScrolls().some((id) => rarIx(id) === 3) ? '' : d === 0 ? L(['Lantern night: a Legendary scroll today.', 'Lyktnatten: en legendarisk rulle i dag.']) : d === 1 ? L(['Lantern night tomorrow: a Legendary scroll. Save your gold!', 'Lyktnatten i morgon: en legendarisk rulle. Spara guldet!']) : L(['Lantern night in {0} days: a Legendary scroll.', 'Lyktnatten om {0} dagar: en legendarisk rulle.'], d); };
// Hjältekronan vid den legendariska rullen (rapporten p103), och Lärlingens rullpaket (p107)
const CROWN_TXT = ['With the Hero’s Crown you save up for it in half the time.', 'Med Hjältekronan sparar du ihop den på halva tiden.'];
const crownHint = (list) => !goldKey() && hasProduct('guldnyckel') && list.some((it) => it.rar === 'legendary' && !it.sold && !it.locked);
const packOn = () => hasProduct('larlingspaket') && !owns('larlingspaket');
const PACK_TXT = ['Three Rare scrolls for your classes and 1,000 gold.', 'Tre sällsynta rullar för dina klasser och 1 000 guld.'];
const packH = (w) => Math.max(34, 16 + wrap(L(PACK_TXT), w - 104).length * LINE + 5) + 4;
G.scrollTraderH = () => { const list = scrollMarket(), w = V.cw - 8; return 20 + list.length * TR + (traderNote() ? wrap(traderNote(), V.cw - 20).length * LINE + 6 : 0) + (crownHint(list) ? Math.max(24, wrap(L(CROWN_TXT), w - 28).length * LINE + 8) + 4 : 0) + (packOn() ? packH(w) : 0) + 6; };
G.scrollTrader = (c, x, y, w) => {
  const y0 = y, list = scrollMarket();
  y += 6; text(c, L(['Scroll trader (two scrolls a day)', 'Rullhandlaren (två rullar om dagen)']), x + 2, y, { color: PAL.pap0 }); y += 14;
  for (const k of Object.keys(G.rects)) if (k.startsWith('rullkop')) delete G.rects[k];
  for (const it of list) {
    const sk = SKILLS[it.id], q = Q(it.rar), have = S.scrolls[it.id] | 0, cls = classOf(it.id);
    panel(c, x, y, w, TR - 4, it.locked || it.sold ? 'dark' : 'note');
    rect(c, x + 2, y + 2, 2, TR - 8, q.col);
    drawScroll(c, x + 6, y + 7, it.rar, it.locked);
    if (it.locked) {
      text(c, fit(L(['A rarer scroll', 'En sällsyntare rulle']), w - 40), x + 34, y + 3, { color: PAL.sten1 });
      para(c, L(['The trader brings a second scroll when {0} opens.', 'Handlaren tar med en andra rulle när {0} öppnas.'], L(REGIONS[SLOT2_REGION].name)), x + 34, y + 13, w - 40, { color: PAL.sten2 });
    } else {
      const ink = it.sold ? PAL.sten1 : PAL.ink;
      text(c, fit(L(sk.n), w - 112), x + 34, y + 4, { color: ink });
      const tw = rarTag(c, x + 34, y + 15, it.rar);
      text(c, fit(clsName(cls), w - 116 - tw), x + 38 + tw, y + 16, { color: it.sold ? PAL.sten2 : PAL.pap1, raw: true });
      text(c, fit(have ? L(['You have it: a spare gives a rank at once', 'Du har den: en extra ger en rang direkt']) : L(sk.d), w - 42), x + 34, y + 27, { color: it.sold ? PAL.sten2 : PAL.ink2, raw: !!have });
      // vem i gillet som kan använda rullen (rapporten m211): grönt med namnen, grått om ingen har klassen
      const who = S.heroes.filter((h) => h.cls === cls).map((h) => h.name), wl = who.length > 2 ? who.slice(0, 2).join(', ') + ' +' + (who.length - 2) : who.join(', ');
      text(c, fit(who.length ? L(['{0} can learn it', '{0} kan lära sig den'], wl) : L(['{0}: nobody in the guild', '{0}: ingen i gillet'], clsName(cls)), w - 42), x + 34, y + 38, { color: it.sold ? PAL.sten2 : who.length ? PAL.gras4 : PAL.sten1, raw: true });
      if (it.sold) text(c, L(['Sold', 'Såld']), x + w - 8, y + 9, { align: 'r', color: PAL.gras4 });
      else {
        button(c, x + w - 72, y + 2, 68, 25, fmtN(it.price), () => { const g = buyScroll(it.slot); if (g) { G.scrollFound?.({ ...g, src: 'shop' }); play('coins'); setTimeout(() => play(rarLjud(g.rar || it.rar), 0.6, 1, 1, null), 300); say1(g.dup ? L(['A spare scroll: {0}. Use it at the training ground.', 'En extra rulle: {0}. Använd den på träningsplatsen.'], L(sk.n)) : L(['New scroll: {0}. Train it in the guild!', 'Ny rulle: {0}. Träna den i gillet!'], L(sk.n))); G.st8('rulle_kopt'); G.st8('rulle_kopt_' + it.rar); } }, { kind: it.rar === 'legendary' ? 'gold' : 'wood', icon: 'coin', disabled: S.gold < it.price, onDisabled: () => { play('fel'); say1(L(['Not enough gold: {0} to go.', 'Guldet räcker inte: {0} kvar.'], fmtN(it.price - S.gold)), 'bad'); } });
        G.rects['rullkop' + it.slot] = { x: x + w - 72, y: y + 2, w: 68, h: 25 };
      }
    }
    y += TR;
  }
  const note = traderNote();
  if (note) { A.icon(c, 'lantern', x + 1, y - 2); y += para(c, note, x + 19, y + 1, w - 20, { color: PAL.gul1 }) * LINE + 6; }
  delete G.rects.rullkrona; delete G.rects.rullpaket;
  if (crownHint(list)) {   // tryck = köpen, där kronan står
    const hh = Math.max(24, wrap(L(CROWN_TXT), w - 28).length * LINE + 8);
    panel(c, x, y, w, hh, 'teal'); A.icon(c, 'crown', x + 4, y + Math.round((hh - 16) / 2));
    para(c, L(CROWN_TXT), x + 24, y + 4, w - 28, { color: PAL.ink });
    hit(x, y, w, hh, () => { G.shopTab = 'kista'; G.st8('krona_vid_rulle'); });
    G.rects.rullkrona = { x, y, w, h: hh };
    y += hh + 4;
  }
  if (packOn()) {
    const hh = packH(w) - 4;
    panel(c, x, y, w, hh, 'pap'); well(c, x + 4, y + Math.round((hh - 24) / 2), 24, 24, { gold: true }); drawScroll(c, x + 4, y + Math.round((hh - 24) / 2), 'rare');
    text(c, fit(productName('larlingspaket'), w - 104), x + 32, y + 4, { color: PAL.gul0, shadow: '#141830' });
    para(c, L(PACK_TXT), x + 32, y + 15, w - 104, { color: PAL.ink2 });
    button(c, x + w - 68, y + Math.round((hh - 25) / 2), 64, 25, priceText('larlingspaket'), () => { G.st8('rullpaket_tryckt'); doBuy('larlingspaket'); }, { kind: 'gold' });
    G.rects.rullpaket = { x: x + w - 68, y: y + Math.round((hh - 25) / 2), w: 64, h: 25 };
    y += hh + 4;
  }
  return y - y0;
};

// ---------- fyra färdigheter med i striden (s110) ----------
// raden på hjältens kort: hur många hjälten kan, och «Välj» när den kan fler än fyra
G.loadRowH = (h) => (knownSkills(h).length > LOAD_MAX ? 30 : knownSkills(h).length < classSkills(h.cls).length ? 12 : 0);
G.loadRow = (c, h, x, y, w) => {
  const known = knownSkills(h), alla = classSkills(h.cls).length;
  delete G.rects.loadbtn;
  if (known.length > LOAD_MAX) {
    const lab = L(['Choose', 'Välj']), bw = Math.max(48, textW(lab) + 14), fn = () => G.swap('loadout', { id: h.id });
    panel(c, x, y, w, 27, 'dark');
    text(c, fit(L(['In battle: {0} of {1} skills', 'Med i striden: {0} av {1} färdigheter'], LOAD_MAX, known.length), w - bw - 12), x + 5, y + 4, { color: PAL.pap0 });
    text(c, fit(autoLoad(h) ? L(['Auto: the highest ranks', 'Auto: de med högst rang']) : L(['Your own choice', 'Ditt eget val']), w - bw - 12), x + 5, y + 15, { color: PAL.kri0, raw: true });
    hit(x, y, w, 27, fn); button(c, x + w - bw - 2, y + 1, bw, 25, lab, fn, { kind: 'teal' });
    G.rects.loadbtn = { x: x + w - bw - 2, y: y + 1, w: bw, h: 25 };
    return 30;
  }
  if (known.length < alla) { text(c, fit(L(['{0} of {1} skills learned. Scrolls unlock the rest.', '{0} av {1} färdigheter inlärda. Rullar låser upp resten.'], known.length, alla), w), x, y, { color: PAL.sten2 }); return 12; }
  return 0;
};
// valet: fyra platser överst, under dem allt hjälten kan. Ett tryck tar med eller plockar bort. Auto tar de fyra med högst rang.
M.loadout = (c) => {
  const d = G.mdata, h = heroById(d.id);
  if (!h) { G.close(); return; }
  const known = knownSkills(h), cur = loadout(h), auto = autoLoad(h), RH = 31, total = known.length * RH;
  const r = modal(c, 228, Math.min(18 + 46 + total + 60, V.H - V.top - V.bot - 46), fit(L(['In battle: {0}', 'Med i striden: {0}'], h.name), 170), () => G.close());
  // de fyra platserna
  text(c, L(['{0} of {1} places', '{0} av {1} platser'], cur.length, LOAD_MAX), r.x, r.y + 8, { color: PAL.pap0 });
  for (let i = 0; i < LOAD_MAX; i++) { const sx = r.x + r.w - LOAD_MAX * 25 + i * 25 + 1; well(c, sx, r.y, 22, 22, cur[i] ? { gold: true } : { dim: true }); if (cur[i]) c.drawImage(skillIcon(cur[i]), sx + 3, r.y + 3); }
  text(c, fit(auto ? L(['Auto: the highest ranks', 'Auto: de med högst rang']) : L(['Your own choice', 'Ditt eget val']), r.w), r.x, r.y + 27, { color: PAL.kri0, raw: true });
  const ly = r.y + 40, lh = r.h - 40 - 58;
  for (const k of Object.keys(G.rects)) if (k.startsWith('load_')) delete G.rects[k];
  const off = scroll(c, 'loadout', r.x - 2, ly, r.w + 4, lh, total);
  let y = ly - off;
  known.forEach((id, i) => {
    const sk = SKILLS[id], on = cur.includes(id), rk = skillRank(h, id), rar = skillRar(id), x = r.x, w = r.w;
    if (y + RH > ly - 4 && y < ly + lh + 4) {
      panel(c, x, y, w, RH - 3, on ? 'gold' : 'note');
      rect(c, x + 2, y + 2, 2, RH - 7, Q(rar).col);
      well(c, x + 6, y + 3, 22, 22, on ? { gold: true } : {}); c.drawImage(skillIcon(id), x + 9, y + 6);
      text(c, fit(L(sk.n) + (rk ? ' ' + roman(rk) : ''), w - 88), x + 32, y + 4, { color: PAL.ink });
      const tw = rarTag(c, x + 32, y + 15, rar);
      text(c, `${sk.mp} ${L(['MP', 'MP'])}`, x + 36 + tw, y + 16, { color: on ? '#3a2620' : PAL.kri0, raw: true });
      // bocken till höger: med eller inte
      rect(c, x + w - 24, y + 5, 18, 18, '#10122a'); rect(c, x + w - 23, y + 6, 16, 16, on ? PAL.gras3 : PAL.nat4); if (on) A.icon(c, 'check', x + w - 23, y + 6);
      hit(x, y, w, RH - 3, () => {
        const l = on ? cur.filter((k) => k !== id) : [...cur, id];
        if (!on && cur.length >= LOAD_MAX) { play('fel'); say1(L(['Four skills at most. Take one out first.', 'Högst fyra färdigheter. Plocka bort en först.']), 'bad'); return; }
        if (!l.length) { play('fel'); say1(L(['At least one skill has to come along.', 'Minst en färdighet måste följa med.']), 'bad'); return; }
        setLoad(h, l); play('equip');
      });
      G.rects['load_' + i] = { x, y: Math.max(y, ly), w, h: Math.min(y + RH - 3, ly + lh) - Math.max(y, ly) };
    }
    y += RH;
  });
  endScroll(c);
  const by = r.y + r.h - 54, bw = r.w - 8;
  button(c, r.x + 4, by, bw, 25, fit(L(['Auto: take the highest ranks', 'Auto: ta de med högst rang']), bw - 10), () => { setAutoLoad(h); play('equip'); }, { kind: auto ? 'on' : 'wood' });
  G.rects.loadauto = { x: r.x + 4, y: by, w: bw, h: 25 };
  button(c, r.x + 4, by + 28, bw, 25, L(['Done', 'Klar']), () => G.close(), { kind: 'go' });
  G.rects.loaddone = { x: r.x + 4, y: by + 28, w: bw, h: 25 };
};

// ---------- rullalbumet (s113) ----------
// En rad per klass med klassens rullar: funna i färg, saknade som gråa skuggor. Ett tryck på en rulle visar var den
// finns. Hel klass ger en vimpel och 500 guld, hela albumet ger fanan Rullmästaren (reglerna i rullar.js albumCheck).
function pennantAt(c, x, y, on) {
  rect(c, x, y, 1, 12, on ? '#8a5a3c' : PAL.nat4);
  for (let i = 0; i < 5; i++) rect(c, x + 1, y + 1 + i, 9 - i * 2, 1, on ? (i < 2 ? '#fff0a0' : '#f6d050') : PAL.nat4);
  if (on) rect(c, x + 2, y + 2, 2, 1, '#fff8ec');
}
G.albumNews = (n) => {
  play('levelup', 0.8);
  if (n.t === 'album') say1(L(['Album: every {0} scroll found! A pennant and +{1} gold', 'Albumet: alla rullar för {0} funna! En vimpel och +{1} guld'], clsName(n.cls), n.gold));
  else say1(L(['The Scroll Album is full! The Scroll Master banner is yours.', 'Rullalbumet är fullt! Fanan Rullmästaren är din.']));
  G.st8(n.t === 'album' ? 'album_klass' : 'album_fullt');
};
// rutorna är 44 punkter (29 bildpunkter) med namnet under, och flikarna Alla, Saknas och Extra står överst (rapporten u204)
const A_COLS = 4, A_BOX = 29, A_CH = A_BOX + 11, A_HEAD = 16, A_TABS = [['all', ['All', 'Alla']], ['miss', ['Missing', 'Saknas']], ['extra', ['Extra', 'Extra']]];
M.album = (c) => {
  const d = G.mdata || (G.mdata = {});
  if (!d.init) { d.init = 1; d.nya = newScrolls(); seenScrolls(); d.tab = d.tab || 'all'; }
  const keep = (id) => d.tab === 'miss' ? !((S.scrolls[id] | 0) > 0) : d.tab === 'extra' ? spare(id) > 0 : true;
  const cls = CLS_ORDER.map((k) => ({ k, ids: classScrolls(k).filter(keep), all: classScrolls(k) })).filter((x) => x.ids.length);
  const blockH = (x) => A_HEAD + Math.ceil(x.ids.length / A_COLS) * A_CH + 6, FOOT = 62, TOP = 54;
  const total = Math.max(30, cls.reduce((s0, x) => s0 + blockH(x), 0));
  const r = modal(c, 228, Math.min(18 + TOP + total + FOOT, V.H - V.top - V.bot - 30), L(['Scroll Album', 'Rullalbumet']), () => G.close());
  G.forgeBtn?.(c, r);   // rullsmedjan (js/smedja.js): knappen Smid i ramen
  const n = albumCount(), all = albumTotal();
  text(c, L(['{0} of {1} scrolls found', '{0} av {1} rullar funna'], n, all), r.x, r.y, { color: PAL.pap0 });
  text(c, fit(L(['A full class: a pennant and {0} gold', 'Hel klass: en vimpel och {0} guld'], ALBUM_GOLD), r.w), r.x, r.y + 11, { color: PAL.kri0, raw: true });
  rect(c, r.x + r.w - 62, r.y + 1, 62, 7, '#10122a'); rect(c, r.x + r.w - 61, r.y + 2, Math.round(60 * n / Math.max(1, all)), 5, PAL.gul1);
  // flikarna
  const tw0 = Math.floor((r.w - 6) / 3);
  A_TABS.forEach(([k, lab], i) => {
    const tx = r.x + i * (tw0 + 3);
    button(c, tx, r.y + 24, tw0, 25, fit(L(lab), tw0 - 6), () => { if (d.tab !== k) { d.tab = k; d.sel = ''; resetScroll('album'); play('tap'); } }, { kind: d.tab === k ? 'on' : 'wood' });
    G.rects['albumtab_' + k] = { x: tx, y: r.y + 24, w: tw0, h: 25 };
  });
  const ly = r.y + TOP, lh = r.h - TOP - FOOT;
  for (const k of Object.keys(G.rects)) if (k.startsWith('album_')) delete G.rects[k];
  const off = scroll(c, 'album', r.x - 2, ly, r.w + 4, lh, total);
  let y = ly - off;
  if (!cls.length) text(c, fit(d.tab === 'miss' ? L(['Every scroll is found!', 'Alla rullar är funna!']) : L(['No spare scrolls yet.', 'Inga extra rullar än.']), r.w), r.x + r.w / 2, y + 10, { align: 'c', color: PAL.pap1 });
  const cw = Math.floor(r.w / A_COLS);
  for (const { k, ids, all: ids0 } of cls) {
    const bh = blockH({ ids }), found = classFound(k), done = classDone(k);
    if (y + bh > ly - 4 && y < ly + lh + 4) {
      panel(c, r.x, y, r.w, bh - 3, done ? 'teal' : 'dark');
      A.icon(c, A.CLS_ICON[k], r.x + 3, y + 1);
      text(c, fit(clsName(k), r.w - 70), r.x + 21, y + 4, { color: PAL.pap0 });
      text(c, `${found}/${ids0.length}`, r.x + r.w - 17, y + 4, { align: 'r', color: done ? PAL.gul0 : PAL.pap1, raw: true });
      pennantAt(c, r.x + r.w - 13, y + 2, pennant(k));
      ids.forEach((id, i) => {
        const col = i % A_COLS, row = (i / A_COLS) | 0, bx = r.x + col * cw + Math.floor((cw - A_BOX) / 2), by = y + A_HEAD + row * A_CH;
        const cx = bx + 2, cy = by + 2, have = (S.scrolls[id] | 0) > 0, sel = d.sel === id;
        rect(c, bx, by, A_BOX, A_BOX, sel ? PAL.gul0 : '#10122a'); rect(c, bx + 1, by + 1, A_BOX - 2, A_BOX - 2, sel ? '#2a3058' : '#1c2240');
        drawScroll(c, cx, cy, skillRar(id), !have);
        if (have && spare(id) > 0) { const s2 = '×' + (S.scrolls[id] | 0), sw = textW(s2); rect(c, bx + A_BOX - 3 - sw, by + A_BOX - 10, sw + 2, 9, '#10122a'); text(c, s2, bx + A_BOX - 2 - sw, by + A_BOX - 9, { color: PAL.gul0, raw: true }); }
        if (d.nya.includes(id)) { rect(c, bx + A_BOX - 7, by + 1, 6, 6, PAL.kontur); rect(c, bx + A_BOX - 6, by + 2, 4, 4, PAL.rod1); }
        const st = have ? topStars(id) : 0;   // stjärnrang (s202): guldstjärna och antal i hörnet
        if (st) { star5(c, bx + 2, by + 1); if (st > 1) { rect(c, bx + 8, by, 6, 9, '#10122a'); text(c, String(st), bx + 9, by + 1, { color: PAL.gul0, raw: true }); } }
        text(c, fit(L(SKILLS[id].n), cw - 2), r.x + col * cw + cw / 2, by + A_BOX + 2, { align: 'c', color: have ? PAL.pap0 : PAL.sten1, raw: true });
        hit(r.x + col * cw, by - 1, cw, A_CH, () => { d.sel = id; if (have) play('scroll_open', 0.6, 1.1, 1, 'tap'); else play('tap'); }, { quiet: true });
        G.rects['album_' + id] = { x: bx, y: Math.max(by, ly), w: A_BOX, h: Math.max(0, Math.min(by + A_BOX, ly + lh) - Math.max(by, ly)) };
      });
    }
    y += bh;
  }
  endScroll(c);
  // den valda rullen: vad den är och var den finns
  const fy = r.y + r.h - FOOT + 4, id = d.sel && SKILLS[d.sel] ? d.sel : '';
  panel(c, r.x, fy, r.w, FOOT - 4, 'note');
  delete G.rects.albumsell;
  if (!id) { para(c, L(['Tap a scroll to see where it is found. The whole album gives the Scroll Master banner.', 'Tryck på en rulle för att se var den finns. Hela albumet ger fanan Rullmästaren.']), r.x + 5, fy + 5, r.w - 10, { color: PAL.ink2 }); return; }
  const rar = skillRar(id), have = S.scrolls[id] | 0, sp = spare(id);
  drawScroll(c, r.x + 4, fy + 4, rar, !have);
  text(c, fit(L(SKILLS[id].n), r.w - 36), r.x + 32, fy + 4, { color: PAL.ink });
  const tw = rarTag(c, r.x + 32, fy + 15, rar);
  text(c, fit(clsName(classOf(id)), r.w - 40 - tw), r.x + 36 + tw, fy + 16, { color: PAL.pap1, raw: true });
  if (sp > 0) {
    const lab = L(['Sell spare', 'Sälj extra']) + ' +' + fmtN(scrollSell(id)), bw = Math.min(r.w - 8, textW(lab) + 30);
    // rullbyte med vänner (s118, js/rullgava.js): den extra rullen kan skickas till en vän i stället
    delete G.rects.albumgift;
    if (G.giftBtn?.(id)) { const gw = r.w - bw - 10; button(c, r.x + 3, fy + 30, gw, 25, fit(L(['Send to a friend', 'Skicka till en vän']), gw - 24), () => G.giftOpen(id), { kind: 'teal', icon: 'gift' }); G.rects.albumgift = { x: r.x + 3, y: fy + 30, w: gw, h: 25 }; }
    else text(c, fit(L(['{0} spare', '{0} extra'], sp), r.w - bw - 12), r.x + 5, fy + 38, { color: PAL.ink2 });
    button(c, r.x + r.w - bw - 3, fy + 30, bw, 25, lab, () => { const g = sellSpare(id); if (g) { play('coins'); say1(L(['Sold for {0} gold.', 'Såld för {0} guld.'], fmtN(g))); } }, { kind: 'wood', icon: 'coin' });
    G.rects.albumsell = { x: r.x + r.w - bw - 3, y: fy + 30, w: bw, h: 25 };
  } else para(c, have ? L(SKILLS[id].d) : L(['Missing. Chests in {0}, or the scroll trader for {1} gold.', 'Saknas. Kistor i {0}, eller rullhandlaren för {1} guld.'], L(REGIONS[RAR_FROM[rar]].name), fmtN(scrollPrice(id))), r.x + 5, fy + 31, r.w - 10, { color: have ? PAL.ink2 : PAL.gul1 });
};
