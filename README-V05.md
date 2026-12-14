# REP. V0.5

**Begin bij [SETUP-NL.md](SETUP-NL.md)** voor de update en eenmalige Supabase-configuratie. V0.5 behoudt de lokale opslagkey, het manifest-ID en het telalgoritme. De cloud is standaard uit totdat je eigen openbare configuratie is ingevuld.

## Historische release-instructies

# REP. v0.2

Update the existing GitHub Pages repository with all files in this folder, at the same paths as v0.1. Do not delete the installed app or browser data. The storage key `rep-lab-01` is unchanged. Keep the same URL/origin and PWA manifest ID. Close and reopen the installed app after deployment; verify LAB / 0.2 and your existing workout. If still on 0.1, open the URL online and reopen again. Do not clear website data.

Backups: Settings > Back-up exporteren saves JSON. Restore replaces existing workouts after confirmation. Store the file somewhere safe. The first release did not have export, so do not uninstall it before updating.

Reminders: choose a time and export the ICS file. Import it into an iPhone calendar that supports recurring events and alerts. Verify recurrence and alert in Calendar. Delete the old recurring event before importing a changed time. No push server or native scheduler is included.

Camera: HTTPS required. Existing MediaPipe model and counting algorithm retained. First use may require internet. Recalibrate when phone placement changes. Camera track disabled and inference skipped during rest/pause; actual energy savings require device measurement. Face scale cannot prove correct body posture.

Tests: `node --test tests/counter.test.mjs`; `node --check app.mjs`; `node --check sw.js`. Test on iPhone: existing 10 reps retained; camera 10 reps; 2 sets of 5 with rest; pause/resume; manual add/edit/delete; calendar and streak; backup/restore; reminder import; airplane mode after camera model cached. English setting affects spoken feedback only.

Downface attribution: LICENSE-DOWNFACE.txt. No backend. Data remains local.

## Update 0.2.2
Exporteer eerst een back-up in Instellingen. Overschrijf de bestanden in dezelfde GitHub Pages repository en op hetzelfde pad. Sluit de app en open opnieuw tot LAB / 0.2.2 zichtbaar is. Kies bij Training opnieuw kalibreren om de nieuwe meting te gebruiken. Swipe links voor volgende tab en rechts voor vorige; werkt niet tijdens workouts of in invoervelden. Bij een gemiste rep kun je + Gemiste push-up gebruiken. Normaal is standaard; Soepel kan ondiepe bewegingen eerder accepteren. Korte detectiegaten worden maximaal 350 ms overbrugd, alleen waargenomen diepte telt. Geen automatische aanpassing van opgeslagen diepte tijdens een workout. Test op iPhone noodzakelijk; batterijwinst niet gemeten. Dagelijkse reminders blijven via agenda-import.

## V0.3
Upload alle bestanden inclusief progress.mjs en sw.js naar dezelfde GitHub Pages locatie. Exporteer eerst een back-up. Kies Training > Start fitheidstest, selecteer camera of aanraking en start de workout. Stop en bewaar na één set. Het programma stelt vier sets voor, met 90 seconden rust en drie niet-opeenvolgende trainingsdagen per week. Hertest periodiek zelf. Geen gegarandeerde termijn naar 100. Badges worden opnieuw berekend uit de geschiedenis. Tempovergelijking is geen medische vermoeidheidsmeting. Test op iPhone nog nodig. Tests: node --test tests/*.mjs.

## V0.4 – personalisatie en visuele verfijning
Upload alle bestanden, inclusief het nieuwe `ui.mjs` en `sw.js`, naar dezelfde bestaande GitHub Pages locatie. Exporteer eerst een back-up. Verwijder de geïnstalleerde app of websitegegevens niet. Controleer LAB / 0.4 na het opnieuw openen. De opslagkey `rep-lab-01`, manifest-ID en het telalgoritme zijn ongewijzigd.

- Alle navigatie-, telmodus- en badge-iconen zijn lokale SVG's met hetzelfde raster en dezelfde lijndikte. Geen iconfont of externe iconenservice nodig. De badges staan na de statistieken en activiteit, standaard vier zichtbaar. Tik op Alle 16 badges bekijken of op een badge voor details.
- Vijf extra badges: Personal Best, Double Trouble, Early Bird, Night Owl en Comeback. Datums worden berekend uit de huidige geschiedenis en kunnen wijzigen bij het aanpassen of verwijderen van workouts. Early Bird en Night Owl gebruiken de lokale opslagtijd van een echte workout; oude gegevens zonder geldige tijd worden niet geraden. Double Trouble vereist een vastgelegd dagdoel (vanaf V0.4).
- Instellingen: naam, motivatiezin, systeem/donker/licht, zes accentpresets of eigen kleur, coachkaart tonen, minder animaties, standaard telmodus/sets/herhalingen/rust, compact cameravoorbeeld. De volledige interface blijft Nederlands; de taalkeuze betreft gesproken feedback.
- Activiteitsgrafiek met aslabels, correcte nulwaarden en alle 365 dagen. Geschiedenis gegroepeerd per dag met dagtotaal en, indien bekend, tijd en duur.
- Back-ups bevatten de nieuwe voorkeuren, kalibratie en programmavoortgang. Bij herstel wordt de optie Camera kort onthouden uit privacyoverwegingen uitgeschakeld; zet die desgewenst opnieuw aan.

### Camera-toestemming
Instellingen > Camera & privacy > Controleer cameratoegang toont de door de browser gerapporteerde status indien ondersteund. Een statuscheck vraagt zelf geen camera aan. Safari/iOS bepaalt of een toestemming bewaard blijft. Open dezelfde website in Safari en controleer de camera-instelling voor die website (indien beschikbaar). De PWA kan een afzonderlijke toestemming blijven vragen.

Optioneel: Camera kort onthouden. Standaard uit. Na een opgeslagen of beëindigde cameraworkout blijft de bestaande track maximaal 60 seconden beschikbaar, met de track uitgeschakeld en detectie gestopt. Een volgende workout binnen die tijd kan de track hergebruiken zonder nieuwe getUserMedia-aanroep. De track wordt gestopt bij de timeout, verlaten/achtergrond van de app, expliciet vrijgeven, of wanneer een andere telmodus wordt gestart. De iOS-camera-indicator kan nog zichtbaar blijven zolang de track bestaat. De functie garandeert geen blijvende toestemming en batterijwinst is niet gemeten. Bij uitgeschakelde optie wordt de camera zoals voorheen direct gestopt.

### Testen
`node --test tests/*.mjs` (21 tests); `node --check app.mjs`; `node --check sw.js`. Optionele browserfixtures in tests/browser_smoke.py en tests/camera_smoke.py (Python Playwright + Chromium). Deze laden de HTML/CSS/JS lokaal in een testdocument, met gesimuleerde opslag; de camera-smoke-test gebruikt een canvasstream en een dummy detectiemodel. De echte HTTPS-navigatie werd in de ontwikkelomgeving geblokkeerd. Test daarom op iPhone: update met bestaande historie, badge-details, kleur/thema, camera-toestemming, twee opeenvolgende cameraworkouts met Camera kort onthouden, timeout, vrijgeven, achtergrond, offline gebruik, swipe, sets/rust en backup/restore. Native cameratoegang, daadwerkelijke toestemming en service-worker-update zijn nog niet end-to-end geverifieerd.
