// De fyra festerna som man ser dem (rapporten s208): festrutan, ikonerna, girlangerna under takbjälken, fanorna över
// spisen och husdjuren vid elden för Vårfesten, Midsommarnatten och Skördefesten, i Pixel Heroes-stilen (Form, ljus
// uppifrån vänster, mörk kontur). Reglerna och datumen ligger i fester.js, räknandet i state.js.
import { V, PAL, rect, text, well, blit } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { button, modal } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { Form, ramp } from './form.js';
import { IKON } from './ikoner.js';
import { S, today, festNow, festDaysLeft, festNote, festGiftReady, takeFestGift, festCount, bannerOwned, petOwned } from './state.js';
import { FESTS, festOf, festNext } from './fester.js';
import { fit, openQuest } from './screens.js';
import { play } from './sound.js';

const r5 = (c, o) => ramp(c, 5, { mid: 1, ...o }), r6 = (c, o) => ramp(c, 6, { mid: 2, ...o });
const GOLD = r6(0xe0b040), PINK = r5(0xe88aa8), WHITE = r5(0xf4ece0), GREEN = r6(0x5c9a44), LEAF = r5(0x7cb050), BLUE = r5(0x5a8ad8);
const SUN = r6(0xf0b840), ORANGE = r6(0xd8742c), RUST = r6(0xa8502c), WHEAT = r6(0xd8b050), BROWN = r6(0x9a6a44), CREAM = r5(0xf0e0c8);
const HARE = r6(0xb89470, { cool: 350 }), FROG = r6(0x6aa84a), SQUIR = r6(0xc0642c);
const INK = 0x2a1c26, VIT = 0xfff8ec;

// ---------- ikonerna (16×16) ----------
const petals = (F, cx, cy, R, rr, C, n = 5, rot = 0) => { for (let i = 0; i < n; i++) { const a = rot - Math.PI / 2 + i * Math.PI * 2 / n; F.ell(cx + Math.cos(a) * R, cy + Math.sin(a) * R, rr, rr, C, { flat: 0.4, dl: Math.sin(a) > 0.3 ? -0.2 : 0.1 }); } };
IKON.blossom = (F) => {
  F.part(); F.cap(8, 14, 9.5, 9, 0.6, 0.5, GREEN); F.ell(11.5, 12, 2, 1, LEAF, { rot: -0.5 });
  F.part(); petals(F, 7.5, 6.8, 3.4, 2.4, PINK);
  F.part({ shadow: false }); F.ell(7.5, 6.8, 1.6, 1.6, GOLD, { flat: 0.6 }); F.px(7, 6, 0xfff0a0);
};
IKON.wreath = (F) => {
  F.part(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; F.ell(7.5 + Math.cos(a) * 5, 8 + Math.sin(a) * 4, 1.8, 1.1, LEAF, { rot: a + 1.2, dl: Math.sin(a) > 0 ? -0.2 : 0.1 }); }
  F.part({ shadow: false });
  for (const [x, y, C] of [[3, 6, WHITE], [7.5, 4, BLUE], [12, 6, WHITE], [4.5, 11, SUN], [10.5, 11.5, PINK]]) { F.ell(x, y, 1.6, 1.6, C, { flat: 0.5 }); F.px(Math.round(x), Math.round(y), 0xf0c040); }
};
IKON.wheat = (F) => {
  F.part(); F.cap(8, 14, 4, 6, 0.45, 0.4, WHEAT); F.cap(8, 14, 8, 5, 0.45, 0.4, WHEAT); F.cap(8, 14, 12, 6, 0.45, 0.4, WHEAT);
  F.part(); F.ell(3.8, 4.6, 1.4, 3, GOLD, { rot: -0.45 }); F.ell(8, 3.4, 1.4, 3.1, GOLD); F.ell(12.2, 4.6, 1.4, 3, GOLD, { rot: 0.45, dl: -0.15 });
  F.part({ shadow: false }); F.pxs(GOLD[3], 4, 4, 3, 6, 8, 2, 8, 4, 12, 4, 13, 6); F.pxs(0xfff0a0, 3, 3, 7, 1, 11, 3);
  F.part(); F.rect(6, 10, 4, 2, RUST, { l: 0.3, bev: 0.3 });
};

