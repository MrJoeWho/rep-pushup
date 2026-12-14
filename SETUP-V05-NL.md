# REP. V0.5 | Installatie en cloud activeren

## 1. App bijwerken (kan meteen, zonder account)
1. Exporteer in V0.4 een JSON-back-up en bewaar die buiten de app.
2. Pak de ZIP uit. Upload de bestanden in de hoofdmap `rep-v0.5` naar dezelfde GitHub Pages repository en hetzelfde pad als V0.4. De nieuwe bestanden `cloud.mjs`, `cloud-core.mjs`, `cloud-config.mjs` en `sw.js` zijn verplicht. De mappen `backend/` en `tests/` zijn niet nodig op GitHub Pages. Upload nooit geheime configuratie.
3. Wacht tot GitHub Pages klaar is. Sluit REP. en open opnieuw terwijl je online bent. Controleer LAB / 0.5 en de bestaande historie. Soms is een extra heropening nodig. Wis geen websitegegevens en verwijder de app niet.
4. Zolang de cloudconfiguratie leeg is, werkt REP. zoals voorheen. De cloudkaart toont dat cloud nog niet geconfigureerd is. De agenda-reminder blijft beschikbaar.

## 2. Supabase-project (eenmalig)
Maak een project aan via https://supabase.com/dashboard. Kies een EU-regio als je gegevens in de EU wilt opslaan. Gratis beginnen is mogelijk binnen de actuele limieten; gratis projecten kunnen pauzeren en de dienst is niet gegarandeerd kosteloos of altijd beschikbaar. Gebruik een eigen account en project, geen gedeelde database. Bewaar het databasewachtwoord veilig.

- Open SQL Editor. Voer de volledige inhoud van `backend/supabase/migrations/20261210000000_rep_cloud.sql` uit. Dit maakt twee tabellen, RLS en RPC's aan. Er zijn geen publieke leesrechten; ingelogde gebruikers benaderen uitsluitend hun eigen data via de RPC's. Alleen de service role mag de pushwachtrij claimen.
- Authentication > URL Configuration: zet Site URL op de exacte HTTPS-URL van REP. (inclusief repositorypad). Laat e-mail/wachtwoord-authenticatie en e-mailbevestiging aan. Stel indien nodig SMTP in; de standaard e-maildienst kan beperkingen hebben. Voor een kleine privétest kun je ook via Authentication > Users een testaccount maken en publieke registratie uitschakelen. Gebruik een uniek sterk wachtwoord. V0.5 heeft nog geen eigen wachtwoordherstelpagina of accountverwijderingsflow; beheer dat zo nodig via de projectbeheerder. Geen wachtwoorden in de appconfiguratie.
- Haal in de projectinstellingen / Connect de Project URL en de **publishable key** (of legacy **anon** key) op. De service-role/secret key hoort NOOIT in de frontend.

## 3. Synchronisatie inschakelen
Open `cloud-config.mjs` in een teksteditor en vul alleen de openbare gegevens in:

```js
export const cloudConfig={
  url:'https://JOUW-PROJECT.supabase.co',
  key:'sb_publishable_JOUW_OPENBARE_SLEUTEL',
  vapidPublicKey:''
};
```

Upload dit bestand opnieuw naar dezelfde GitHub Pages locatie. Sluit REP. en open online opnieuw. Ga naar Instellingen > Online synchronisatie. Maak een account aan, bevestig je e-mailadres en log in. Tik op Synchronisatie starten. Bij een leeg cloudaccount wordt je bestaande lokale historie geüpload. Bij verschillende bestaande versies krijg je eerst een keuze, inclusief download van beide versies. Er is geen automatische samenvoeging. Kies zorgvuldig; de gekozen versie vervangt de andere. Maak bij voorkeur op beide apparaten een back-up.

Synchronisatie omvat workouts, programma, doelen, adaptieve instelling, naam, motivatiezin, accentkleur, thema, coachkaart, standaard sets/reps/rust, taal en geluidsvoorkeuren. Camera, kalibratie, detectiegevoeligheid, apparaatinstellingen, reminderplanning en inlogtokens blijven buiten de snapshot. Camerabeelden worden nooit naar Supabase gestuurd. De snapshot is maximaal 1 MB aan serverzijde; bij overschrijding blijft lokaal gebruik mogelijk. Dit is synchronisatie van de actuele versie, geen versiehistorie. Bewaar periodiek een JSON-back-up.

