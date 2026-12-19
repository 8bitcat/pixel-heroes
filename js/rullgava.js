// Rullbyte med vänner (rapporten s118): en extra rulle (en dubblett) kan skickas till en vän, en om dagen. Vännen får
// rullen och en notis, och avsändaren får 50 guld. Servern (server/src/index.js, /rulle och /rulle/hamta) bär bara
// färdighetens id och håller gränsen en per dygn. Rullen lämnar samlingen först när servern har svarat ok.
import { V, PAL, panel, rect, text } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { button, modal, scroll, endScroll } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { S, today, persist } from './state.js';
import { SKILLS } from './data.js';
import { fit, friends } from './screens.js';
import { play } from './sound.js';
import { vanner } from './vanner.js';
import { spare, takeSpare, give, classOf, skillRar } from './rullar.js';
import { drawScroll, rarTag } from './traningsvy.js';

export const GIFT_GOLD = 50;
export const giftSentToday = () => S.rull.gava === today();
const friendList = () => friends.list || vanner.cachad?.()?.vanner || [];

// → '' när rullen är skickad, annars varför inte: 'spare' | 'grans' | 'full' | 'van' | 'nat' …
export async function sendScroll(id, kod) {
  if (spare(id) <= 0) return 'spare';
  if (giftSentToday()) return 'grans';
  const r = await vanner.rulle({ kod, rulle: id });
  if (!r.ok) { if (r.fel === 'grans') { S.rull.gava = today(); persist(); } return r.fel || 'nat'; }
  if (!takeSpare(id)) return 'spare';
  S.gold += GIFT_GOLD; S.rull.gava = today(); S.stats.gavor = (S.stats.gavor | 0) + 1; persist();
  return '';
}
// rullar som vänner har skickat: läggs i samlingen, och en ruta berättar vem som skickade vad
export async function fetchGifts() {
  const l = await vanner.hamtaRullar();
  let n = 0;
  for (const g of l || []) {
    const id = String(g?.rulle || ''); if (!SKILLS[id] || !classOf(id)) continue;   // en rulle från en nyare version: hoppas över
    const got = give(id); if (!got) continue;
    n++;
    const who = String(g.namn || '').slice(0, 24) || L(['A friend', 'En vän']);
    G.show('reward', { icon: 'scroll', title: L(['A scroll from a friend', 'En rulle från en vän']), body: L(['{0} sent you the scroll {1}.', '{0} har skickat rullen {1} till dig.'], who, L(SKILLS[id].n)) + ' ' + (got.dup ? L(['You have it already: a spare gives a rank at once.', 'Du har den redan: en extra ger en rang direkt.']) : L(['Train it in the guild!', 'Träna den i gillet!'])) });
  }
  if (n) { persist(); play('gift'); G.st8('rulle_mottagen'); }
  return n;
}

const ERR = {
  grans: ['You have already sent a scroll today. Come back tomorrow.', 'Du har redan skickat en rulle i dag. Kom tillbaka i morgon.'],
  full: ['Your friend has not picked up their scrolls yet. Try another friend.', 'Din vän har inte hämtat sina rullar än. Prova en annan vän.'],
  van: ['You are no longer friends with that guild.', 'Ni är inte längre vänner med det gillet.'],
  nat: ['No connection. Try again in a while.', 'Ingen anslutning. Försök igen om en stund.'],
};
// albumet (js/rullvy.js) ritar knappen: kan den här rullen skickas?
G.giftBtn = (id) => spare(id) > 0;
G.giftOpen = (id) => { G.swap('rullgava', { id }); G.st8('rullgava_oppnad'); };

M.rullgava = (c) => {
  const d = G.mdata, id = d.id, sk = SKILLS[id], list = friendList(), sent = giftSentToday();
  if (!sk) { G.close(); return; }
  const info = sent ? L(ERR.grans) : L(['Your friend gets the scroll and a note, and you get {0} gold. One scroll a day.', 'Din vän får rullen och en notis, och du får {0} guld. En rulle om dagen.'], GIFT_GOLD);
  const mw = Math.min(222, V.cw - 8) - 16, ih = wrap(info, mw).length * LINE, rowH = 30, lh = Math.min(4, Math.max(1, list.length)) * rowH;
  const r = modal(c, 222, 44 + ih + 8 + (list.length ? lh : 56) + 36, L(['Send to a friend', 'Skicka till en vän']), () => G.close());
  let y = r.y + 2;
  panel(c, r.x, y, r.w, 30, 'dark'); drawScroll(c, r.x + 4, y + 3, skillRar(id));
  text(c, fit(L(sk.n), r.w - 36), r.x + 32, y + 4, { color: PAL.pap0 });
  rarTag(c, r.x + 32, y + 15, skillRar(id));
  y += 36;
  y += para(c, info, r.x, y, r.w, { color: sent ? PAL.rod2 : PAL.ink }) * LINE + 6;
  for (const k of Object.keys(G.rects)) if (k.startsWith('gava_')) delete G.rects[k];
  if (!list.length) {
    para(c, L(['You have no friends yet. Invite one with your guild code.', 'Du har inga vänner än. Bjud in en med din gilleskod.']), r.x, y, r.w, { color: PAL.ink2 });
    button(c, r.x + 30, y + 28, r.w - 60, 26, L(['Invite', 'Bjud in']), () => { G.close(); G.invite?.(); }, { kind: 'go', icon: 'share' });
  } else {
    const off = scroll(c, 'rullgava', r.x - 2, y, r.w + 4, lh, list.length * rowH);
    list.forEach((f, i) => {
      const yy = y + i * rowH - off; if (yy + rowH < y - 2 || yy > y + lh + 2) return;
      panel(c, r.x, yy, r.w, rowH - 3, 'note');
      rect(c, r.x + 6, yy + 10, 6, 6, '#10122a'); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.gras1 : PAL.nat2);
      text(c, fit(f.namn || '?', r.w - 96), r.x + 17, yy + 9, { color: PAL.ink });
      button(c, r.x + r.w - 72, yy + 1, 68, 25, d.busy === f.kod ? '…' : L(['Send', 'Skicka']), async () => {
        if (d.busy) return; d.busy = f.kod;
        const fel = await sendScroll(id, f.kod); d.busy = 0;
        if (!fel) { play('gift'); say1(L(['Sent to {0}! +{1} gold', 'Skickad till {0}! +{1} guld'], f.namn || '?', GIFT_GOLD)); G.st8('rulle_skickad'); G.close(); }
        else { play('fel'); say1(L(ERR[fel] || ERR.nat), 'bad'); }
      }, { kind: 'go', disabled: sent, onDisabled: () => say1(L(ERR.grans), 'bad') });
      if (yy >= y - 2 && yy + 26 <= y + lh + 2) G.rects['gava_' + i] = { x: r.x + r.w - 72, y: yy + 1, w: 68, h: 25 };
    });
    endScroll(c);
  }
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, L(['Close', 'Stäng']), () => G.close(), { kind: 'wood' });
};
