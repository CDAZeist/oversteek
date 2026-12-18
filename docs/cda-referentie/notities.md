# CDA-huisstijl: notities (bron: www.cda.nl, 18 december 2026)

Referentiemateriaal in deze map:

- `home.html`, `lid-worden.html`, `nieuws.html`, `thema-bloeiende-regios.html`: de HTML van de pagina's.
- `app.css` (Tailwind-build) en `formie-theme.css` (formulieren): de stylesheets.
- `home-1280.png`, `home-375.png`, `lid-worden-375.png`: schermafbeeldingen van de volledige pagina, gemaakt met Chrome. Op de schermafbeeldingen staat de cookiebanner open.
- `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon-180x180.png`: de iconen.
- Het logo staat in `public/cda-logo.svg`. Het komt uit het inline-svg-element in de header: een groene cirkel met witte "CDA"-letters, viewBox 64×64.

## Kleuren

De kleuren staan in `app.css` als CSS-variabelen in `:root`, in RGB-notatie. Tailwind gebruikt ze via `rgb(var(--color-…))`.

| Rol | Variabele | Hex | Gebruik |
|---|---|---|---|
| **CDA-groen** (primary) | `--color-green` 44 200 77 | `#2CC84D` | Logo-cirkel, primaire knop (bijv. "Doe mee!", "Steun ons en doneer!"), **de punt achter koppen**, even regels van gestapelde labels |
| Groen hover | `--color-green-hover` | `#56D371` | Hover van primaire knop |
| **CDA-blauw** (tekst/vlakken) | `--color-blue` 60 65 93 | `#3C415D` | Koppen, bodytekst-links, footer-achtergrond, oneven regels van gestapelde labels, rand van de outline-knop |
| Blauw donker | `--color-blue-dark` 41 45 69 | `#292D45` | Tekst óp knoppen (ook op groen en oranje!) |
| Blauw hover | `--color-blue-hover` | `#535870` | |
| **Oranje** (secondary) | `--color-orange` 255 143 31 | `#FF8F1F` | "Sluit je aan"/"Word lid van het CDA!" (ledenwerving-CTA) |
| Oranje hover | `--color-orange-hover` | `#FFA54C` | |
| **Warm beige** | `--color-warm-beige` 238 233 226 | `#EEE9E2` | Achtergrond van "Menu"-pil, zoekknop, cookiebanner, decoratieve cirkel achter foto's, onderste copyrightbalk |
| Beige hover | `--color-warm-beige-hover` | `#DBD6D0` | |
| Lichtblauw | `--color-blue-light` 52 180 228 | `#34B4E4` | Accent (spaarzaam) |
| Zwart | `--color-black` 44 42 41 | `#2C2A29` | Warm zwart |
| Lichtgrijs | `--color-gray-light` 231 231 231 | `#E7E7E7` | Uitgeschakelde knoppen, randen |
| Focus | `--color-focus` 0 171 235 | `#00ABEB` | Focus-outline (offset 4px) |
| Fout | `--color-error` 135 0 0 | `#870000` | Formulierfouten |

`--color-primary` en `--color-secondary` staan in `:root` op paars en roze. Die waarden zijn restanten. De utility-klassen wijzen ze toe aan groen en oranje: `.bg-primary` → `--color-green`, `.bg-secondary` → `--color-orange`. Gebruik dus groen als primary en oranje als secondary.

## Lettertypen

Beide fonts worden geladen via Google Fonts als variabele fonts, met gewichten 100–900: `https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@…&family=Montserrat:ital,wght@…`. In dit project zit Montserrat al als `@fontsource/montserrat`.

- **Koppen:** `font-heading` = **Montserrat**, gewicht **900 (font-black)**, regelhoogte 1.2, kleur blauw `#3C415D`.
- **Tekst:** `font-sans` = **Inter**. Introteksten zijn groot (ca. 20–24px), licht gewicht (400) en ruim gespatieerd.
- Op de site staat ook een `@font-face` voor Georgia (`/dist/fonts/Georgia*.woff2`, `.font-serif`). Op de homepage wordt die nauwelijks gebruikt.
- Gebruikte gewichten in de CSS: 400, 500, 600 (vaak: knoppen, navigatie), 700, 800, 900 (koppen).

## Koppen

- H1 (hero): `text-48 md:text-64 xl:text-80`, dus 48 / 64 / 80 px, Montserrat 900, blauw. Voorbeeld: "Houvast voor morgen".
- H2 (secties): ca. 26–40px, Montserrat 900, blauw. Bijvoorbeeld "Oplossingen voor Nederland" en "Doneer aan het CDA".
- **De punt:** bijna elke kop en elk navigatie-item eindigt op een punt in **CDA-groen**: `<span class="text-primary">.</span>`. Dat geldt ook in de footer, op de donkerblauwe achtergrond ("Samen voor een fatsoenlijk land.", "Onze oplossingen."). De navigatielinks bovenin hebben de punt ook ("Onze oplossingen.", "Onze mensen."), maar daar in de tekstkleur.
- **Gestapelde labels:** de themakaarten en de koppen "ONZE MENSEN" en "ONTDEK HET / LAATSTE NIEUWS" gebruiken HOOFDLETTERS in Montserrat 900. Elke regel staat in een eigen blok met `box-decoration-clone`, `px-10 py-4` (lg: `py-6`). De regels wisselen af: oneven regel blauw `#3C415D` met witte tekst, even regel groen `#2CC84D` met donkerblauwe tekst. Geen afgeronde hoeken.

