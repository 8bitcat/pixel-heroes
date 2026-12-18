# Överlämning – grenen forslag/rapport (worktree pixel-heroes-forslag), 18 dec 2026

## Läget nu
- **Carls beslut 17 dec: grafiken först.** Bygge 2 (byggrad 157, QUEUED) startas inte förrän Carl säger att grafiken
  räcker. Sessionen «Pixel Heroes» äger master och bygget. Rapportförslagen är pausade.
- Carl underkände första försöket («ser ut som ett barn som pixlat»). Förebilden nu: hans referensbilder och hans egen skiss
  i scratchpad `ref\` (`ref5.png` = huvudstilen, `carl-skiss.png` = hjältarna). Fable (model fable) ritar.
- **Stridsanimationerna (18 dec, Carl: «fixa animationerna»):** koreografin ligger i `playEvents` i `js/strid.js` (`choreo()` väljer
  stil per handling och sätter landningstiderna), alla pixeleffekter, buffauror och genombrottets bild i `js/stridfx.js`,
  hjältarnas nya poser 9–14 (spring, sats, hugg, efterslag, släppt pil) i `js/stridshjalte.js`. Motorn (`js/battle.js`) och
  panelen är orörda. Filmskript och remsor: scratchpad `g6\` (`film.mjs <scen>`). stridprov, guideprov och vagprov går igenom.
- **Längre uppdrag (18 dec, Carl: «5–10 svärmar och en boss i slutet så man får kistan … vila 20–30 s»), 1d32713:**
  `plan()`/`swarms()` i `js/battle.js` (svårighet 1 = 5 svärmar … 5 = 9–10, alltid områdets boss sist, 20 % liv/25 % magi
  tillbaka mellan svärmarna), `REST`/`restSec` i `js/state.js` (vilan i sekunder; `DUR`/`q.min` styr fortfarande guld och xp),
  bosskistan på slagfältet (`drawChest` i `js/strid.js`, alltid ett föremål + 40 % guld). `chestSpr` i art.js är fortfarande
  den gamla enkla kistan. Texten säger fortfarande «På väg hem». vagprov väntar nu upp till 400 s per strid.
- **Träningen hemma (18 dec, Fable), 3f3d1e7 + 5c7e5a6:** `js/traning.js` (platserna Biblioteket/Vapengården/Skjutbanan,
  `CLASS_PLACE`, tid `60 s × (1+0.5×(upplåsning−1)) × (1+rang)`, rang 0–5 på `h.skr`, läget `'train'`), `js/traningsvy.js`
  (bakgrunderna, dockorna och slingan studera → prova → «?» → idé → lyckas). Rangen ger +10 % per steg i striden
  (`rankSkill` i battle.js). Prov: `tools/traningsprov.mjs`. Remsor och klipp: scratchpad `g7\`. Barden tränar i biblioteket
  (egen musiksal = en rad i `PLACES`). Ingen push-notis när träningen är klar med appen stängd.
- **Kartan (18 dec, Fable), 33f1874:** `js/karta.js` målar världskartan och Himlaruinernas sida i stilen, låsta områden
  under formföljande moln, skyltar i nattblå sten. Verktyg `tools/kartbild.mjs`. Svagt: Lanternfalls skylt täcker södra porten.
- **Gillesalen (18 dec, Fable), merge deb7698:** `js/sal.js`, ett långt rum (~4 skärmbredder) som dras i sidled. Det byggda
  syns per nivå, träningsplatserna är valv med levande `drawScene` (tryck = scenen eller platslistan), troféskåp, kuriosahylla
  över dörren. Skadade i sjukstugan, vilande grupper vid spisen/bordet/sängarna. **Träningsplatserna måste byggas**
  (`library`/`weaponyard`/`range`/`workshop`, 200/900/2400 guld, nivå 1 = rang II, 2 = IV, 3 = V). Gamla träningsanimationen är kvar.
  Bilder: scratchpad `g11\`.
- **Resten av gränssnittet (18 dec, Fable), merge a40ffb1:** sten och guld överallt utom salen. Panel/knapp-API i `gfx.js`
  (`panel` kinds, `frame`, `titleTag`, `well`, `tag`, `band`, `plate`) och `ui.js` (`button` kinds `go/gold/wood/on/…`), målade
  ikoner i `js/ikoner.js`, ny kista (`A.chestSpr`, 22×18). Gammal text-färg blir ljus på sten automatiskt; `{ raw: true }` stänger av.
  Kvar i gammal stil: kuriosaföremål, fanor, husdjur, troféer i rutorna och ett tiotal gamla ikoner. Verktyg `tools/uibilder.mjs`,
  `tools/ikonprov.mjs`. Bilder: scratchpad `g12\`.
- **Fyra nya klasser + Skälmens kastknivar (18 dec, Fable), merge 72f5431:** Alkemist (område 1, Alkemistverkstaden),
  Harpunerare (2), Skuggdansare (3, 30 % väj, teleporterar bakom), Armborstskytt (4). Skälmen kastar knivar och tränar på
  Skjutbanan. Områdesrutan visar två klasser där området ger två. stridsim: nya lag 96–100 % på rätt nivå. Bilder: scratchpad `g10\`.
- Proven efter alla tre sammanslagningarna: stridprov, guideprov (99, 39 bilder), traningsprov (en gång ✗ «träningsknappen
  syns i salen», sedan två gånger utan fel: tidskänsligt), i18n-koll 0 fel i 13 språk.
- **Ängsmarken är klar i den nya stilen** och skickad till Carl. Han har inte svarat än.
  - c5f4205: hjältarna efter Carls skiss (`js/form.js`, `js/stridshjalte.js`), 7 klasser, alla poser.
  - 7c73052: Ängsmarkens monster (`js/angsmonster.js`), den målade bakgrunden (`js/angsmark.js`) och bysterna.
  - 2f999ab: stridspanelen längst ner (`drawPanel` i `js/strid.js`): hjältarnas liv/magi/genombrott, en byst för den som
    har turen och kommandona i två kolumner. Scenen fyller allt ovanför.
  - 61479c4: lugnare mark, rättade hjältar och nya hjältestilen i hela spelet (`art.js`, `modals.js`, `screens.js`).
- **De fyra andra områdena är också klara i nya stilen** (Fable): Dystermyren 6951ee6 (`js/myr.js`), Vrakkusten e3be869
  (`js/kust.js`), Sotödemarken a8b1fbe (`js/sot.js`), Himlaruinerna a3b8737 (`js/ruiner.js`); delade hjälpfiler
  `js/land.js` och `js/odjur.js`. Bilder i scratchpad `g5\`. stridprov, guideprov och vagprov gick igenom. Svagast:
  rockan, drakens och måsens vingbilder, irrblosset, gråa skorpionen/magmagolemen mot grå aska.
- Proven gick igenom efter 61479c4: stridprov (en tidsberoende miss av fyra körningar före det), guideprov, vagprov och
  i18n-koll.

## Nästa steg
1. Rätta det Carl säger om salen, gränssnittet och klasserna. Kvar: «Grupper på väg hem» ska säga vila, egen liggpose
   för skadade, kuriosaföremål/fanor/husdjur/troféer och gamla ikoner i stilen, Leviathans vattenpelare.
2. Putsa de svaga figurerna ovan om Carl vill. Den gamla bakgrundskoden (`LAND`, `sky`, `farLayer` …) i `strid.js` och de
   gamla monsterteckningarna i `monster.js` används inte längre och kan tas bort.
3. Kvar att putsa: jägaren med mörkast hy är mörk under hatten, och den gamla `hero`/`mini` i `js/hjaltar.js` används inte
   längre.
4. Kör proven ett i taget, ta bort den här filen, rebasa på master och merga i samförstånd med «Pixel Heroes». Säg sedan
   till att bygge 2 kan starta.
5. De pausade rapportförslagen: a9, s1–s8 och p1–p6. p7 och p8 kräver Carls uttryckliga ja.

## Bevis
- Bilder i scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\460622900288\scratchpad\`: `g4\` (senaste),
  `g3\` (panelen), `g2\` (Fables första runda), `g\` (det underkända försöket).
- `shot.mjs` tar en stillbild av en strid (`node shot.mjs <worktree> <ut> <region> <typer> [b h]`), och `ark.mjs` ritar
  monsterarket.
- Ta bort den här filen före merge till master.
