# Överlämning – Pixel Heroes (22 dec 2026)

## Omritningen 22 dec (läs först)
- Omritningen är klar på grenen `omritning` (pushad). Den är **inte** ihopslagen med master.
- **TestFlight:** 1.0 (4) med omritningen, VALID och IN_BETA_TESTING, Carl INSTALLED (22 dec 15:31). **App Review:** 1.0 (3), WAITING_FOR_REVIEW, kollat 22 dec. Rör inte inskicket.
- **När 1.0 är godkänd:** slå ihop `omritning` med master och släpp som självuppdatering 1.0.3 med `tools/slapp.mjs`.
  Ta nya App Store-bilder i nästa appversion, eftersom kartorna, ikonerna och panelerna har ändrats.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/pixel-heroes-omritning/
  Bilderna tas med `node tools/omritning.mjs efter [regexp]` (72 vyer, en minut) och läggs ihop med `tools/omritning-ark.py`.
- Proven: 22 av 25 går igenom (`utan-nat.mjs` är omskrivet). `kop-prov`, `simprov` och `miljo-prov` är trasiga och var
  det redan på master: de anropar funktioner som inte finns i spelet längre. **Köpen har alltså inget fungerande prov.**
  `spelprov` rapporterar tre saknade ytor (eye0, chest, result_ok), likadant på master.

## Läget nu (22 dec 15:35)
- **Inget arbete pågår.** Inga vakter eller bakgrundsjobb. Byggjobbet job-000406 är klart och stängt i kön.
- Utcheckad gren: `omritning`, pushad och ren. master = `7c5c017` (1.0.2) är orörd.
- **App Store:** 1.0 (3) är inskickat 19 dec 13:55, inskick `e2654148`, `AFTER_APPROVAL`, WAITING_FOR_REVIEW 22 dec 15:34.
  Det innehåller alla åtta köp, fem topplistor, 16 prestationer och Lyktfesten som In-App Event.
- Byggskriptet kan säga STOPP i steg 7/8 fast bygget gick bra: Apple behövde mer än skriptets 25 minuter för 1.0 (4).
  Kör `node asc/asc-testflight.mjs --bundle io.eightbitcat.pixelheroes` innan du bygger om.
- Rad 157 i byggkön (job-000215, pausad) är gammal, från före bygge 2. Starta den inte.
- **Självuppdatering:** 1.0.2 är ute (`version.json`, `app-paket/pixelheroes-1.0.2.zip`). Den innehåller alla AI-ljud,
  som turas om (1.0.1), och ett eget dödsljud per monster (1.0.2).
- **Servern** är driftsatt med `/fester`.

## Klart
- Alla 60 förslag ur apprapporten 19 dec är byggda och ihopslagna på master. Detaljer står i BESLUT.md.
- Ljudgrenen `forslag/rapport` (5239a3e) är ihopslagen med master (9ba68ed).
- Pixel Heroes-stilen är sparad i `D:\GamesProjects\grafikstilar\pixelheroes\`.

## Väntar
1. **På Apple (granskningen av 1.0 (3)).** Tornet väcker när läget ändras. När versionen är godkänd och släppt:
   - kör `node asc/asc-cpp.mjs skapa`. Det kopplar sökorden till de tre anpassade produktsidorna, som Apple vägrade
     före första släppet (409 NO_RELEASED_LOCALIZATION, se BLOCKERAT-A.md). Skicka sedan in sidorna till granskning.
   - starta PPO-testet av ikonerna AppIcon-Rulle och AppIcon-Hjalte.
   - kolla att Lyktfestens In-App Event syns (20/12–10/1).
2. **Godkänns inte versionen:** läs Apples avslag, rätta på grenen `omritning`, bygg 1.0 (5) hemma (`ios-linux/`) och skicka in igen utan att fråga.
3. **Carls val på ljudsidan:** https://kingensdator.taildec823.ts.net/rapport/pixel-heroes-ljud/
   Valen kommer via `/api/rapport/val` (slug `pixel-heroes-ljud`). Koda med `ai-ljud/ph_valj.py koda namn=k …` och släpp
   en ny självuppdatering. Tryck på «Ingen passar» betyder att ljudet ska göras om.

## Öppna frågor
- Ska «pixelstilen» betyda Pixel Heroes-stilen i stället för Drömgården-stilen i det här spelet? Carl har inte svarat.
- Glödgruvorna har ingen egen musik och använder Sotödemarkens spår. Serverns push «En ny värld är öppen» nämner fortfarande Frostfjällen.
- Kända småfel: föremålets namn hamnar bakom «Seger!», och knapptexterna i gillet klipps på sv, de och fi.
- Worktreen `D:\GamesProjects\pixel-heroes-forslag` (forslag/rapport) är ihopslagen och kan städas bort. Har den en
  node_modules-junction, ta bort junctionen först, annars töms huvudrepots node_modules.

## Bevis
- BESLUT.md (alla val och balansprov), BLOCKERAT-A.md (sökorden).
- Apprapporten: https://kingensdator.taildec823.ts.net/rapport/pixel-heroes/
- Proven ligger i `tools/` (stridprov, bestiarieprov, ljud-variant-prov, ljud-strid-prov m.fl.).
