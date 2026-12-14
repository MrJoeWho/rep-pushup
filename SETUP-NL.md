# REP. 1.0 | Installatie en praktijktest

## 1. Back-up
Open REP. op je iPhone en exporteer een lokale back-up via Instellingen. Controleer ook dat je huidige cloudgegevens nog correct zijn. Laat de app op je beginscherm staan; verwijder geen browsergegevens.

## 2. Bestaand Supabase-project uitbreiden
Gebruik hetzelfde project als V0.5. Er is geen nieuw project nodig.

1. Open https://supabase.com/dashboard en kies je REP.-project.
2. Open **SQL Editor > New query**.
3. Open `backend/supabase/migrations/20261214000000_rep_friends.sql` met een teksteditor.
4. Kopieer de volledige inhoud en plak deze in de SQL Editor. Klik **Run**.
5. Een succesvolle uitvoering geeft normaal een melding dat er geen rijen zijn teruggegeven. De migratie is in een transactie geplaatst; bij een SQL-fout hoort de transactie te worden teruggedraaid. Stop bij een fout en bewaar de foutmelding.
6. Controleer in Table Editor dat `rep_profiles`, `rep_friends`, `rep_challenges`, `rep_members` en `rep_respect` naast de bestaande `rep_snapshots` en `rep_push_devices` staan.

De nieuwe migratie is aanvullend. Voer de oude V0.5-migratie niet opnieuw uit. Bestaande snapshots worden niet verwijderd of gemigreerd. RLS is voor alle nieuwe tabellen ingeschakeld; directe toegang voor anon/authenticated is ingetrokken. Een beveiligde RPC beperkt gegevens tot het eigen profiel, vriendschappen en geaccepteerde challenge-deelnemers. De SQL is nog niet op een echte PostgreSQL/Supabase-server gevalideerd. Test eerst met twee privéaccounts.

## 3. Frontend updaten in GitHub
Pak `REP-v1.0.zip` uit. Open de map `rep-v1.0` en upload de bestanden **uit** die map naar de root van dezelfde GitHub Pages-repository:

- index.html, style.css, app.mjs, counter.mjs, progress.mjs, ui.mjs
- cloud.mjs, cloud-core.mjs, cloud-config.mjs, social.mjs
- sw.js, manifest.webmanifest, icon-192.png, icon-512.png, LICENSE-DOWNFACE.txt

Backend, tests en handleidingen hoeven niet op GitHub Pages te worden gehost. De bestaande, eerder aangeleverde publieke Project URL en publishable key zijn al opgenomen in cloud-config.mjs. Als je de projectconfiguratie tussentijds hebt gewijzigd, behoud dan je juiste huidige configuratie. Geen service-role key, secret key of databasewachtwoord uploaden. De VAPID-sleutel is leeg; pushmeldingen zijn bewust buiten scope.

Commit de wijzigingen. Controleer in GitHub Actions dat Pages klaar is met publiceren. Sluit REP. volledig af en open opnieuw. Controleer **LAB / 1.0**. De serviceworker-cacheversie is vernieuwd. De manifestidentiteit en de lokale opslagsleutel blijven hetzelfde. Verwijder de app niet.

## 4. Eerste profiel
Open Friends. Log zo nodig in via Instellingen met je bestaande account en activeer synchronisatie. Kies een unieke gebruikersnaam van 3–24 tekens (kleine letters, cijfers en underscore) en een profielnaam. Voeg optioneel een profielfoto toe. Kies bewust of je statistieken met geaccepteerde vrienden en challenge-deelnemers deelt. Standaard staan gedeelde statistieken uit. De foto is zichtbaar voor geaccepteerde vrienden; het profiel is via de exacte gebruikersnaam te vinden. Gebruik geen persoonlijke informatie in de gebruikersnaam als je dat niet wilt.

## 5. Tweede testaccount (of een vriend)
Als publieke registratie in Supabase uitstaat, laat dit voorlopig zo. Ga in Supabase naar Authentication > Users > Add user en maak een nieuw testaccount aan, met Auto Confirm indien beschikbaar. Gebruik een eigen e-mailadres en uniek wachtwoord voor iedere persoon; deel geen inloggegevens. Voor een echte vriend kun je later de registratie met e-mailbevestiging zorgvuldig configureren.

Gebruik voor de test een apart browserprofiel, privévenster of ander apparaat, niet hetzelfde REP.-profiel waarin jouw persoonlijke workouts lokaal opgeslagen zijn. Uitloggen verwijdert lokale workouts niet. Zo voorkom je dat je ze per ongeluk aan een ander account koppelt. Maak in het tweede account een eigen REP.-profiel, schakel synchronisatie in en registreer een paar echte testworkouts. Zet statistieken delen aan als je aan de competitie wilt deelnemen.

