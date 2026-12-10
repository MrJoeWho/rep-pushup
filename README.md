# REP. Push-up Lab | V0.1

Technisch prototype voor iPhone Safari en PWA. Werknaam REP.; geen definitieve branding. Nederlands, met enkele Engelse sportlabels.

## Starten op iPhone (GitHub Pages)
1. Maak op GitHub een nieuwe **publieke** repository aan, bijvoorbeeld `rep-pushup` (geen persoonlijke data uploaden).
2. Pak de ZIP uit en upload alle bestanden en mappen uit de map `rep-v0.1` naar de root van de repository. Zorg dat `index.html` direct in de root staat, niet in een submap.
3. Ga naar Settings > Pages. Kies Deploy from a branch, branch `main`, map `/ (root)`, Save.
4. Open de URL die GitHub Pages toont in Safari op de iPhone. Gebruik de HTTPS-URL, niet een GitHub-broncodepagina.
5. Tik op Deel > Zet op beginscherm. Open daarna de geïnstalleerde webapp. Geef toegang tot de camera als daarom wordt gevraagd.
6. Gebruik Camera voor de eerste echte proef, of Aanraking/Demo om eerst de interface uit te proberen.

GitHub Pages is gratis voor publieke repositories. Een publieke repository en website zijn openbaar; lokaal opgeslagen workouts worden niet geüpload. De repository is nog niet aangemaakt of gepubliceerd. Gebruik eventueel eigen HTTPS-hosting. Er is geen buildstap of npm-installatie nodig voor deze versie.

## Lokaal op computer
Met Python 3, open een terminal in deze map: `python -m http.server 8000`. Open `http://localhost:8000` in de browser. Een gewoon lokaal IP-adres op je iPhone via HTTP is meestal geen veilige context voor de camera. Gebruik voor de iPhone HTTPS.

## Camera kalibreren
- Leg je telefoon stabiel op de vloer, selfiecamera naar boven. Zorg voor licht en voldoende ruimte om je gezicht volledig in beeld te houden. Gebruik geen neuscontact met de camera tijdens cameramodus.
- Houd je bovenste positie vast, start de meting en blijf kort stil. Herhaal voor je normale onderste positie. De app verzamelt 12 geldige frames per positie; te veel beweging of te weinig verschil leidt tot een nieuwe meting.
- Keer terug naar boven. Een herhaling telt pas na afdalen en weer omhoog komen. Onvoldoende diepte wordt apart gemeld indien de beweging de minimale drempel passeert. Een zeer kleine beweging wordt genegeerd. De teller schat afstand uit gezichtskenmerken; hij meet geen centimeters en kan geen correcte houding of opzettelijke hoofdbewegingen betrouwbaar onderscheiden.
- Bij verlies van het gezicht wordt de huidige cyclus afgebroken. Hervat bovenaan. Pauzeren telt niet door. Bij aanraking is halve-detectie niet beschikbaar; één tik per rep met 400 ms blokkering.
- Gesproken feedback vraagt browserondersteuning; de audio-piep is een aanvullende fallback, geen garantie op iOS.

## Testprotocol voor iPhone
- 10 normale volledige push-ups: doel exact 10.
- 50 volledige herhalingen: doel minimaal 49.
- 10 bewust halve bewegingen: doel 0 volledige; grotere gedeeltelijke bewegingen apart geteld.
- Kleine hoofdbewegingen zonder push-up: doel 0; controleer feitelijke foutpositieven.
- Onderbreek zicht, pauzeer en hervat; geen phantom rep.
- 10 neustikken: 10, test ook dubbel-tikken en pauze.
- Controleer Nederlandse stem, geluid, scherm wakker, animaties en opslag na heropenen.
- Open de app online en wacht op service worker. Start camera online om model te laden. Sluit/heropen en test vliegtuigmodus afzonderlijk voor aanraking en camera. De service worker probeert modelbestanden te cachen, maar dit is niet op iOS geverifieerd; iOS kan opslag opruimen.
- Rapporteer per test werkelijk aantal, geregistreerde aantal, halve aantal, lichtomstandigheden, iOS-versie, en eventuele foutmelding.

## Architectuur en bekende beperkingen
Deze eerste release gebruikt vanilla ES modules, CSS en localStorage om zonder buildomgeving te kunnen testen. React/TypeScript, Tailwind en IndexedDB staan nog op de roadmap; er is geen backend. Alle video-inferentie is lokaal, maar MediaPipe 0.10.14 (jsDelivr) en het Face Landmarker-model (Google Storage) worden bij eerste cameragebruik gedownload; deze bestanden zijn niet opgenomen in ZIP. Offline camera na caching is nog niet bewezen. De modelservice is gebaseerd op de officiële API: https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker . De eerste versie gebruikt CPU-inferentie met maximaal 20 updates/seconde; prestaties en animatie-framerate zijn niet gemeten op iPhone. Browser-opslag is niet duurzaam gegarandeerd. Demo telt niet mee in echte data. Geen synchronisatie, trainingsprogramma's, instelbare sets, rusttimer of sociale competitie in deze release. Dagdoel van 100 is een tijdelijke ontwerpkeuze, niet een trainingsadvies.

Downface: inspiratie uit `lib/features/workout/rep_counter.dart`: fasewisseling, drempels en minimale herhalingsduur. De webcounter gebruikt een eigen genormaliseerde schaal, expliciete top/bodem-kalibratie, smoothing en gedeeltelijke rep-classificatie in plaats van de oorspronkelijke metrische adaptieve baseline. Vermoeidheidsdetectie is niet geïmplementeerd. Zie LICENSE-DOWNFACE.txt. Origineel logo en merknaam niet gebruikt.

## Tests
`node --test tests/counter.test.mjs` (Node 18+). Acht synthetische tests geslaagd; geen live cameravalidatie. Browser end-to-end testen geblokkeerd door ontwikkelomgeving. JavaScript-syntaxis gecontroleerd met `node --check`.
