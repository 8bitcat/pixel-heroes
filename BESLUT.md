# Beslut – Pixel Heroes: Guild Battles (Carl frågas inte – rekommenderat val, en rad per beslut)

**Apple ID 6848614609** («Pixel Heroes: Guild Battles», bundle io.eightbitcat.pixelheroes, App ID 3M424UJ72G, SKU pixelheroes).

## 17 dec
- 2026-12-17 Startsignal från Kontrolltornet (IDE.md). Repot skapades först (1e299f7).
- 2026-12-17 Mappen ligger kvar på D: i stället för C: med junction (rules/appstore.md säger NVMe). VS Code-fönstret och sessionen står i mappen, och Windows låter inte en öppen mapp flyttas. Rekommenderat: flytta när fönstret är stängt (robocopy till C:\GamesProjects\pixel-heroes + mklink /J). Inget annat beror på var den ligger.
- 2026-12-17 Namnet: «Pixel Heroes» var upptaget i App Store Connect («already being used» av ett annat konto). Appen skapades som «Pixel Heroes: Guild Battles», reservnamnet i idén. Ikonnamnet på hemskärmen är «Pixel Heroes».
- 2026-12-17 App ID skapat via ASC API med Push Notifications, In-App Purchase och Game Center. DSA traderAppOverride = false (syns i EU).
- 2026-12-17 Skalet tas från Bramblegate Guild master 96a7a77 (git archive, ingen annans ocommittade ändring): köp (StoreKit 2), notiser, stats8, betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux), ASC-verktyg, 15 språk. Identiteten bytt: bundle, Apple ID, server pixelheroes.8bitcat.io, GitHub 8bitcat/pixel-heroes, statistiknamn och sparnycklar `pixelheroes`.
- 2026-12-17 Egen värld och egna namn i stället för Bramblegates: staden Lanternfall, fem nya områden, nya klasser, uppdrag, monster, föremål och berättelser. Två nästan likadana spel från samma konto riskerar avslag enligt Apples regel 4.3 (spam), och idén vill att Pixel Heroes ska vara ett eget spel.
- 2026-12-17 Striden är turbaserad med en synlig turordning överst. Hjältarna agerar i tur efter fart. Rundbaserad strid (alla väljer, sedan körs rundan) och laddmätare i realtid valdes bort: turordningen är lättast att läsa på en telefon och fungerar när appen stängs mitt i striden (läget sparas).
- 2026-12-17 Gruppen slåss direkt när den skickas ut, och belöningen kommer direkt efter vinsten. Sedan vandrar gruppen hem på en riktig timer (2 min–2 h), och borden räknas som i Bramblegate. Det håller kvar «gruppen är hemma»-notisen, borden och hemvägsrullen utan att motorn räknar fram utgången.