// ---------- fanorna över spisen (sal.js, 26×34) och i utseenderutan (art.js bannerIcon) ----------
G.festBanners = {
  blossom: [0x4f8a5a, (F) => { petals(F, 13, 12.5, 3.6, 2.6, PINK); F.ell(13, 12.5, 1.8, 1.8, GOLD, { flat: 0.6 }); F.px(12, 12, 0xfff0a0); F.pxs(LEAF[1], 7, 19, 8, 18, 9, 19, 17, 19, 18, 18, 19, 19); }],
  sun: [0x2e4a88, (F) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; F.cap(13 + Math.cos(a) * 4.6, 12.5 + Math.sin(a) * 4.6, 13 + Math.cos(a) * 7, 12.5 + Math.sin(a) * 7, 0.7, 0.4, SUN); } F.ell(13, 12.5, 3.8, 3.8, SUN, { flat: 0.4 }); F.pxs(0xfff0a0, 12, 11, 11, 12, 12, 12); F.pxs(0x9ad0f0, 7, 21, 9, 22, 17, 21, 19, 22); }],
  wheat: [0x9a4a2a, (F) => { F.cap(13, 21, 9, 10, 0.5, 0.4, WHEAT); F.cap(13, 21, 13, 8, 0.5, 0.4, WHEAT); F.cap(13, 21, 17, 10, 0.5, 0.4, WHEAT); F.ell(9.4, 9, 1.7, 3.8, GOLD, { rot: -0.35 }); F.ell(13, 7, 1.7, 4.2, GOLD); F.ell(16.6, 9, 1.7, 3.8, GOLD, { rot: 0.35, dl: -0.15 }); F.pxs(GOLD[3], 9, 8, 9, 10, 13, 6, 13, 8, 17, 8, 17, 10); F.rect(11, 15, 4, 2, RUST, { l: 0.3 }); }],
};
A.BAN.blossom = { c: [0x6aa874, 0x4f8a5a, 0x34623c], acc: 0xe88aa8, em() {} };
A.BAN.sun = { c: [0x4a68a8, 0x2e4a88, 0x1c3060], acc: 0xf0b840, em() {} };
A.BAN.wheat = { c: [0xc06a3c, 0x9a4a2a, 0x6c3018], acc: 0xd8b050, em() {} };

// ---------- husdjuren vid elden (17×13, två bilder: blinkar) ----------
const petBake = (draw) => (P, f) => { const F = Form(17, 13); draw(F, f); F.bake({ into: P }); };
A.PET_FORM.hare = petBake((F, f) => {
  F.part(); F.ell(2.6, 8.2, 1.6, 1.6, WHITE, { flat: 0.5 });
  F.part(); F.ell(7.5, 9, 4.8, 3.2, HARE);
  F.part(); F.cap(11.5, 4, 11, 0.6, 0.9, 0.7, HARE); F.cap(13.2, 4, 14, 0.8, 0.9, 0.7, HARE, { dl: -0.15 });
  F.part(); F.ell(12.5, 6.4, 2.8, 2.4, HARE);
  F.part({ shadow: false }); F.ell(7, 10.4, 2.6, 1.3, CREAM, { flat: 0.6 }); F.px(13, 6, f ? HARE[2] : INK); F.px(15, 7, 0xe07888); F.pxs(HARE[1], 11, 1, 13, 2);
  F.pxs(PINK[1], 4, 4, 5, 5); F.pxs(LEAF[1], 3, 5, 6, 5);   // en vårblomma bakom örat
});
A.PET_FORM.frog = petBake((F, f) => {
  F.part(); F.ell(4, 11, 2.2, 1.2, FROG, { dl: -0.2 }); F.ell(13, 11, 2.2, 1.2, FROG, { dl: -0.2 });
  F.part(); F.ell(8.5, 8.8, 5.4, 3.4, FROG);
  F.part(); F.ell(6, 5.2, 1.9, 1.9, FROG); F.ell(11, 5.2, 1.9, 1.9, FROG, { dl: -0.1 });
  F.part({ shadow: false });
  F.pxs(VIT, 6, 5, 11, 5); F.px(6, 6, f ? FROG[2] : INK); F.px(11, 6, f ? FROG[2] : INK);
  F.ell(8.5, 10.2, 3, 1.2, r5(0xd8e098), { flat: 0.8 }); F.pxs(FROG[4], 7, 8, 8, 9, 9, 9, 10, 8);
  F.pxs(0xf4ece0, 5, 3, 12, 3); F.pxs(0x5a8ad8, 7, 3); F.pxs(0xf0c040, 9, 3, 10, 3); F.pxs(0xe88aa8, 8, 2);   // blomkrans
});
A.PET_FORM.squirrel = petBake((F, f) => {
  F.part(); F.kedja([[5, 10, 1.6], [2.6, 7.5, 2.4], [2.8, 3.8, 2.4], [5, 2, 1.4]], SQUIR);
  F.part(); F.ell(8.5, 9, 3.4, 3, SQUIR);
  F.part(); F.ell(11.6, 5.8, 2.6, 2.3, SQUIR); F.cap(11, 3.6, 10.6, 1.4, 0.7, 0.4, SQUIR);
  F.part({ shadow: false }); F.ell(8.8, 10, 1.8, 1.6, CREAM, { flat: 0.6 }); F.px(12, 5, f ? SQUIR[2] : INK); F.px(14, 6, INK);
  F.part(); F.ell(11.2, 10, 1.4, 1.3, BROWN, { flat: 0.4 }); F.rect(10, 8, 3, 1, r5(0x6a4a2a), { l: 0.2 });   // ekollon
});

