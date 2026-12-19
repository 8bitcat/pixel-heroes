// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server pixelheroes.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: «gruppen är hemma» när varje grupp kommer tillbaka, nya lappar på
//   tavlan nästa dag vid den tid man brukar spela (texterna roterar), en räddning för sviten på kvällen och en sista
//   efter 3 och 7 dagar. Högst 2 per dag utöver hemkomsterna, aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första uppdraget: först spelets egen ruta (modals.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar tack när en kompis lånat din hjälte.
import { L, LANG } from './i18n.js';
import { S, streakNow, today, nick, nextUnlock, addDays } from './state.js';
import { traderStock, skillRar, slot2Open } from './rullar.js';
import { REGIONS, SKILLS } from './data.js';
import { vanner } from './vanner.js';
import { QUESTS, CHAINS } from './data.js';

const KEY = 'pixelheroes.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 401, streak: 402, back3: 403, back7: 404, home: 410, train: 420, trader: 430, exp: 440 };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ['New notes are pinned to the quest board. The town needs heroes!', 'Nya lappar sitter på uppdragstavlan. Staden behöver hjältar!'],
  ['Sir Bramwell polished his helmet. Twice. He is ready for a quest.', 'Sir Bramwell har putsat hjälmen. Två gånger. Han är redo för ett uppdrag.'],
  ['Mopsy woke up from her nap and asks what is for supper.', 'Mopsy har vaknat ur sin tupplur och undrar vad det blir till kvällsmat.'],
  ['Your daily gift is waiting by the guild fire.', 'Dagens gåva väntar vid gillets brasa.'],
  ['Two new recruits are knocking on the guild door.', 'Två nya rekryter knackar på gillets dörr.'],
  ['A golden note has appeared on the board. Someone pays well!', 'En gyllene lapp har dykt upp på tavlan. Någon betalar bra!'],
  ['Three new daily tasks are waiting in the guild.', 'Tre nya uppgifter väntar i gillet i dag.'],
  ['Something odd glimmers on the road. Maybe a curio for the shelf?', 'Något konstigt glimmar vid vägen. Kanske en kuriosa till hyllan?'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// Rullhandlaren (rapporten p105): en notis de dagar handlaren har en Very rare- eller Legendary-rulle, och dagen före
// en legendarisk «I morgon kommer något stort». Högst en om dagen och högst tre i kö, och de räknas mot dagens tak
// på två. Handlarens andra rulle finns först när Vrakkusten är öppen (slot2Open), så innan dess kommer ingen.
function traderNotes(h) {
  if (!slot2Open()) return [];
  const byDay = new Map(), hh = Math.max(9, h - 2);
  for (let d = 1; d <= 7; d++) {
    const id = traderStock(addDays(today(), d))[1], rar = id ? skillRar(id) : '';
    if (rar !== 'vrare' && rar !== 'legendary') continue;
    if (!byDay.has(d)) byDay.set(d, rar === 'legendary' ? L(['Lantern night: the scroll trader has a Legendary scroll today!', 'Lyktnatten: rullhandlaren har en legendarisk rulle i dag!']) : L(['The scroll trader has a Very rare scroll today: {0}.', 'Rullhandlaren har en mycket sällsynt rulle i dag: {0}.'], L(SKILLS[id].n)));
    if (rar === 'legendary') byDay.set(d - 1, L(['Tomorrow something big is coming to the scroll trader. Save your gold!', 'I morgon kommer något stort till rullhandlaren. Spara guldet!']));
  }
  return [...byDay.entries()].sort((a, b) => a[0] - b[0]).slice(0, 3).map(([d, body], i) => ({ id: IDS.trader + i, prio: 0.8, t: at(d, hh, 30), body }));
}
// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
const qName = (q) => (q.name ? L(q.name) : q.chain ? L(CHAINS[q.chain.c].parts[q.chain.p]) : L(QUESTS[q.qi][0]));
export function plan(t = Date.now()) {
  const out = [], solved = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(t / DAY);
  // varje grupp som är ute: en notis när den är hemma (de räknas inte mot taket på två per dag)
  const home = S.parties.filter((p) => p.t1 > t + 30e3).sort((a, b) => a.t1 - b.t1).slice(0, 4);
  home.forEach((p, i) => out.push({ id: IDS.home + i, prio: -1, free: true, t: p.t1, body: L(['Your party has rested after «{0}» and is ready for the next battle!', 'Gruppen har vilat klart efter «{0}» och är redo för nästa strid!'], qName(p.q)) }));
  // träningen är klar (rapporten s112): «Pip har lärt sig Isstorm II». Högst två, och de räknas mot dagens tak.
  const tr = S.heroes.filter((x) => x.train && SKILLS[x.train.id] && x.train.t1 > t + 30e3).sort((a, b) => a.train.t1 - b.train.t1).slice(0, 2);
  tr.forEach((x, i) => out.push({ id: IDS.train + i, prio: 0.5, t: x.train.t1, body: L(['{0} has learned {1} {2}. Come and try it out!', '{0} har lärt sig {1} {2}. Kom och prova!'], x.name, L(SKILLS[x.train.id].n), ROMAN[Math.min(5, ((x.skr && x.skr[x.train.id]) | 0) + 1)]) }));
  for (const n of traderNotes(h)) out.push(n);
  // expeditionerna (rapporten s203): «Pip är hemma från expeditionen». Räknas inte mot taket, men aldrig 21–08.
  const ex = ((S.exp && S.exp.list) || []).filter((e) => e.t1 > t + 30e3).sort((a, b) => a.t1 - b.t1).slice(0, 3);
  ex.forEach((e, i) => { const x = S.heroes.find((hh) => hh.id === e.hid); if (x) out.push({ id: IDS.exp + i, prio: -1, free: true, t: allowed(e.t1), body: L(['{0} is back from the expedition with a full pack!', '{0} är hemma från expeditionen med full packning!'], x.name) }); });
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(solved ? 1 : 0, 20, 15), body: L(['Your guild has sent out a party {0} days in a row. Send one tonight to keep your streak.', 'Gillet har skickat ut en grupp {0} dagar i rad. Skicka en i kväll så håller sviten.'], sn) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length]) });
  const nu = nextUnlock();
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: nu ? L(['The road to {0} is waiting. Your heroes are getting restless by the fire.', 'Vägen till {0} väntar. Hjältarna blir rastlösa vid brasan.'], L(REGIONS[nu.r].name)) : L(['The heroes miss you. The quest board is full.', 'Hjältarna saknar dig. Uppdragstavlan är full.']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: L(['The fire in Pixel Heroes is burning low. Come back and send out a party!', 'Brasan i Pixel Heroes brinner lågt. Kom tillbaka och skicka ut en grupp!']) });
  for (const n of out) { if (!n.free) n.t = allowed(n.t); n.title = 'Pixel Heroes'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { if (n.free) { keep.push(n); continue; } const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > t && n.t < t + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: [...Object.values(IDS), IDS.home + 1, IDS.home + 2, IDS.home + 3, IDS.train + 1, IDS.trader + 1, IDS.trader + 2, IDS.exp + 1, IDS.exp + 2].map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id >= IDS.exp ? 'gillet' : n.id >= IDS.trader ? 'handlare' : n.id >= IDS.home ? 'kista' : 'gillet' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: Math.min(99, Math.floor(S.rep / 10)), streak: streakNow(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { const hd = a?.notification?.extra?.djup === 'handlare'; st8('notis_oppnad'); if (hd) st8('notis_oppnad_handlare'); onOpen?.(hd ? 'handlare' : 'gillet'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'gillet'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