## 6. Sociale functies testen
1. Stuur vanuit Friends een verzoek via de gebruikersnaam of kopieer een uitnodigingslink. Een link opent de website en vult de gebruikersnaam in; de ontvanger moet een account hebben en zelf het verzoek versturen.
2. Accepteer in het andere account. Vernieuw Friends op beide apparaten.
3. Controleer Vandaag, Week, Maand, All-time, Streak en Beste set. De gegevens zijn afkomstig uit de laatst gesynchroniseerde snapshots, dus gebruik indien nodig Nu synchroniseren en Vernieuwen.
4. Open het vriendenprofiel: totaal, huidige streak, beste set en afgeleide mijlpaalbadges. De persoonlijke, volledige badgecollectie blijft in Stats.
5. Geef Respect aan een dagactiviteit van je vriend. Controleer na vernieuwen de teller ontvangen Respect in het andere account.
6. Maak een challenge (maximaal negen vrienden plus jijzelf), kies type, duur, optioneel doel en of handmatige/aangepaste workouts meetellen. Accepteer vanuit het andere account. Train, synchroniseer en vernieuw beide schermen.
7. Test privacy door statistieken delen bij een vriend uit te schakelen. De ander mag de gedeelde scores en feed van dat profiel daarna niet meer zien. Test ook verzoek weigeren/verwijderen en challenge verlaten.
8. Controleer lokaal trainen zonder internet en maak opnieuw verbinding. Een nieuw, leeg lokaal profiel hoort bij eerste synchronisatie de gevulde cloudversie op te halen. Bij twee onafhankelijke toevoegingen sinds een gemeenschappelijke back-up kan REP. veilig samenvoegen, mits iedere workout een unieke geldige tijdstempel heeft. Bij edits, verwijderingen, ontbrekende identificatie of tegenstrijdige instellingen blijft de expliciete conflictkeuze bestaan. Maak bij twijfel eerst beide back-ups.

## 7. Competitieregels en grenzen
- Nederlandse tijd (Europe/Amsterdam) bepaalt dag-, week- en maandgrenzen; week start maandag.
- Een challenge begint op de huidige kalenderdag, inclusief eerder op die dag geregistreerde workouts. De einddatum is inclusief.
- Meeste push-ups: totaal binnen de periode. Gezamenlijk: som. Race: eerste geregistreerde tijdstempel waarop doel werd bereikt. Dagelijks: aantal dagen met het ingestelde minimum. Streak: langste aaneengesloten reeks binnen de periode.
- Met handmatige invoer uit tellen uitsluitend camera/aanraking mee en worden vanaf 1.0 gemarkeerde edits uitgesloten. Oudere edits zonder markering kunnen niet altijd worden herkend. Demo telt nooit mee. Registraties en tijdstempels zijn niet onafhankelijk geverifieerd.
- Challenge-uitkomsten worden berekend uit de huidige gesynchroniseerde geschiedenis; ze worden nog niet permanent bevroren. Latere edits, synchronisatie, vertrek of gewijzigde privacy kunnen de uitkomst veranderen. Een deelnemer die scores privé maakt verschijnt zonder score. Verwijderde vrienden kunnen nog in eerder geaccepteerde challenges zitten totdat ze die verlaten.
- Feed: dagtotalen, afgeleide mijlpalen, record- en streakmomenten van de laatste zeven dagen. Respect is een eenvoudige waardering per vriend per dag, geen notificatie of chat.
- Geen pushconfiguratie, publieke accountdirectory, uitgebreide moderatie, accountverwijderingsflow of wachtwoordherstelpagina. Verwijderen van sociaal profiel is wel mogelijk; het verwijdert niet je account en private trainingen.
- Gratis hosting blijft afhankelijk van actuele limieten en beschikbaarheid. Sociale functies vereisen internet en Supabase; lokaal trainen blijft onafhankelijk.

## 8. Teststatus en terug naar V0.5
31 geautomatiseerde JavaScript-tests zijn geslaagd, plus vier browser-DOM-simulaties voor de bestaande UI, cloud, camera en Friends. De testomgeving blokkeerde een volledige localhost-navigatie; daarom zijn de browsercontroles met geïnjecteerde HTML/JS en gesimuleerde Supabase-respons uitgevoerd. SQL is niet live uitgevoerd, echte iPhone-camera, serviceworker-update, live RLS, cloud- en multiplayergedrag van 1.0 moeten in de praktijk nog worden getest.

Bij een probleem kun je de vorige V0.5-frontend terugplaatsen met de oorspronkelijke werkende cloud-config.mjs. Maak eerst een back-up. De nieuwe database-tabellen zijn aanvullend; verwijder de bestaande snapshots niet. Gebruik geen reset of delete-opdrachten als rollback.
