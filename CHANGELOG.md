# Changelog

## 1.0.0 — 2026-12-14
- Friends-tab met vijfde uniform SVG-icoon en bestaande swipebediening.
- Profielen, optionele foto, unieke handle, uitnodigingslink, verzoeken en acceptatie/weigering/verwijdering.
- Opt-in gedeelde totalen, streaks, beste sets en afgeleide mijlpaalbadges.
- Zes klassementen, vijf challengevormen, maximaal tien deelnemers per challenge, voortgang, datumgrenzen en afgeleide resultaten.
- Zevendaagse feed met dagactiviteit, afgeleide mijlpalen en Respect.
- Aanvullende Supabase-migratie met RLS en beperkt toegankelijke RPC; live migratie en rechten nog niet getest.
- Lege nieuwe lokale opslag kan direct cloudhistorie ophalen; onafhankelijke toevoegingen sinds gedeelde basis veilig combineren wanneer tijdstempels uniek zijn. Bij edits/verwijderingen/conflicterende instellingen blijft expliciete keuze.
- Asynchrone cloudconfiguratie, lokale app blijft bruikbaar bij fout; laatst gesynchroniseerd tijdstip bijgehouden.
- Opslag, camera-algoritme, PWA-identiteit behouden; cacheversie verhoogd. VAPID blijft leeg, pushinstelling verborgen.
- 31 geautomatiseerde tests en vier DOM-simulaties geslaagd. Live Supabase, iPhone, serviceworker-deploy en meergebruikersprivacy moeten nog worden gevalideerd.
- Beperkingen: Nederlandse tijdzone voor sociale scores, challenge-uitslagen niet bevroren, geen verificatie van echte push-ups, oudere edits niet altijd herkenbaar, gedeelde badges beperkt tot afgeleide mijlpalen.

# V0.5 – Cloud & reminders
- Optionele Supabase e-mailauthenticatie en offline-first snapshots met revisiecontrole.
- Automatische synchronisatie bij lokale wijzigingen, reconnect en zichtbare app; expliciete conflictafhandeling en export van beide versies.
- Dagelijkse Web Push per apparaat, tijdzone, testmelding, uitschakelen en status. Agenda-alternatief behouden.
- SQL-migratie, Edge Function en cron-configuratie meegeleverd; geen backend gedeployed.
- Geen wijziging in telalgoritme, opslagkey, PWA-ID, bestaande badges of navigatie.
- 29 unit tests en 3 browserfixtures geslaagd; echte Supabase- en iPhone-pushvalidatie open.

# 0.2.0
- Floating glass navigation, safe-area spacing, staggered dashboard animation.
- Weekly activity, calendar, streaks, statistics, editable history, manual entry.
- Structured workouts, rest timer, saved calibration, separate voice and sound.
- JSON backup/restore, recurring calendar reminder export.
- Suspend inference and disable video track during pause/rest; active inference cadence unchanged.
- Retain v0.1 localStorage key and migrate cached camera assets where available.
- Known limitations: calendar reminder import requires user action; no native background notification scheduler; English feedback only; device testing pending.

## 0.2.1
- Swipe rechts naar volgende tab, links naar vorige; bewegende selectie in glassnavigatie.
- Zwevende workoutknop op Home en Training; kalender met dagtotalen; enkelvoud streak.
- Kalibratie met 20 samples, robuuste spreidingscontrole en timeout. Instelbare dieptedrempel, kort detectieverlies opvangen, handmatige correctie.
- Lagere aangevraagde camerafrequentie en adaptief detectie-interval. Geen TrueDepth-toegang.
- Zelfde opslag en PWA-identiteit; nieuwe cacheversie.

## 0.2.2
- Swipe links naar volgende tab, rechts naar vorige, zowel op de navigatiebalk als op het scherm.
- Nieuwe cacheversie; overige functionaliteit en opslag ongewijzigd.

## 0.3.0
- 100-programma met maximale test, vier sets, adaptieve herhalingen en hertest.
- Elf badges uit historische gegevens, records in samenvatting, optionele doelsuggesties.
- Tempovergelijking bij vrije cameratraining, deelbare PNG, programma in back-up.
- Zelfde opslag en teller; nieuwe service-worker cache. Geen native haptiek of pushmeldingen.

## 0.4.0
- Uniforme lokale outline-SVG's voor navigatie, telmodi, streak en 16 unieke badges. Badgedetails met voorwaarden, voortgang en uit historie afgeleide datum; compacte uitklapbare badgegalerij.
- Vijf nieuwe badges. Geen verzonnen oude dagdoelen of trainingstijden.
- Persoonlijke naam/motivatiezin, systeemthema, zes accentpresets en eigen kleur, coachkaart, verminderde animatie, standaard trainingsinstellingen, compact cameravoorbeeld.
- Camera-statuscontrole en instructies; optioneel hergebruik van een uitgeschakelde cameratrack voor maximaal 60 seconden, met zichtbare vrijgaveknop en vrijgave bij achtergrond. Standaard uit.
- Activiteitsaslabels, correcte nulwaarden, volledige 365 dagen; geschiedenis per dag gegroepeerd.
- Back-up v4 met voorkeuren en kalibratie, herstel in één opslagactie. Camera-retentie wordt na import niet automatisch ingeschakeld.
- Counter, detectiemodel, opslagkey, manifest-ID en swipe-richting behouden. Cache vernieuwd, ui.mjs toegevoegd.
- 21 unit tests geslaagd; DOM-smoketest en gesimuleerde camera-lifecycle geslaagd. Echte PWA/Safari-camera, batterij en offline update nog te testen.