// ---------- girlangen under takbjälken, en per fest ----------
const GAR = {
  varfest(P, x, y, i, f) { const c = [0xe88aa8, 0xf4ece0, 0xf0a0c0][(i + f) % 3]; P.rect(x - 2, y + 2, 5, 3, c); P.rect(x - 1, y + 1, 3, 5, c); P.px(x, y + 3, 0xf0c040); P.px(x + 3, y + 1, 0x7cb050); P.px(x - 3, y + 1, 0x7cb050); },
  midsommar(P, x, y, i, f) { P.rect(x - 3, y + 1, 3, 2, 0x5c9a44); P.rect(x + 1, y + 1, 3, 2, 0x7cb050); const c = [0x5a8ad8, 0xf0c040, 0xf4ece0, 0xe88aa8][(i + f) % 4]; P.rect(x - 1, y + 2, 3, 3, c); P.px(x, y + 3, (i + f) % 2 ? 0xf0c040 : 0xfff8ec); },
  skord(P, x, y, i, f) { const c = [0xd8742c, 0xb83a2a, 0xe0b040][(i + f) % 3]; P.rect(x - 2, y + 1, 4, 4, c); P.rect(x - 1, y + 5, 2, 1, c); P.px(x, y + 2, 0x6a3a1a); if (i % 2) { P.rect(x + 3, y + 1, 1, 5, 0xd8b050); P.px(x + 4, y + 1, 0xd8b050); } },
};
G.festGarland = (w, f) => {
  const fe = festNow(); if (!fe || !GAR[fe.id]) return null;
  return A.spr(`gar:${fe.id}:${w}:${f}`, w, 14, (P) => {
    for (let x = 0; x < w; x++) P.px(x, 2 + Math.round(Math.sin(x / 16 * Math.PI) * 2 + 2), fe.id === 'skord' ? 0x8a6a3a : 0x5c7a3a);
    for (let i = 0, x = 8; x < w - 6; x += 16, i++) GAR[fe.id](P, x, 3 + Math.round(Math.sin(x / 16 * Math.PI) * 2 + 2), i, f);
  });
};

// ---------- texterna som modals.js frågar efter ----------
G.festIcon = (id) => festOf(id).icon;
G.festRow = (e) => {
  const f = festOf(e.festId); if (f.id === 'lyktfest') return '';
  const n = e.festN, N = f.petAt;
  if (n === f.bannerAt) return L(['Festival notes {0}/{1}: the banner {2} is yours!', 'Festlappar {0}/{1}: fanan {2} är din!'], n, N, L(f.bannerName));
  if (n === f.petAt) return L(['Festival notes {0}/{1}: {2} moves in by the fire!', 'Festlappar {0}/{1}: {2} flyttar in vid brasan!'], n, N, L(f.petName));
  return L(['Festival notes {0}/{1}', 'Festlappar {0}/{1}'], Math.min(n, N), N);
};

