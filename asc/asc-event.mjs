// Lyktfesten som In-App Event (rapporten p207) via App Store Connect API. Texter, datum och bilder står i
// asc/event-texter.json (bilderna ritas av tools/ikon-event.mjs). Datumen är desamma som serverns /handelse.
// Skickar aldrig något till granskning: eventet ligger som utkast och skickas in med appversionen (eller på egen hand
// efter godkännandet) av den som skickar in.
//   node asc/asc-event.mjs koll     vilka event som finns, språk och bilder
//   node asc/asc-event.mjs skapa    skapa eventet om det saknas och fyll i texter och bilder på alla språk
//   node asc/asc-event.mjs iinskick lägg eventet i utkastet till inskick (READY_FOR_REVIEW), så att det följer med när
//                                   asc-app.mjs skicka skickar in versionen (skickar själv ingenting)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url)), ROT = path.join(HAR, '..');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const BUNDLE = 'io.eightbitcat.pixelheroes';
const cmd = process.argv[2] || 'koll';
const T = JSON.parse(fs.readFileSync(path.join(HAR, 'event-texter.json'), 'utf8'));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000), h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  for (let f = 1; ; f++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
    if (r.status >= 500 && f < 4) { await new Promise((ok) => setTimeout(ok, f * 4000)); continue; }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.replace(/\s+/g, ' ').slice(0, 900)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let n = p; while (n) { const j = await call('GET', n); out.push(...(j.data || [])); n = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });
async function appen() { const j = await call('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`); return j.data.find((a) => a.attributes.bundleId === BUNDLE); }
const eventen = (app) => alla(`/v1/apps/${app.id}/appEvents?limit=50`);
const lokaler = (ev) => alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
const bilderAv = (l) => alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots`).catch(() => []);

// länderna där appen säljs (Kina är avstängd)
async function lander(app) {
  const av = await call('GET', `/v1/apps/${app.id}/appAvailabilityV2`);
  const ta = await alla(`/v2/appAvailabilities/${av.data.id}/territoryAvailabilities?limit=200&include=territory`);
  return ta.filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id).filter(Boolean);
}

async function koll() {
  const app = await appen();
  const evs = await eventen(app);
  if (!evs.length) console.log('inga event');
  for (const ev of evs) {
    const a = ev.attributes;
    console.log(`${a.referenceName} (${ev.id}) läge=${a.eventState} märke=${a.badge} ${JSON.stringify((a.territorySchedules || []).map((s) => [s.territories?.length, s.publishStart, s.eventStart, s.eventEnd]))}`);
    for (const l of await lokaler(ev)) {
      const b = (await bilderAv(l)).map((x) => `${x.attributes.appEventAssetType}:${x.attributes.assetDeliveryState?.state || '?'}`).join(' ');
      console.log(`  ${l.attributes.locale}: «${l.attributes.name}» · «${l.attributes.shortDescription}» ${b}`);
    }
  }
}

async function ladda(l, typ, fil) {
  const buf = fs.readFileSync(path.join(ROT, fil)), namn = path.basename(fil);
  const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileSize: buf.length, fileName: namn, appEventAssetType: typ }, relationships: { appEventLocalization: rel('appEventLocalizations', l.id) } } })).data;
  for (const op of res.attributes.uploadOperations || []) {
    const headers = {}; for (const h of op.requestHeaders || []) headers[h.name] = h.value;
    const r = await fetch(op.url, { method: op.method, headers, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!r.ok) throw new Error(`uppladdning ${namn} → ${r.status}`);
  }
  await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
}

async function skapa() {
  const app = await appen();
  let ev = (await eventen(app)).find((e) => e.attributes.referenceName === T.referenceName);
  const schema = [{ territories: (await lander(app)).map((id) => ({ type: 'territories', id })), publishStart: T.start, eventStart: T.start, eventEnd: T.slut }];
  const attr = { referenceName: T.referenceName, badge: T.badge, purpose: T.purpose, priority: T.priority, purchaseRequirement: T.purchaseRequirement, primaryLocale: T.primaryLocale };
  if (!ev) {
    try { ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: { ...attr, territorySchedules: schema.map((s) => ({ ...s, territories: s.territories.map((t) => t.id) })) }, relationships: { app: rel('apps', app.id) } } })).data; }
    catch (e) {
      if (e.status !== 409 && e.status !== 422) throw e;
      console.log(`  (första försöket: ${e.message.slice(0, 600)})`);
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attr, relationships: { app: rel('apps', app.id) } } })).data;
      try { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: { territorySchedules: schema.map((s) => ({ ...s, territories: s.territories.map((t) => t.id) })) } } }); }
      catch (e2) { console.log(`  ✗ datumen gick inte: ${e2.message.slice(0, 400)}`); }
    }
    console.log(`+ ${T.referenceName} (${ev.id}), ${schema[0].territories.length} länder, ${T.start} – ${T.slut}`);
  } else console.log(`= ${T.referenceName} (${ev.id}) läge=${ev.attributes.eventState}`);
  const lok = await lokaler(ev);
  for (const [locale, [name, shortDescription, longDescription]] of Object.entries(T.texter)) {
    let l = lok.find((x) => x.attributes.locale === locale);
    const a = { name, shortDescription, longDescription };
    if (!l) l = (await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, ...a }, relationships: { appEvent: rel('appEvents', ev.id) } } })).data;
    else if (Object.entries(a).some(([k, v]) => l.attributes[k] !== v)) await call('PATCH', `/v1/appEventLocalizations/${l.id}`, { data: { type: 'appEventLocalizations', id: l.id, attributes: a } });
    const har = (await bilderAv(l)).map((x) => x.attributes.appEventAssetType);
    const nya = [];
    for (const [typ, fil] of Object.entries(T.bilder)) if (!har.includes(typ)) { await ladda(l, typ, fil); nya.push(typ); }
    console.log(`  ${locale}: «${name}»${nya.length ? ` + ${nya.join(', ')}` : ''}`);
  }
}

async function iinskick() {
  const app = await appen();
  const ev = (await eventen(app)).find((e) => ['DRAFT', 'READY_FOR_REVIEW', 'REJECTED'].includes(e.attributes.eventState));
  if (!ev) { console.log('inget event i utkast att lägga i inskicket'); return; }
  if (!ev.attributes.deepLink) {   // Apple kräver en djuplänk för att eventet ska kunna granskas; schemat pixelheroes:// öppnar spelet
    await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: { deepLink: 'pixelheroes://lyktfest' } } });
    console.log('✓ djuplänk pixelheroes://lyktfest');
  }
  const rss = await alla(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&limit=50`);
  let rs = rss.find((r) => r.attributes.state === 'READY_FOR_REVIEW');
  rs ||= (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', app.id) } } })).data;
  const items = await alla(`/v1/reviewSubmissions/${rs.id}/items?include=appEvent&limit=50`);
  if (items.some((i) => i.relationships?.appEvent?.data?.id === ev.id)) { console.log(`✓ ${ev.attributes.referenceName} redan i utkastet ${rs.id.slice(0, 8)}`); return; }
  await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), appEvent: rel('appEvents', ev.id) } } });
  console.log(`✓ ${ev.attributes.referenceName} i utkastet ${rs.id.slice(0, 8)} – följer med när versionen skickas in`);
}
if (cmd === 'skapa') await skapa(); else if (cmd === 'iinskick') await iinskick(); else await koll();