De app slaat eerst lokaal op. Bij wijzigingen, terugkeer naar de app, netwerkherstel en ongeveer elke minuut zolang de app zichtbaar is, probeert hij te synchroniseren op veilige schermen. Tijdens workouts en het bewerken van een workout wordt geen remote versie toegepast. Bij offline gebruik blijven wijzigingen lokaal; synchronisatie gebeurt bij opnieuw openen/verbinden. Een gesloten app synchroniseert niet op de achtergrond. Als twee apparaten tegelijk wijzigen, stopt de sync totdat je kiest. Bij uitloggen worden lokale workouts niet gewist; de pushplanning van dit apparaat wordt uitgeschakeld. Uitloggen vereist internet. Gebruik geen gedeeld apparaat voor verschillende accounts zonder eerst lokale gegevens te exporteren en te beheren.

## 4. Echte pushmeldingen activeren (extra eenmalige serverstappen)
De webapp kan zonder server geen betrouwbare dagelijkse meldingen plannen wanneer hij gesloten is. De meegeleverde Supabase Edge Function stuurt Web Push via de standaard browserpushdiensten. iPhone/iPad: iOS/iPadOS 16.4 of hoger, geïnstalleerd op beginscherm, HTTPS, internet en toestemming vereist. Ook Focus/energiebesparing en de pushdienst kunnen bezorging beïnvloeden.

### 4a. Sleutels maken
Gebruik op Windows PowerShell of een andere terminal Node.js (LTS). Voer uit:

