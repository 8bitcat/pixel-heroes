// Stjärnprovet (rapport 19 dec, s202): en färdighet på rang V får en guldstjärna för en extra rulle, +4 % kraft per
// stjärna, högst fem. Provet sätter en hjälte på rang V med extra rullar, öppnar valet av färdighet, trycker på
// «Ge stjärna» med riktiga tryck och kollar att stjärnan sparas, att den extra rullen går åt, att kraften stiger med 4 %
// per stjärna, att knappen försvinner vid fem, att albumet visar stjärnan och att en gammal sparfil (utan h.sks) fungerar.
//   node tools/b3-stjarnprov.mjs [--port 9132] [--lang sv]   → «inga fel» eller en rad per fel, bilder i shots/b3-stjarna-*.png
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(ROOT, 'package.json'))('playwright');
const args = process.argv.slice(2), pi = args.indexOf('--port'), PORT = pi >= 0 ? +args[pi + 1] : 9132, li = args.indexOf('--lang'), LANG = li >= 0 ? args[li + 1] : 'sv';
fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 204, body: '' }));
const pg = await ctx.newPage();
const fel = []; let n = 0;
pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]?.trim()));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${LANG}&notch=1`); await pg.waitForFunction(() => window.__sh?.ready);
const ev = (fn, a) => pg.evaluate(fn, a);
const wait = (ms = 250) => pg.waitForTimeout(ms);
const shot = async (name) => { await wait(350); await pg.screenshot({ path: path.join(ROOT, 'shots', `b3-stjarna-${LANG}-${String(++n).padStart(2, '0')}-${name}.png`) }); };
const koll = (ok, vad) => { console.log(`${ok ? '✓' : '✗'} ${vad}`); if (!ok) fel.push(vad); };
const tap = async (key) => {
  await wait(200);
  const p = await ev((k) => { const { G, V } = window.__sh, r = G.rects[k]; return r ? [(r.x + r.w / 2) * V.S / devicePixelRatio, (r.y + r.h / 2) * V.S / devicePixelRatio] : null; }, key);
  if (!p) { fel.push('ingen knapp: ' + key); console.log('✗ ingen knapp: ' + key); return false; }
  await pg.mouse.click(p[0], p[1]); await wait(250); return true;
};
const clear = () => ev(() => { const R = window.__sh.G.rects; for (const k of Object.keys(R)) if (/^(train|album)/.test(k)) delete R[k]; });

// en magiker med en rullfärdighet (inte den från start) på rang V och tre extra rullar (fyra rullar = tre över)
const ID = await ev(async () => { const R = await import('/js/rullar.js'), D = await import('/js/data.js'); return R.classScrolls('mage').find((id) => R.starUseful(id) && D.SKILLS[id].p); });
console.log('  färdighet:', ID);
const hid = await ev(async (id) => {
  const { S, G, persist } = window.__sh; window.__ru = await import('/js/rullar.js'); window.__bt = await import('/js/battle.js');
  S.seen.guide = 99; S.seen.train = 1; S.stats.quests = 12; S.up.library = 2; S.gold = 5000;
  const h = S.heroes[0]; h.cls = 'mage'; h.lvl = 16; delete h.train; delete h.sks; h.skr = { ...(h.skr || {}), [id]: 5 };
  S.scrolls[id] = 4; persist(); G.queue.length = 0; G.close?.(); G.go('guild'); return h.id;
}, ID);
await wait(400);
koll(await ev((id) => window.__ru.starsOf(window.__sh.S.heroes[0], id) === 0, ID), 'gammal sparfil utan h.sks: 0 stjärnor');
await ev(([hid, id]) => { const { G } = window.__sh; G.queue.length = 0; G.close?.(); G.show('train', { id: hid, sel: id }); }, [hid, ID]); await clear(); await wait(500);
koll(await ev(() => !!window.__sh.G.rects.trainstar), 'valet visar «Ge stjärna» när färdigheten är på rang V och det finns extra rullar');
koll(await ev(() => !window.__sh.G.rects.trainspare), 'ingen «Använd extra rulle» på rang V');
await shot('val-fore');
const sp0 = await ev((id) => window.__ru.spare(id), ID);
await tap('trainstar'); await wait(300);
const [st1, sp1] = await ev((id) => [window.__ru.starsOf(window.__sh.S.heroes[0], id), window.__ru.spare(id)], ID);
koll(st1 === 1 && sp1 === sp0 - 1, `«Ge stjärna» ger en stjärna och tar en extra rulle (stjärnor ${st1}, extra ${sp0}→${sp1})`);
await shot('val-en-stjarna');
await tap('trainstar'); await tap('trainstar');
const [st3, sp3, knapp3] = await ev((id) => [window.__ru.starsOf(window.__sh.S.heroes[0], id), window.__ru.spare(id), !!window.__sh.G.rects.trainstar], ID);
koll(st3 === 3 && sp3 === 0, `tre stjärnor efter tre tryck, inga extra rullar kvar (${st3}, ${sp3})`);
await clear(); await wait(300);
koll(await ev(() => !window.__sh.G.rects.trainstar), 'utan extra rullar finns ingen «Ge stjärna»-knapp');
await shot('val-tre-stjarnor');
// kraften: +4 % per stjärna på rang V (och stjärnorna räknas inte under rang V)
const kraft = await ev(async (id) => {
  const B = window.__bt, D = await import('/js/data.js'), s = D.SKILLS[id], k = (x) => x.p || x.then?.p || 0;
  return { r5: k(B.rankSkill(s, 5, 0)), r5s3: k(B.rankSkill(s, 5, 3)), r5s5: k(B.rankSkill(s, 5, 5)), r5s9: k(B.rankSkill(s, 5, 9)), r4s3: k(B.rankSkill(s, 4, 3)), r4: k(B.rankSkill(s, 4, 0)) };
}, ID);
const nara = (a, b) => Math.abs(a - b) < 1e-6;
koll(nara(kraft.r5s3, kraft.r5 * 1.12) && nara(kraft.r5s5, kraft.r5 * 1.2), `+4 % kraft per stjärna (${kraft.r5.toFixed(3)} → 3: ${kraft.r5s3.toFixed(3)}, 5: ${kraft.r5s5.toFixed(3)})`);
koll(nara(kraft.r5s9, kraft.r5s5), 'högst fem stjärnor räknas');
koll(nara(kraft.r4s3, kraft.r4), 'stjärnor räknas inte under rang V');
// upp till fem: knappen försvinner
await ev((id) => { window.__sh.S.scrolls[id] = 10; }, ID); await clear(); await wait(300);
await tap('trainstar'); await tap('trainstar'); await clear(); await wait(300);
const [st5, sp5] = await ev((id) => [window.__ru.starsOf(window.__sh.S.heroes[0], id), window.__ru.spare(id)], ID);
koll(st5 === 5 && !(await ev(() => !!window.__sh.G.rects.trainstar)), `fem stjärnor är högst: knappen försvinner (${st5}, extra kvar ${sp5})`);
koll(!(await ev((id) => window.__ru.gesStjarna(window.__sh.S.heroes[0], id), ID)) && (await ev((id) => window.__ru.spare(id), ID)) === sp5, 'gesStjarna vid fem stjärnor tar ingen rulle');
await shot('val-fem-stjarnor');
// en färdighet under rang V kan inte få stjärna
koll(!(await ev((id) => { const h = window.__sh.S.heroes[0]; return window.__ru.canStar({ ...h, skr: { ...h.skr, [id]: 4 } }, id); }, ID)), 'rang IV kan inte få stjärna');
// stjärnorna sparas och kommer tillbaka
const sparat = await ev((id) => { const raw = JSON.parse(localStorage.getItem('pixelheroes.save') || '{}'); return (raw.heroes?.[0]?.sks?.[id] | 0) === 5; }, ID);
koll(!!sparat, 'stjärnorna (h.sks) finns i sparfilen');
// albumet visar stjärnan
await ev((id) => { const { G } = window.__sh; G.queue.length = 0; G.close?.(); G.show('album', { sel: id }); }, ID); await clear(); await wait(500);
koll(await ev((id) => !!window.__sh.G.rects['album_' + id] && window.__ru.topStars(id) === 5, ID), 'albumet visar rullen, och topStars ger 5');
await shot('album');
// striden: stridsenheten får stjärnorna
const enh = await ev(async (id) => { const B = window.__bt, { S } = window.__sh, q = S.board?.notes?.[0] || { id: 'b3', qi: 0, kind: 'slime', r: 0, d: 1 }; const b = B.newBattle(q, [S.heroes[0]], null, 0, 7); return b.units[0].sks?.[id] | 0; }, ID);
koll(enh === 5, `stridsenheten får stjärnorna (${enh})`);
await br.close(); srv.close();
if (fel.length) { console.log('\n' + fel.length + ' fel'); process.exit(1); } else console.log('\ninga fel');
