// Fyra fester om året (rapporten s208): Lyktfesten, Vårfesten, Midsommarnatten och Skördefesten. Ren logik, inget ritas
// här (det gör festvy.js). Filen går att köra i node (tools/festprov.mjs).
// Datumen: varje fest har inbyggda datum som gäller varje år (md). Servern (GET /fester, och /handelse för Lyktfesten)
// kan byta dem utan appbygge. Ett serverdatum gäller så länge det inte har passerat; har det passerat gäller årets
// inbyggda datum igen, så att en gammal serveruppgift aldrig stänger nästa års fest. Svarar inte servern gäller de inbyggda.
// Festlapparna: en om dagen under festen. Lyktfesten ger Lyktfanan efter 5 lappar (som förut, S.fest.n). De nya festerna
// räknar i S.fest.f[id] och ger sin fana efter 3 lappar och sitt husdjur efter 5.
import { FEST, FEST_NAME, FEST_NOTE, BANNERS, PETS, HOW } from './data.js';

export const FESTS = [
  { id: 'lyktfest', md: ['12-20', '01-10'], name: FEST_NAME, note: FEST_NOTE, icon: 'lantern', banner: 'lantern', bannerAt: FEST.notes, pet: '', petAt: 0, gift: FEST.gift },
  { id: 'varfest', md: ['03-20', '04-02'], name: ['Spring Festival', 'Vårfesten'], note: ['Spring note: {0}', 'Vårlapp: {0}'], icon: 'blossom',
    banner: 'blossom', bannerName: ['Spring Blossom', 'Vårblomman'], bannerAt: 3, pet: 'hare', petName: ['Spring Hare', 'Vårharen'], petAt: 5, gift: FEST.gift,
    how: [['Finish 3 spring notes', 'Klara 3 vårlappar'], ['Finish 5 spring notes', 'Klara 5 vårlappar']],
    intro: ['Spring flowers fill the guild!', 'Vårblommor slår ut i gillet!'] },
  { id: 'midsommar', md: ['06-18', '06-28'], name: ['Midsummer Night', 'Midsommarnatten'], note: ['Midsummer note: {0}', 'Midsommarlapp: {0}'], icon: 'wreath',
    banner: 'sun', bannerName: ['Midnight Sun', 'Midnattssolen'], bannerAt: 3, pet: 'frog', petName: ['Dancing Frog', 'Dansgrodan'], petAt: 5, gift: FEST.gift,
    how: [['Finish 3 midsummer notes', 'Klara 3 midsommarlappar'], ['Finish 5 midsummer notes', 'Klara 5 midsommarlappar']],
    intro: ['The sun never sets over the guild!', 'Solen går aldrig ner över gillet!'] },
  { id: 'skord', md: ['09-22', '10-05'], name: ['Harvest Festival', 'Skördefesten'], note: ['Harvest note: {0}', 'Skördelapp: {0}'], icon: 'wheat',
    banner: 'wheat', bannerName: ['Golden Sheaf', 'Guldkärven'], bannerAt: 3, pet: 'squirrel', petName: ['Harvest Squirrel', 'Skördeekorren'], petAt: 5, gift: FEST.gift,
    how: [['Finish 3 harvest notes', 'Klara 3 skördelappar'], ['Finish 5 harvest notes', 'Klara 5 skördelappar']],
    intro: ['The harvest is in and the guild celebrates!', 'Skörden är bärgad och gillet firar!'] },
];
export const FEST_BY = Object.fromEntries(FESTS.map((f) => [f.id, f]));
export const festOf = (id) => FEST_BY[id] || FEST_BY.lyktfest;

// fanorna och husdjuren finns i utseenderutan från början (låsta tills lapparna är klara)
for (const f of FESTS) {
  if (f.id === 'lyktfest') continue;
  const hb = `fest:${f.id}:${f.bannerAt}`, hp = `fest:${f.id}:${f.petAt}`;
  if (!BANNERS.some((b) => b.id === f.banner)) BANNERS.push({ id: f.banner, n: f.bannerName, how: hb });
  if (!PETS.some((p) => p.id === f.pet)) PETS.push({ id: f.pet, n: f.petName, how: hp });
  HOW[hb] = f.how[0]; HOW[hp] = f.how[1];
}

// ---------- datumen ----------
const DATE = /^\d{4}-\d\d-\d\d$/;
const okDate = (s) => typeof s === 'string' && DATE.test(s) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
let server = {};   // id → { start, end } från servern
// [{ id, start, end }] (från /fester eller /handelse). Okända id och trasiga datum hoppas över.
export function setFestList(list) {
  if (!Array.isArray(list)) return;
  for (const x of list) if (x && FEST_BY[x.id] && okDate(x.start) && okDate(x.end) && x.start <= x.end) server[x.id] = { start: x.start, end: x.end };
}
export const clearFestList = () => { server = {}; };
// årets tillfälle av festen: det som pågår eller kommer härnäst (Lyktfesten går över nyår)
export function occurrence(f, day) {
  const y = +day.slice(0, 4), [a, b] = f.md;
  for (const yy of [y - 1, y, y + 1]) { const s = `${yy}-${a}`, e = `${b < a ? yy + 1 : yy}-${b}`; if (e >= day) return { start: s, end: e }; }
  return { start: `${y + 1}-${a}`, end: `${b < a ? y + 2 : y + 1}-${b}` };
}
export function festWindow(f, day) { const s = server[f.id]; return s && s.end >= day ? s : occurrence(f, day); }
// festen som pågår i dag, eller null
export function festOn(day) { for (const f of FESTS) { const w = festWindow(f, day); if (day >= w.start && day <= w.end) return f; } return null; }
// nästa fest som börjar efter i dag (för rutan när ingen fest pågår)
export function festNext(day) { return FESTS.map((f) => ({ f, w: festWindow(f, day) })).filter((x) => x.w.start > day).sort((a, b) => (a.w.start < b.w.start ? -1 : 1))[0] || null; }
