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
