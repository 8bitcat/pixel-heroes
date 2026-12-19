// Det nya som gillet berättar om (apprapporten 19 dec): tornet och veckans boss syns i gillets lista under «Utmaningar»
// och får en ruta när de öppnas, med en pil på kartan en gång (u201, m207). «Nytt i dag» överst i listan första gången
// på dagen (m212), och vad en ny nivå på en träningsplats öppnar (m213). Reglerna ligger i torn.js, rullar.js och
// traning.js; screens.js, sal.js och modals.js ritar genom G (G.challenges, G.challengeRow, G.newsH …).
import { V, PAL, rect, panel, text, textW, well } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, modal } from './ui.js';
import * as A from './art.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { M, pointAt } from './modals.js';
import { S, persist, today } from './state.js';
import { MONSTERS } from './data.js';
import { fit } from './screens.js';
import { TOWER_NAME, WEEKLY_NAME } from './lagen.js';
import { TOWER_CHESTS, tower, towerOpen, towerChestsLeft, weeklyOpen, weeklyLeft, weeklyInfo } from './torn.js';
import { scrollMarket, classSkills } from './rullar.js';
import { PLACES, placeLevel, levelRar, placeOf, skillRank, MAX_RANK, RARITY, placeNeed, trainBlock } from './traning.js';
import { SKILLS, UPGRADES } from './data.js';

const guideDone = () => (S.seen.guide | 0) >= 99;

// ---------- två små ikoner (16×16): tornet och bossens röda fana med skallen ----------
const towerIco = () => A.spr('gn:torn', 16, 16, (P) => {
  const T = [0xd8d4e4, 0xb4b0c8, 0x8c8aa4, 0x66647e, 0x46445c];
  for (let y = 5; y <= 14; y++) for (let x = 5; x <= 10; x++) P.px(x, y, x <= 6 ? T[1] : x <= 8 ? T[2] : T[3]);
  P.rect(5, 5, 1, 10, T[0]);
  P.rect(4, 3, 8, 2, T[2]); P.rect(4, 3, 8, 1, T[0]); P.rect(4, 2, 2, 1, T[1]); P.rect(7, 2, 2, 1, T[1]); P.rect(10, 2, 2, 1, T[1]);
  P.rect(7, 7, 2, 2, 0xf6d050); P.px(7, 7, 0xfff0a0); P.rect(7, 12, 2, 3, 0x3a2620);
  P.rect(8, 0, 1, 2, 0x6e4418); P.rect(9, 0, 3, 1, 0xe8604c);
  P.rect(4, 15, 8, 1, T[4]);
});
const bossIco = () => A.spr('gn:boss', 16, 16, (P) => {
  P.rect(2, 1, 1, 15, 0x7c4a2a); P.px(2, 0, 0xf6d050);
  for (let y = 2; y <= 11; y++) for (let x = 3; x <= 13; x++) { if (y >= 10 && Math.abs(x - 8) < (y - 9) * 1.6) continue; P.px(x, y, x <= 4 ? 0xff9a84 : x <= 10 ? 0xe8604c : 0xc23e3a); }
  P.rect(6, 4, 4, 3, 0xfff8ec); P.rect(7, 7, 2, 1, 0xfff8ec); P.px(9, 5, 0xe0c890); P.px(6, 5, 0x2a1c1e); P.px(9, 5, 0x2a1c1e);
});
const ICO = { tower: towerIco, weekly: bossIco };
const daysToMonday = () => 7 - ((new Date(today() + 'T12:00:00').getDay() + 6) % 7);

// ---------- «Utmaningar» i gillets lista ----------
G.challenges = () => (guideDone() ? 'tower weekly'.split(' ').filter((k) => (k === 'tower' ? towerOpen() : weeklyOpen())) : []);
G.challengeRow = (c, k, x, y, w) => {
  const tw = k === 'tower', open = () => G.show(tw ? 'torn' : 'veckoboss');
  const v = tw ? null : weeklyInfo(), left = tw ? towerChestsLeft() : weeklyLeft();
  panel(c, x, y, w, 27, 'gold');
  c.drawImage(ICO[k](), x + 4, y + 5);
  const lab = tw ? L(['Climb', 'Klättra']) : L(['Fight', 'Försök']), bw = Math.max(52, textW(lab) + 14), tx = x + 24;
  const title = tw ? L(TOWER_NAME) : L(WEEKLY_NAME) + ': ' + L(MONSTERS[v.type].n);
  const sub = tw ? L(['Best floor {0} · chests today {1} of {2}', 'Bästa våning {0} · kistor i dag {1} av {2}'], tower().best | 0, left, TOWER_CHESTS)
    : left ? L(['{0} attempts left · new boss in {1} d', '{0} försök kvar · ny boss om {1} d'], left, daysToMonday()) : L(['No attempts left · new boss in {0} d', 'Inga försök kvar · ny boss om {0} d'], daysToMonday());
  text(c, fit(title, w - (tx - x) - bw - 8), tx, y + 4, { color: PAL.ink });
  text(c, fit(sub, w - (tx - x) - bw - 8), tx, y + 15, { color: left ? PAL.ink2 : PAL.rod2 });
  hit(x, y - 1, w - bw - 6, 30, open, { quiet: false });   // hela radens höjd, 44 pt
  button(c, x + w - bw - 3, y + 2, bw, 23, lab, open, { kind: left ? 'go' : 'wood' });
  G.rects['chal_' + k] = { x, y, w, h: 27 };
};

