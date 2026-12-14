# REP. | 1.0 — Friends & Competition

Offline-first push-up PWA, gebaseerd op de werkende REP. 0.5. De camera, teller, persoonlijke dashboards en opslagstructuur blijven behouden. Nieuw: Friends, profielen, challenges, klassementen, dagelijkse sociale feed en Respect. Pushnotificaties zijn niet geactiveerd.

**Installatie:** lees `SETUP-NL.md`. Bestaand Supabase-project eerst uitbreiden met `backend/supabase/migrations/20261214000000_rep_friends.sql`, daarna frontend updaten. De juiste publieke configuratie is meegenomen. Geen nieuwe Supabase-instantie vereist.

## Techniek
- HTML/CSS/ES-modules, MediaPipe-camera, serviceworker, lokale opslag onder `rep-lab-01`.
- `cloud-core.mjs`: validatie, conservatieve samenvoeging van onafhankelijk toegevoegde workouts op basis van tijdstempels; expliciete conflicten bij twijfel.
- `cloud.mjs`: bestaande Supabase Auth/snapshot-RPC's, sociale RPC, tijdstempel laatste sync, afhandeling van cloudconfiguratiefouten zonder blokkeren van de lokale app.
- `social.mjs`: veilige DOM-opbouw (tekst, geen onbetrouwbare HTML), profiel met optionele gecomprimeerde foto, geaccepteerde vrienden, zes klassementen, vijf challengevormen, dagfeed, Respect en privacy.
- Nieuwe SQL-tabellen en RPC's zijn aanvullend, bestaande snapshot-schema blijft intact. Geen publieke directe tabeltoegang; profielstatistieken opt-in. SQL niet live gevalideerd.

## Testen
`node --test tests/*.test.mjs` (31 tests). Browser-DOM-simulaties (Python Playwright + Chromium): `python tests/browser_smoke.py`, `python tests/cloud_smoke.py`, `python tests/camera_smoke.py`, `python tests/social_smoke.py`. Alle vier geslaagd in de ontwikkelomgeving. Geen echte Supabase-aanroepen in deze tests; een live browser/PWA-navigatie was geblokkeerd. Zie installatiehandleiding voor praktijktest, privacygrenzen en competitieregels.

Oudere V0.5-documentatie staat in `README-V05.md` en `SETUP-V05-NL.md`. De Downface-licentievermelding is behouden.
