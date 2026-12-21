# Överlämning – Pixel Heroes (21 dec 2026)

## Läget nu
- **Inget arbete pågår.** Inga loopar, vakter eller bakgrundsjobb i sessionen, och inget jobb i grafikkortets kö.
- master = `7c5c017` (chore(release): 1.0.2), pushad till origin. Arbetskatalogen är ren.
- **App Store:** bygge 1.0 (3) är inskickat till App Review 19 dec 13:55, inskick `e2654148`, `AFTER_APPROVAL`.
  Det innehåller alla åtta köp, fem topplistor, 16 prestationer och Lyktfesten som In-App Event. Senaste kända läge är
  WAITING_FOR_REVIEW (19 dec). Läget har inte kollats sedan dess.
- **TestFlight:** 1.0 (3) VALID och IN_BETA_TESTING, Carl INSTALLED.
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
2. **Godkänns inte versionen:** läs Apples avslag, rätta, bygg 1.0 (4) hemma (`ios-linux/`) och skicka in igen utan att fråga.
3. **Carls val på ljudsidan:** https://kingensdator.taildec823.ts.net/rapport/pixel-heroes-ljud/
   Valen kommer via `/api/rapport/val` (slug `pixel-heroes-ljud`). Koda med `ai-ljud/ph_valj.py koda namn=k …` och släpp
   en ny självuppdatering. Tryck på «Ingen passar» betyder att ljudet ska göras om.

## Öppna frågor
- Ska «pixelstilen» betyda Pixel Heroes-stilen i stället för Drömgården-stilen i det här spelet? Carl har inte svarat.
- Kvar i gammal stil: kuriosaföremål, fanor, husdjur, troféer i rutorna och några ikoner.
- Glödgruvorna har ingen egen musik och använder Sotödemarkens spår. Serverns push «En ny värld är öppen» nämner fortfarande Frostfjällen.
- Kända småfel: föremålets namn hamnar bakom «Seger!», och knapptexterna i gillet klipps på sv, de och fi.
- Worktreen `D:\GamesProjects\pixel-heroes-forslag` (forslag/rapport) är ihopslagen och kan städas bort. Har den en
  node_modules-junction, ta bort junctionen först, annars töms huvudrepots node_modules.

## Bevis
- BESLUT.md (alla val och balansprov), BLOCKERAT-A.md (sökorden).
- Apprapporten: https://kingensdator.taildec823.ts.net/rapport/pixel-heroes/
- Proven ligger i `tools/` (stridprov, bestiarieprov, ljud-variant-prov, ljud-strid-prov m.fl.).