// ---------- rutan när läget öppnas, och pilen på kartan en gång ----------
G.guildTick = () => {
  if (!guideDone() || G.modal || G.queue.length || S.battle || G.screen !== 'guild') return;
  for (const k of 'tower weekly'.split(' ')) {
    const key = k === 'tower' ? 'towerNews' : 'weeklyNews';
    if (!S.seen[key] && (k === 'tower' ? towerOpen() : weeklyOpen())) { S.seen[key] = 1; persist(); G.show('modenews', { k }); G.st8(k === 'tower' ? 'torn_nyhet' : 'veckoboss_nyhet'); return; }
  }
};
M.modenews = (c) => {
  const k = G.mdata?.k === 'weekly' ? 'weekly' : 'tower', tw = k === 'tower', close = () => G.close();
  const head = tw ? L(['The Endless Tower has opened!', 'Det ändlösa tornet har öppnat!']) : L(['The Boss of the Week is here!', 'Veckans boss är här!']);
  const body = tw ? L(['Swarm after swarm, stronger for every floor. Every fifth floor a boss guards a chest with a chance of a scroll.', 'Svärm efter svärm, starkare för varje våning. Var femte våning vaktar en boss en kista med chans på en rulle.'])
    : L(['A strong boss every week and three attempts. Reach the damage goal and a Very rare scroll is yours.', 'En stark boss varje vecka och tre försök. Nå målet med skadan, så får du en mycket sällsynt rulle.']);
  const mw = Math.min(222, V.cw - 8) - 16, hh = wrap(head, mw - 36).length * LINE, bh = wrap(body, mw).length * LINE;
  const r = modal(c, 222, 10 + Math.max(30, hh + 4) + 8 + bh + 10 + 30 + 4, L(['New: {0}', 'Nytt: {0}'], tw ? L(TOWER_NAME) : L(WEEKLY_NAME)), close);
  let y = r.y + 2;
  well(c, r.x, y, 30, 30, { gold: true }); c.drawImage(ICO[k](), r.x + 7, y + 7);
  para(c, head, r.x + 36, y + Math.max(0, Math.round((30 - hh) / 2)), r.w - 36, { color: PAL.gul0 });
  y += Math.max(30, hh + 4) + 8;
  y += para(c, body, r.x, y, r.w, { color: PAL.ink }) * LINE + 10;
  const lab = tw ? L(['Show the tower on the map', 'Visa tornet på kartan']) : L(['Show the boss on the map', 'Visa bossen på kartan']);
  button(c, r.x, y, r.w, 28, fit(lab, r.w - 26), () => { S.seen.modeTip = k; persist(); G.close(); G.mapPage = 'home'; G.go('map'); }, { kind: 'go', icon: 'map' });
  G.rects.modenews_go = { x: r.x, y, w: r.w, h: 28 };
};
// modals.js ropar hit när guiden är klar: pilen mot tornet (eller bossens fana) på kartan, tills spelaren trycker där
G.modeTip = (c) => {
  const k = S.seen.modeTip; if (k !== 'tower' && k !== 'weekly') return;
  const done = () => { S.seen.modeTip = 'done'; persist(); };
  if (G.modal === (k === 'tower' ? 'torn' : 'veckoboss')) { done(); return; }
  const R2 = G.rects[k === 'tower' ? 'map_torn' : 'map_boss'];
  if (G.modal || G.screen !== 'map' || G.mapPage === 'frost' || !R2) return;
  pointAt(c, R2, k === 'tower' ? L(['Here is the tower. Tap it to climb!', 'Här står tornet. Tryck på det för att klättra!']) : L(['Here is the boss of the week. Tap the banner!', 'Här är veckans boss. Tryck på fanan!']), done);
};
// röd prick på KARTA när tornets kistor eller veckans försök väntar och kartan inte har öppnats i dag
G.mapDot = () => guideDone() && S.seen.mapDay !== today() && ((towerOpen() && towerChestsLeft() > 0) || (weeklyOpen() && weeklyLeft() > 0));
G.mapSeen = () => { if (S.seen.mapDay !== today()) { S.seen.mapDay = today(); persist(); } };

