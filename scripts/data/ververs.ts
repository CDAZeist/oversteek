/**
 * Haalt open data op en zet die om naar kleine GeoJSON-bestanden in public/data.
 *
 * Gebruik:
 *   npm run data                 alle actieve provincies
 *   npm run data -- utrecht      alleen Utrecht
 *   npm run data -- --alles      alle 12 provincies, ook niet-actieve
 *
 * Bronnen (alle open data):
 *   PDOK Bestuurlijke gebieden   grenzen van provincies en gemeenten
 *   PDOK NWB Wegen               wegvakken met wegbeheerder
 *   Rijkswaterstaat BRON         geregistreerde ongevallen per wegvak
 */
import fs from "node:fs";
import path from "node:path";
import * as turf from "@turf/turf";
import { unzipSync, strFromU8 } from "fflate";
import type { Feature, FeatureCollection, MultiPolygon, Polygon, LineString, MultiLineString } from "geojson";

const ROOT = path.resolve(__dirname, "..", "..");
const OUT = path.join(ROOT, "public", "data");
const CACHE = path.join(ROOT, ".data-cache");
const campagne = JSON.parse(fs.readFileSync(path.join(ROOT, "config", "campagne.json"), "utf8"));

const PDOK_GEBIEDEN = "https://api.pdok.nl/kadaster/brk-bestuurlijke-gebieden/ogc/v1/collections";
const PDOK_NWB = "https://api.pdok.nl/rws/nationaal-wegenbestand-wegen/ogc/v1/collections/wegvakken/items";
const BRON_ZIP = (jaar: number) => `https://downloads.rijkswaterstaatdata.nl/bron/01-01-${jaar}_31-12-${jaar}.zip`;

// NWB veld wegbehsrt: soort wegbeheerder. R = Rijk, P = provincie, G = gemeente, W = waterschap, T = overig.
// Het script drukt de gevonden waarden af, zodat je dit per run kunt controleren.
const BEHEERDER_PROVINCIE = "P";
const BEHEERDER_RIJK = "R";

type ProvincieConfig = {
  slug: string;
  naam: string;
  pdokCode: string;
  actief: boolean;
  snelheden: { wfs: string; typeName: string; bron: string } | null;
};

/** PDOK geeft provinciecodes soms als "26", soms als "PV26". Vergelijk alleen de cijfers. */
const code = (c: unknown) => String(Number(String(c ?? "").replace(/\D/g, "")));
const zelfde = (a: unknown, b: unknown) => code(a) === code(b) && code(a) !== "0";

function log(...a: unknown[]) {
  console.log("[data]", ...a);
}

async function getJson(url: string): Promise<any> {
  for (let poging = 1; poging <= 4; poging++) {
    const res = await fetch(url, { headers: { Accept: "application/geo+json, application/json" } });
    if (res.ok) return res.json();
    if (res.status >= 500 || res.status === 429) {
      await new Promise((r) => setTimeout(r, 1500 * poging));
      continue;
    }
    throw new Error(`${res.status} bij ${url}\n${(await res.text()).slice(0, 300)}`);
  }
  throw new Error(`Geen antwoord van ${url}`);
}

/** Haalt alle features op uit een OGC API Features collectie, pagina voor pagina. */
async function alleFeatures(startUrl: string): Promise<Feature[]> {
  const uit: Feature[] = [];
  let url: string | undefined = startUrl;
  while (url) {
    const fc: any = await getJson(url);
    uit.push(...fc.features);
    url = fc.links?.find((l: any) => l.rel === "next")?.href;
    if (uit.length % 5000 < (fc.features?.length ?? 0)) log(`  ${uit.length} features...`);
  }
  return uit;
}

function rond(fc: FeatureCollection, decimalen = 5): FeatureCollection {
  const f = 10 ** decimalen;
  const r = (c: any): any => (typeof c[0] === "number" ? [Math.round(c[0] * f) / f, Math.round(c[1] * f) / f] : c.map(r));
  for (const ft of fc.features) {
    if (ft.geometry && "coordinates" in ft.geometry) (ft.geometry as any).coordinates = r((ft.geometry as any).coordinates);
  }
  return fc;
}

function schrijf(rel: string, data: unknown) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const s = JSON.stringify(data);
  fs.writeFileSync(p, s);
  log(`  geschreven: public/data/${rel} (${Math.round(s.length / 1024)} kB)`);
}

