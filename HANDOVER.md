# Överlämning – grenen forslag/rapport (worktree pixel-heroes-forslag), 17 dec 2026 kväll

## Läget nu
- **Carls beslut 17 dec: grafiken först.** Bygge 2 (byggrad 157, QUEUED) startas inte förrän Carl säger att grafiken
  räcker. Sessionen «Pixel Heroes» äger master och bygget. Rapportförslagen är pausade.
- Carl underkände första försöket («ser ut som ett barn som pixlat»). Förebilden nu: hans referensbilder och hans egen skiss
  i scratchpad `ref\` (`ref5.png` = huvudstilen, `carl-skiss.png` = hjältarna). Fable (model fable) ritar.
- **Stridsanimationerna (18 dec, Carl: «fixa animationerna»):** koreografin ligger i `playEvents` i `js/strid.js` (`choreo()` väljer
  stil per handling och sätter landningstiderna), alla pixeleffekter, buffauror och genombrottets bild i `js/stridfx.js`,
  hjältarnas nya poser 9–14 (spring, sats, hugg, efterslag, släppt pil) i `js/stridshjalte.js`. Motorn (`js/battle.js`) och
  panelen är orörda. Filmskript och remsor: scratchpad `g6\` (`film.mjs <scen>`). stridprov, guideprov och vagprov går igenom.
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
1. Rätta det Carl säger om Ängsmarken.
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