// ---------- «Nytt i dag» överst i gillets lista, första gången på dagen (rapporten m212) ----------
// En rad per sak som väntar i dag: tornets kistor, handlarens rullar och veckans bossförsök. Ett tryck på en rad går dit
// och lägger undan rutan för dagen, liksom «Dölj».
function newsLines() {
  if (!guideDone() || S.seen.newsDay === today()) return [];
  const out = [], seen = () => { S.seen.newsDay = today(); persist(); };
  if (towerOpen() && towerChestsLeft() > 0) out.push({ k: 'tower', ico: towerIco, txt: L(['The tower: {0} chests left today', 'Tornet: {0} kistor kvar i dag'], towerChestsLeft()), go: () => { seen(); G.show('torn'); } });
  const sc = scrollMarket().filter((x) => !x.sold && !x.locked);
  if (sc.length) {
    const mine = sc.filter((x) => S.heroes.some((h) => classSkills(h.cls).includes(x.id)));
    const nm = (mine.length ? mine : sc).map((x) => L(SKILLS[x.id].n)).join(', ');
    out.push({ k: 'trader', icon: 'bag', txt: L(['The trader has new scrolls: {0}', 'Handlaren har nya rullar: {0}'], nm), go: () => { seen(); G.shopTab = 'marknad'; G.go('shop'); } });
  }
  if (weeklyOpen() && weeklyLeft() > 0) out.push({ k: 'weekly', ico: bossIco, txt: L(['Boss of the week: {0} attempts left', 'Veckans boss: {0} försök kvar'], weeklyLeft()), go: () => { seen(); G.show('veckoboss'); } });
  return out.length ? out : [];
}
const NL = 30;   // en rad: 44 punkter
G.newsH = () => { const n = newsLines().length; return n ? 28 + n * NL + 6 : 0; };
G.newsRow = (c, x, y, w) => {
  const lines = newsLines(); if (!lines.length) return;
  const hh = 28 + lines.length * NL;
  panel(c, x, y, w, hh, 'gold');
  text(c, L(['New today', 'Nytt i dag']), x + 6, y + 8, { color: PAL.ink });
  const hl = L(['Hide', 'Dölj']), hw = Math.max(44, textW(hl) + 14);
  button(c, x + w - hw - 3, y + 2, hw, 23, hl, () => { S.seen.newsDay = today(); persist(); }, { kind: 'wood' });
  G.rects.news_hide = { x: x + w - hw - 3, y: y + 2, w: hw, h: 23 };
  lines.forEach((l, i) => {
    const ly = y + 27 + i * NL;
    panel(c, x + 3, ly, w - 6, NL - 3, 'note');
    if (l.ico) c.drawImage(l.ico(), x + 7, ly + 5); else A.icon(c, l.icon, x + 7, ly + 5);
    text(c, fit(l.txt, w - 46), x + 27, ly + 9, { color: PAL.ink });
    for (let j = 0; j < 4; j++) rect(c, x + w - 14 + j, ly + 9 + j, 1, 9 - j * 2, PAL.tra3);   // en liten pil åt höger
    hit(x + 3, ly - 1, w - 6, NL, l.go, { quiet: false });
    G.rects['news_' + l.k] = { x: x + 3, y: ly, w: w - 6, h: NL - 3 };
  });
};

// ---------- vad en ny nivå på en träningsplats öppnar (rapporten m213) ----------
// «Vapengården uppgraderad!» följs av en ruta: «Nu kan Brannock och Vide träna Sköldkast.» Ingen ruta under guiden.
const andJoin = (a) => (a.length < 2 ? a.join('') : L(['{0} and {1}', '{0} och {1}'], a.slice(0, -1).join(', '), a[a.length - 1]));
G.upNews = (k) => {
  const u = UPGRADES[k], pl = u && u.place; if (!pl || !guideDone()) return false;
  const lv = placeLevel(pl), by = new Map();
  for (const h of S.heroes) {
    if (placeOf(h) !== pl) continue;
    for (const id of classSkills(h.cls)) if (placeNeed(id) === lv && !trainBlock(h, id) && skillRank(h, id) < MAX_RANK) { if (!by.has(id)) by.set(id, []); by.get(id).push(h.name); }
  }
  const title = L(['{0} upgraded!', '{0} uppgraderad!'], L(u.name)), rar = levelRar(lv);
  const grp = new Map();   // samma hjältar samlas: «Nu kan Brannock träna Sköldkast och Utmana.»
  for (const [id, who] of by) { const key = who.join('|'); if (!grp.has(key)) grp.set(key, { who, ids: [] }); grp.get(key).ids.push(L(SKILLS[id].n)); }
  let body = [...grp.values()].slice(0, 3).map((g) => L(['Now {0} can train {1}.', 'Nu kan {0} träna {1}.'], andJoin(g.who), andJoin(g.ids))).join(' ');
  if (grp.size > 3) body += ' ' + L(['And {0} more.', 'Och {0} till.'], grp.size - 3);
  if (!body) body = L(['It now teaches skills up to {0}. Find the scrolls to train them.', 'Nu lärs färdigheter ut upp till {0}. Hitta rullarna för att träna dem.'], L(RARITY[rar]?.n || ['Common', 'Vanlig']));
  G.swap('reward', { icon: PLACES[pl].icon, title, body });
  return true;
};