// ---------- festrutan (ersätter den gamla i modals.js, som bara kände Lyktfesten) ----------
const close = () => G.close();
const fmtDay = (d) => `${+d.slice(8, 10)}/${+d.slice(5, 7)}`;
M.fest = (c) => {
  const f = festNow();
  if (!f) {
    const r = modal(c, 222, 120, L(['Festivals', 'Fester']), close), nx = festNext(today());
    para(c, L(['The festival is over. Thank you for celebrating!', 'Festen är slut. Tack för att du firade!']), r.x, r.y + 8, r.w, { color: PAL.ink, align: 'c' });
    if (nx) { A.icon(c, nx.f.icon, r.x + r.w / 2 - 8, r.y + 34); text(c, fit(L(['Next: {0} on {1}', 'Nästa: {0} den {1}'], L(nx.f.name), fmtDay(nx.w.start)), r.w), r.x + r.w / 2, r.y + 54, { align: 'c', color: PAL.tra3 }); }
    button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' });
    return;
  }
  const lykt = f.id === 'lyktfest', N = lykt ? f.bannerAt : f.petAt, n = festCount(f.id);
  const intro = lykt
    ? L(['Lanterns light up the guild for {0} more days! Every day there is a festival note with extra gold and a gift by the fire. Finish {1} festival notes for the Lantern banner.', 'Lyktor lyser upp gillet i {0} dagar till! Varje dag finns en festlapp med extra guld och en gåva vid brasan. Klara {1} festlappar så får du Lyktfanan.'], festDaysLeft(), f.bannerAt)
    : L(f.intro) + ' ' + L(['{0} more days! Every day there is a festival note with extra gold and a gift by the fire. Finish {1} notes for the banner and {2} for the pet.', 'I {0} dagar till! Varje dag finns en festlapp med extra guld och en gåva vid brasan. Klara {1} lappar för fanan och {2} för husdjuret.'], festDaysLeft(), f.bannerAt, f.petAt);
  const r = modal(c, 222, 146 + wrap(intro, 206).length * LINE + (lykt ? 0 : 36), L(f.name), close);
  A.icon(c, f.icon, r.x + r.w / 2 - 8, r.y + 2);
  let y = r.y + 22 + para(c, intro, r.x, r.y + 22, r.w, { color: PAL.ink, align: 'c' }) * LINE + 8;
  text(c, L(['Festival notes {0}/{1}', 'Festlappar {0}/{1}'], Math.min(n, N), N), r.x, y, { color: PAL.ink });
  for (let i = 0; i < N; i++) { const on = i < n; well(c, r.x + i * 18 - 1, y + 11, 18, 18, on ? { gold: true } : { dim: true }); A.icon(c, f.icon, r.x + i * 18, y + 12, { alpha: on ? 1 : 0.3 }); }
  y += 34;
  if (!lykt) {   // vad lapparna ger: fanan och husdjuret
    const cw = Math.floor((r.w - 4) / 2);
    [[f.bannerAt, bannerOwned(f.banner), L(f.bannerName), (x, yy) => blit(c, A.bannerIcon(f.banner), x, yy)], [f.petAt, petOwned(f.pet), L(f.petName), (x, yy) => blit(c, A.petSpr(f.pet, 0), x - 1, yy + 2)]].forEach(([at, own, nm, draw], i) => {
      const x = r.x + i * (cw + 4);
      well(c, x, y, cw, 30, own ? { gold: true } : { dim: true });
      draw(x + 4, y + 7);
      text(c, fit(nm, cw - 26), x + 23, y + 5, { color: own ? PAL.gul0 : PAL.pap0 });
      text(c, own ? L(['Yours!', 'Din!']) : L(['{0} notes', '{0} lappar'], at), x + 23, y + 16, { color: own ? PAL.gras1 : PAL.sten1 });
    });
    y += 36;
  }
  const fn = festNote();
  if (fn) { button(c, r.x, y, r.w, 22, L(['Today’s festival note', 'Dagens festlapp']), () => { G.close(); openQuest(fn); }, { kind: 'gold', icon: 'note' }); G.rects.fest_lapp = { x: r.x, y, w: r.w, h: 22 }; }
  else text(c, S.parties.some((p) => p.q.fest) ? L(['Today’s festival note is out on the road.', 'Dagens festlapp är ute på vägen.']) : L(['Today’s festival note is done. New one tomorrow!', 'Dagens festlapp är klar. En ny i morgon!']), r.x + r.w / 2, y + 6, { align: 'c', color: PAL.gras4 });
  button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, festGiftReady() ? L(['Open the festival gift', 'Öppna festgåvan']) : L(['Gift opened today', 'Gåvan öppnad i dag']), () => { const g = takeFestGift(); if (g) { play('gift'); say1(L(['+{0} gold and a potion!', '+{0} guld och en dryck!'], g.gold)); G.st8('festgava'); G.st8('festgava_' + f.id); } }, { kind: 'go', icon: 'gift', disabled: !festGiftReady(), onDisabled: () => say1(L(['Come back tomorrow.', 'Kom tillbaka i morgon.'])) });
  G.rects.fest_gava = { x: r.x + 20, y: r.y + r.h - 24, w: r.w - 40, h: 22 };
};
void FESTS; void rect; void V;