export function slugify(naam: string) {
  return naam
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[''`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ---------- Grenzen ----------

async function grenzen() {
  log("Provinciegrenzen ophalen (PDOK)");
  const prov = await alleFeatures(`${PDOK_GEBIEDEN}/provinciegebied/items?f=json&limit=100`);
  log("Gemeentegrenzen ophalen (PDOK)");
  const gem = await alleFeatures(`${PDOK_GEBIEDEN}/gemeentegebied/items?f=json&limit=1000`);
  return { prov, gem };
}

// ---------- Wegen ----------

async function wegvakken(bbox: number[]) {
  const [w, s, e, n] = bbox;
  const basis = `${PDOK_NWB}?f=json&limit=1000&bbox=${w},${s},${e},${n}`;
  // Eerst filteren op de server. Ondersteunt de server dat niet, dan filteren we zelf.
  try {
    const p = await alleFeatures(`${basis}&wegbehsrt=${BEHEERDER_PROVINCIE}`);
    const r = await alleFeatures(`${basis}&wegbehsrt=${BEHEERDER_RIJK}`);
    if (p.every((f) => f.properties?.wegbehsrt === BEHEERDER_PROVINCIE)) return { p, r };
    log("  Serverfilter werkt niet, filter zelf");
  } catch (e) {
    log("  Serverfilter niet ondersteund, filter zelf:", (e as Error).message.split("\n")[0]);
  }
  const alles = await alleFeatures(basis);
  const telling: Record<string, number> = {};
  for (const f of alles) telling[f.properties?.wegbehsrt] = (telling[f.properties?.wegbehsrt] ?? 0) + 1;
  log("  Gevonden wegbeheerder-soorten:", telling);
  return {
    p: alles.filter((f) => f.properties?.wegbehsrt === BEHEERDER_PROVINCIE),
    r: alles.filter((f) => f.properties?.wegbehsrt === BEHEERDER_RIJK && f.properties?.wegnummer),
  };
}

function wegFeature(f: Feature, gemeenteSlug: Record<string, string>): Feature<LineString | MultiLineString> {
  const p = f.properties ?? {};
  const wegnummer = p.wegnummer ? String(p.wegnummer).trim().replace(/^0+/, "") : null;
  return {
    type: "Feature",
    geometry: f.geometry as LineString | MultiLineString,
    properties: {
      wvk: Number(p.wvk_id),
      weg: p.routeltr && p.routenr ? `${p.routeltr}${p.routenr}` : wegnummer ? (/^[A-Z]/i.test(wegnummer) ? wegnummer.toUpperCase() : `N${wegnummer}`) : null,
      straat: p.stt_naam ?? null,
      gemeente: gemeenteSlug[String(p.gme_id)] ?? null,
      beheerder: p.wegbehnaam ?? null,
    },
  };
}

// ---------- Ongevallen (BRON) ----------

function vindKolom(kop: string[], ...namen: string[]) {
  const k = kop.map((x) => x.trim().replace(/^"|"$/g, "").toUpperCase());
  for (const n of namen) {
    const i = k.indexOf(n);
    if (i >= 0) return i;
  }
  return -1;
}

/** Telt geregistreerde ongevallen per wegvak (WVK_ID) vanaf het startjaar. */
async function ongevallen(): Promise<{ perWegvak: Map<number, number>; jaren: number[] }> {
  fs.mkdirSync(CACHE, { recursive: true });
  const perWegvak = new Map<number, number>();
  const jaren: number[] = [];
  const ditJaar = new Date().getFullYear();
  for (let jaar = campagne.ongevallenVanafJaar; jaar < ditJaar; jaar++) {
    const cache = path.join(CACHE, `bron-${jaar}.zip`);
    if (!fs.existsSync(cache)) {
      log(`BRON ${jaar} downloaden`);
      const res = await fetch(BRON_ZIP(jaar));
      if (!res.ok) {
        log(`  BRON ${jaar} niet beschikbaar (${res.status}), overslaan`);
        continue;
      }
      fs.writeFileSync(cache, Buffer.from(await res.arrayBuffer()));
    }
    const zip = unzipSync(new Uint8Array(fs.readFileSync(cache)), {
      filter: (f) => /ongevallen\.(txt|csv)$/i.test(f.name),
    });
    const naam = Object.keys(zip)[0];
    if (!naam) {
      log(`  BRON ${jaar}: geen ongevallenbestand in zip gevonden`);
      continue;
    }
    const regels = strFromU8(zip[naam]).split(/\r?\n/);
    const sep = regels[0].includes(";") ? ";" : ",";
    const kop = regels[0].split(sep);
    const iWvk = vindKolom(kop, "WVK_ID");
    const iJaar = vindKolom(kop, "JAAR_VKL");
    if (iWvk < 0) {
      log(`  BRON ${jaar}: kolom WVK_ID niet gevonden. Kolommen: ${kop.join(", ")}`);
      continue;
    }
    let n = 0;
    for (const r of regels.slice(1)) {
      if (!r) continue;
      const c = r.split(sep);
      const j = iJaar >= 0 ? Number(c[iJaar].replace(/"/g, "")) : jaar;
      if (j < campagne.ongevallenVanafJaar) continue;
      const wvk = Number(c[iWvk].replace(/"/g, ""));
      if (!wvk) continue;
      perWegvak.set(wvk, (perWegvak.get(wvk) ?? 0) + 1);
      n++;
    }
    jaren.push(jaar);
    log(`  BRON ${jaar}: ${n} ongevallen met wegvak (${naam})`);
  }
  return { perWegvak, jaren };
}


// ---------- Snelheden (per provincie, waar beschikbaar) ----------

/** Haalt de snelheden op via de WFS van de provincie. Velden verschillen per provincie, dus we bewaren ze ongewijzigd. */
async function snelheden(cfg: ProvincieConfig): Promise<FeatureCollection | null> {
  if (!cfg.snelheden) return null;
  const { wfs, typeName } = cfg.snelheden;
  const url = `${wfs}?service=WFS&version=2.0.0&request=GetFeature&typeNames=${encodeURIComponent(typeName)}&outputFormat=application/json&srsName=EPSG:4326`;
  try {
    const fc = await getJson(url);
    // WFS 2.0 met EPSG:4326 kan lat,lon teruggeven. Draai om als de eerste waarde op een breedtegraad lijkt.
    const eerste = JSON.stringify(fc.features?.[0]?.geometry?.coordinates ?? []).match(/-?\d+\.\d+/g);
    if (eerste && Number(eerste[0]) > 50) {
      const draai = (c: any): any => (typeof c[0] === "number" ? [c[1], c[0]] : c.map(draai));
      for (const f of fc.features) f.geometry.coordinates = draai(f.geometry.coordinates);
    }
    log(`  ${fc.features.length} snelheidsvakken. Velden: ${Object.keys(fc.features[0]?.properties ?? {}).join(", ")}`);
    return fc;
  } catch (e) {
    log(`  Snelheden niet opgehaald: ${(e as Error).message.split("\n")[0]}`);
    return null;
  }
}

// ---------- Hoofdprogramma ----------

async function main() {
  const args = process.argv.slice(2);
  const configs: ProvincieConfig[] = fs
    .readdirSync(path.join(ROOT, "config", "provincies"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, "config", "provincies", f), "utf8")));

  const gekozen = args.includes("--alles")
    ? configs
    : args.filter((a) => !a.startsWith("--")).length
      ? configs.filter((c) => args.includes(c.slug))
      : configs.filter((c) => c.actief);
  if (!gekozen.length) throw new Error("Geen provincie gekozen. Gebruik bijvoorbeeld: npm run data -- utrecht");

  const { prov, gem } = await grenzen();

  // Landelijke kaart: 12 provincies, sterk vereenvoudigd.
  const provFc = turf.featureCollection(
    prov.map((f) => {
      const cfg = configs.find((c) => zelfde(c.pdokCode, f.properties?.code));
      return turf.feature(f.geometry, {
        code: f.properties?.code,
        naam: cfg?.naam ?? f.properties?.naam,
        slug: cfg?.slug ?? slugify(f.properties?.naam),
      });
    }) as Feature<Polygon | MultiPolygon>[],
  );
  schrijf("nederland.geojson", rond(turf.simplify(provFc, { tolerance: 0.003, highQuality: true }), 4));

  // Alle gemeenten met hun provincie, voor "Gebruik mijn locatie" (punt-in-vlak op de server).
  const gemFc = turf.featureCollection(
    gem.map((f) =>
      turf.feature(f.geometry, {
        code: f.properties?.code,
        naam: f.properties?.naam,
        slug: slugify(f.properties?.naam),
        provincie: configs.find((c) => zelfde(c.pdokCode, f.properties?.ligt_in_provincie_code))?.slug ?? null,
      }),
    ) as Feature<Polygon | MultiPolygon>[],
  );
  schrijf("gemeenten-nl.geojson", rond(turf.simplify(gemFc, { tolerance: 0.0005, highQuality: true }), 5));

  const bron = await ongevallen();

  for (const cfg of gekozen) {
    log(`Provincie ${cfg.naam} (${cfg.pdokCode})`);
    const vlak = prov.find((f) => zelfde(f.properties?.code, cfg.pdokCode));
    if (!vlak) throw new Error(`Provincie ${cfg.pdokCode} niet gevonden bij PDOK. Gevonden codes: ${prov.map((f) => f.properties?.code).join(", ")}`);
    const gemeenten = gem.filter((f) => zelfde(f.properties?.ligt_in_provincie_code, cfg.pdokCode));
    if (!gemeenten.length) throw new Error(`Geen gemeenten gevonden voor ${cfg.pdokCode}`);
    // NWB gme_id is het CBS-nummer zonder voorvoegsel; PDOK code is bijvoorbeeld "0335" of "GM0335".
    const gemeenteSlug: Record<string, string> = {};
    for (const g of gemeenten) gemeenteSlug[String(Number(String(g.properties?.code).replace(/\D/g, "")))] = slugify(g.properties?.naam);

    const bbox = turf.bbox(vlak as Feature<Polygon | MultiPolygon>);
    log("  Wegvakken ophalen (NWB)");
    const { p, r } = await wegvakken(bbox);

    // Alleen wegvakken die (deels) in de provincie liggen.
    const binnen = (f: Feature) => {
      try {
        return turf.booleanIntersects(f as any, vlak as any);
      } catch {
        return false;
      }
    };
    // Alleen wegen die deze provincie zelf beheert. Wegen van een buurprovincie doen niet mee.
    const eigen = (f: Feature) => slugify(String(f.properties?.wegbehnaam ?? "")).includes(slugify(cfg.naam));
    const buur = p.filter(binnen).filter((f) => !eigen(f));
    if (buur.length) log(`  ${buur.length} wegvakken van een buurprovincie overgeslagen`);
    const prvWegen = p.filter(binnen).filter(eigen).map((f) => wegFeature(f, gemeenteSlug));
    const rijkWegen = r.filter(binnen).map((f) => wegFeature(f, gemeenteSlug));
    const beheerders = [...new Set(prvWegen.map((f) => f.properties?.beheerder))];
    log(`  ${prvWegen.length} provinciale wegvakken, ${rijkWegen.length} rijkswegvakken. Beheerders: ${beheerders.join(", ")}`);

    // Ongevallen per wegvak toevoegen.
    for (const f of prvWegen) f.properties!.ongevallen = bron.perWegvak.get(f.properties!.wvk) ?? 0;

    const dir = cfg.slug;
    schrijf(
      `${dir}/provincie.geojson`,
      rond(turf.featureCollection([turf.feature(turf.simplify(vlak as any, { tolerance: 0.0002 }).geometry, { naam: cfg.naam })])),
    );
    schrijf(
      `${dir}/gemeenten.geojson`,
      rond(
        turf.simplify(
          turf.featureCollection(
            gemeenten.map((g) =>
              turf.feature(g.geometry, { code: g.properties?.code, naam: g.properties?.naam, slug: slugify(g.properties?.naam) }),
            ) as Feature<Polygon | MultiPolygon>[],
          ),
          { tolerance: 0.0002, highQuality: true },
        ),
      ),
    );
    // Wegen: weinig vereenvoudigen, want de 50-meterregel heeft nauwkeurigheid nodig.
    schrijf(`${dir}/provinciale-wegen.geojson`, rond(turf.simplify(turf.featureCollection(prvWegen), { tolerance: 0.00002 }), 6));
    schrijf(`${dir}/rijkswegen.geojson`, rond(turf.simplify(turf.featureCollection(rijkWegen), { tolerance: 0.0001 }), 5));
    const snel = await snelheden(cfg);
    if (snel) schrijf(`${dir}/snelheden.geojson`, rond(turf.simplify(snel as any, { tolerance: 0.00005 }), 6));
    schrijf(`${dir}/meta.json`, {
      provincie: cfg.slug,
      opgehaald: new Date().toISOString(),
      gemeenten: gemeenten
        .map((g) => ({ naam: g.properties?.naam, slug: slugify(g.properties?.naam), code: g.properties?.code }))
        .sort((a, b) => a.naam.localeCompare(b.naam, "nl")),
      wegen: [...new Set(prvWegen.map((f) => f.properties?.weg).filter(Boolean))].sort(),
      ongevallenJaren: bron.jaren,
      bronnen: {
        wegen: "Nationaal Wegenbestand (NWB), Rijkswaterstaat, via PDOK",
        grenzen: "Bestuurlijke gebieden, Kadaster, via PDOK",
        ongevallen: "Bestand geRegistreerde Ongevallen Nederland (BRON), Rijkswaterstaat",
        snelheden: cfg.snelheden?.bron ?? null,
      },
    });
  }
  log("Klaar.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
