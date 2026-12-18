# Wijs het aan. (wijshetaan.nl)

Campagnesite van het CDA: inwoners wijzen gevaarlijke plekken op provinciale wegen aan voor de Provinciale Statenverkiezingen van 17 maart 2027.

## Installeren

    npm install
    npm run dev

## Data verversen

Het script haalt open data op en zet die om naar kleine bestanden in `public/data/<provincie>/`.

    npm run data                 # alle actieve provincies
    npm run data -- utrecht      # één provincie
    npm run data -- --alles      # alle 12 provincies

Bronnen:

- Provinciale wegen: Nationaal Wegenbestand (NWB), via PDOK OGC API. Filter op veld `wegbehsrt` = `P` (wegbeheerder is een provincie). Rijkswegen (`R`) bewaren we apart, om bij een pin uit te leggen dat die weg niet meedoet. Het script drukt de gevonden beheerders af, controleer die na elke run.
- Grenzen: PDOK Bestuurlijke gebieden (`provinciegebied`, `gemeentegebied`).
- Ongevallen: Rijkswaterstaat BRON, per jaar vanaf `ongevallenVanafJaar` in `config/campagne.json`. Gekoppeld op `WVK_ID`. Downloads worden bewaard in `.data-cache/`.
- Achtergrondkaart: PDOK BRT-achtergrondkaart (grijs), rechtstreeks in de browser.

## Provincie toevoegen

1. Open `config/provincies/<provincie>.json`.
2. Zet `actief` op `true`, vul `intro`, `kandidaten` en `contactpersonen`.
3. Draai `npm run data -- <provincie>`.

Centrale datums en regels staan in `config/campagne.json`.

## Lokale raadsleden

`config/raadsleden/<provincie>.json` bevat per gemeente de lokale CDA'ers met naam, rol en foto. De foto's staan in `public/raadsleden/<provincie>/<gemeente>/`. Bron en aandachtspunten: `docs/raadsleden-check.md`. Werk dit met de hand bij als een fractie verandert.

Tikt iemand een plek aan die niet aan een provinciale weg ligt, dan kan die persoon een melding doen voor de lokale afdeling (`/api/melding`). Die telt niet mee als nominatie. De meldingen staan nu tijdelijk in het geheugen van de server. In stap 4 gaan ze naar het adres in `meldingenNaar` in `config/campagne.json`.