```sh
npx web-push generate-vapid-keys --json
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Bewaar de VAPID publicKey, privateKey en de tweede uitvoer (cron-secret) veilig. Zet alleen de publicKey in `cloud-config.mjs` als `vapidPublicKey` en upload dat bestand opnieuw. De privateKey en cron-secret blijven op de server. Gebruik voor VAPID subject een echt contactadres in de vorm `mailto:naam@voorbeeld.nl`. Wijzig de VAPID-sleutels niet zomaar; bestaande abonnementen moeten dan opnieuw worden aangemaakt.

### 4b. Edge Function publiceren
Installeer of gebruik de Supabase CLI via npx. Open een terminal in de uitgepakte map `backend` (daar staat `supabase/config.toml`).

```sh
npx supabase login
npx supabase link --project-ref JOUW_PROJECT_REF
npx supabase functions deploy rep-reminders --no-verify-jwt
```

Voeg in het Supabase Dashboard bij Edge Functions > Secrets deze vier servervariabelen toe (geen quotes rond de waarden):

- `REP_VAPID_PUBLIC`: publicKey
- `REP_VAPID_PRIVATE`: privateKey
- `REP_VAPID_SUBJECT`: mailto: met jouw contactadres
- `REP_CRON_SECRET`: de willekeurige hexwaarde

`SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` worden normaal door de Supabase Edge runtime verstrekt. Controleer dat ze beschikbaar zijn. Zet ze nooit in GitHub of in cloud-config.mjs. De functie accepteert uitsluitend POST met het geheime `x-rep-cron-secret` header; JWT-verificatie is daarom bewust uitgeschakeld voor deze cronfunctie. De functie is niet bedoeld voor rechtstreekse aanroepen vanuit de app.

### 4c. Dagelijkse planning aanzetten
Maak in Supabase Vault twee secrets aan (via Vault in het dashboard of SQL Editor): `rep_project_url` met de Project URL zonder afsluitende slash, en `rep_cron_secret` met exact dezelfde geheime hexwaarde als bij de Edge Function. Als je SQL gebruikt, voer de volgende opdrachten alleen in de private SQL Editor uit en vervang de placeholders; sla de ingevulde versie niet op in GitHub:

```sql
select vault.create_secret('https://JOUW-PROJECT.supabase.co','rep_project_url');
select vault.create_secret('JOUW_GEHEIME_HEXWAARDE','rep_cron_secret');
```

Schakel de extensies pg_cron en pg_net in als dat nog niet gebeurd is (Database > Extensions). Voer daarna `backend/cron.sql` uit in SQL Editor. Dit plant één controle per minuut in UTC; de database rekent het gekozen tijdstip om naar de lokale tijdzone van elk apparaat, inclusief zomer-/wintertijd. De scheduler claimt maximaal 100 meldingen per run, met een venster van tien minuten en maximaal één dagelijkse poging per apparaat. Een testmelding is apart aan te vragen, maximaal eenmaal per minuut. Een mislukte dagelijkse poging wordt niet automatisch opnieuw verstuurd; een volgende dag kan opnieuw worden geprobeerd. Bij een verlopen pushabonnement (404/410) wordt de serverregistratie verwijderd. Een niet-bestaand lokaal tijdstip bij overgang naar zomertijd kan worden overgeslagen. De app toont acceptatie door de pushdienst, niet bewezen bezorging op de telefoon.

## 5. Op de iPhone testen
1. Open de geïnstalleerde REP.-app, log in en ga naar Instellingen > Dagelijkse pushherinnering.
2. Kies een tijd en tik op Meldingen inschakelen / tijd opslaan. Geef toestemming. Als iOS na de toestemming nog geen abonnement aanmaakt, tik opnieuw op dezelfde knop. Controleer ook Instellingen > Meldingen > REP. (indien zichtbaar).
3. Tik op Stuur testmelding. Sluit de app. Binnen ongeveer één minuut zou de cron de test moeten verwerken. Controleer of de melding echt verschijnt en of tikken REP. opent. Kijk bij Controleer status en in de Edge Function-logs als dit niet lukt.
4. Stel een tijd enkele minuten in de toekomst in, sluit REP. en test een echte geplande melding. Verwijder eventueel de oude agenda-reminder om dubbele meldingen te voorkomen. Bij reizen naar een andere tijdzone: sla de pushplanning opnieuw op.
5. Open REP. op een tweede apparaat met dezelfde URL en hetzelfde account. Start sync en kies indien nodig de cloudversie (na lokale back-up). Voeg een workout toe op apparaat A, controleer B. Herhaal met offline wijzigingen en een bewust conflict. Controleer ook dat camera, kalibratie, bestaande geschiedenis en swipebediening nog werken.

## 6. Beheer en kosten
- De cloud is optioneel. Je kunt sync pauzeren en push afzonderlijk uitschakelen. Cloudgegevens verwijderen wist de snapshot en alle pushregistraties van het account, niet de lokale data of het account zelf. Pauzeer sync ook op andere apparaten als je de cloud definitief leeg wilt houden. Een reeds verstuurde push kan nog aankomen.
- Beperk publieke registratie als REP. alleen voor jezelf/vrienden is. De frontend is publiek op GitHub Pages; RLS/RPC's beschermen de data. De browser bewaart de sessie lokaal; deel je apparaat niet met onbevoegden. Er is geen end-to-end-encryptie van de cloudgegevens. Supabase beheert de database; transport via HTTPS.
- Controleer de actuele Supabase-limieten en het aantal Edge Function-aanroepen (cron per minuut is ongeveer 43.200–44.640 runs per maand). Gratis projecten kunnen pauzeren; daardoor kunnen meldingen worden gemist. Voor een publieke lancering zijn extra abuse-limieten, accountbeheer, privacybeleid en beveiligingstests nodig.
- Stop de cron via `select cron.unschedule(jobid) from cron.job where jobname='rep-reminders-every-minute';` als je push niet meer wilt gebruiken.

## Teststatus van deze release
29 Node-tests geslaagd, plus browserfixtures voor bestaande UI, gesimuleerde camera en gesimuleerde cloud-API/pushregistratie. Geen live Supabase-project, SQL-uitvoering, Edge Function-deploy of echte Web Push/iPhone-bezorging getest in de ontwikkelomgeving. De backend moet nog door de eigenaar worden geconfigureerd en de bovenstaande acceptatietest moet slagen. Geen claims over gegarandeerde notificatiebezorging of beschikbaarheid.