## Knoppen

Basis: `inline-flex gap-6 items-center font-semibold rounded-full border`.

- **Vorm:** pil (`border-radius: 9999px`), padding `px-20 py-11`, op lg `px-24 py-13.5` (ca. 20×11 en 24×13,5 px).
- **Tekst:** 16px, op lg 18px, Inter **600**. Gewone hoofdletters, geen HOOFDLETTERS. Tekst altijd in donkerblauw `#292D45`, ook op groen en oranje.
- **Icoon:** een pijl naar rechts, 20/24px. Het is een SVG-lijnicoon: `stroke="currentColor" stroke-width="2"`, `d="M18 12H6m7-5 5 5-5 5"`. Het staat achter de tekst, met een gap van 6px. Bij "Word lid" staat er een vinkje in plaats van de pijl.
- **Varianten:**
  - Primary: groen vlak en groene rand. Bijvoorbeeld "Doe mee!" en "Steun ons en doneer!".
  - Secondary: oranje vlak en oranje rand. Bijvoorbeeld "Sluit je aan" en "Word lid van het CDA!".
  - Outline: wit vlak met een blauwe rand van 1px. Bijvoorbeeld "Ontmoet ze allemaal", "Meer nieuws" en de gemeente-chips.
  - Op donkerblauw: wit vlak met blauwe tekst ("Volg ons"), of een transparante knop met witte rand ("Blijf op de hoogte").
- **Ronde icoonknoppen:** 48/56px, `rounded-full`, beige achtergrond. Bijvoorbeeld zoeken en de pijl omlaag. De pijl-icoontjes op de kaarten staan in witte cirkels.
- **Focus:** `outline` in `#00ABEB`, offset 4px.
- **Overgang:** 300ms ease-in-out. Bij hover wordt de kleur een tint lichter.

## Vorm en beeld

- Veel **cirkels**. Portretten en foto's staan in ronde maskers, vaak met een beige cirkel die achter de foto uitsteekt. De foto's zijn groot en lopen gedeeltelijk buiten beeld.
- Kaarten zijn rechthoekig, met kleine of geen afronding. Foto's vullen de hele kaart, met een donker verloop onderaan en witte tekst.
- De pagina is ruim opgezet, met veel wit en een witte achtergrond.

## Header

- Links: een beige pil "☰ Menu", daarnaast de tekstlinks "Onze oplossingen." en "Onze mensen." (16px, semibold, blauw).
- Midden: het **CDA-logo**, een groene cirkel. Het is 112px breed (lg `w-112`) en krimpt bij scrollen naar 72px. Het logo hangt half over de bovenrand.
- Rechts: een ronde zoekknop (beige), op mobiel een gebruikersicoon (link naar mijn.cda.nl) en de oranje knop **"Sluit je aan →"** (naar /lid-worden/).
- De header is sticky en wordt bij scrollen compacter. De header heeft thema's: op een blauwe hero wordt de tekst wit.

## Footer

- Achtergrond CDA-blauw `#3C415D`. Bovenaan zit een gebogen rand met in het midden het CDA-logo.
- Links: de kop **"Samen voor een fatsoenlijk land."** (wit, groene punt) en de tekst "Enthousiast over onze koers? …". Daaronder de oranje knop "Word lid van het CDA! ✓" en twee outline-knoppen: "Blijf op de hoogte" en "Volg Henri al?".
- Midden: grote koplinks met een groene punt: Onze oplossingen. / Onze mensen. / Onze vereniging. / Contact.
- Rechts, in twee kolommen kleine links: Afdelingen en netwerken, CDA Academie, CDA Internationaal, CDA Europees parlement, CDA Bestuurdersvereniging, Schenken aan het CDA., Werken bij het CDA, Ons verhaal.
- Socials in ronde knoppen met een witte rand: Facebook, Instagram, YouTube.
- Onderste balk in beige: "Copyright © 2026 CDA. Alle rechten voorbehouden.", Privacyverklaring., Cookie-instellingen. en het EVP-logo.

## Paginabreedte

- `.container { max-width: 90rem (1440px); margin: 0 auto; padding: 2.5rem 1.5rem }`.
- Tekstkolommen zijn smaller: `max-w-[48rem]`/`50rem` (768–800px) voor introteksten en `64rem` (1024px) voor bredere blokken.
