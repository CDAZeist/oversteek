/**
 * Deelt de provinciebestanden op per gemeente, zodat een gemeentepagina alleen laadt wat nodig is.
 * Draait vanzelf na `npm run data`. Los draaien: npm run data:gemeenten
 */
import fs from "node:fs";
import path from "node:path";
import * as turf from "@turf/turf";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";

const DATA = path.resolve(__dirname, "..", "..", "public", "data");

function lees(p: string): FeatureCollection | null {
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

for (const prov of fs.readdirSync(DATA)) {
  const dir = path.join(DATA, prov);
  if (!fs.statSync(dir).isDirectory()) continue;
  const gemeenten = lees(path.join(dir, "gemeenten.geojson"));
  const wegen = lees(path.join(dir, "provinciale-wegen.geojson"));
  const rijk = lees(path.join(dir, "rijkswegen.geojson"));
  const snel = lees(path.join(dir, "snelheden.geojson"));
  if (!gemeenten || !wegen) continue;
  // Licht overzicht voor de provinciekaart: sterk vereenvoudigd, alleen het wegnummer.
  const overzicht = turf.simplify(
    turf.featureCollection(wegen.features.map((f) => turf.feature(f.geometry, { weg: f.properties?.weg ?? null }))),
    { tolerance: 0.0003 },
  );
  const r = (c: any): any => (typeof c[0] === "number" ? [Math.round(c[0] * 1e4) / 1e4, Math.round(c[1] * 1e4) / 1e4] : c.map(r));
  for (const f of overzicht.features) (f.geometry as any).coordinates = r((f.geometry as any).coordinates);
  fs.writeFileSync(path.join(dir, "wegen-overzicht.geojson"), JSON.stringify(overzicht));
  const uit = path.join(dir, "gemeente");
  fs.mkdirSync(uit, { recursive: true });
  let totaal = 0;
  for (const g of gemeenten.features as Feature<Polygon | MultiPolygon>[]) {
    const slug = g.properties!.slug as string;
    // Ruime rand van 200 meter, zodat wegen net over de grens zichtbaar blijven.
    const bbox = turf.bbox(turf.buffer(g, 0.2, { units: "kilometers" })!);
    const inBox = (f: Feature) => {
      const b = turf.bbox(f);
      return !(b[2] < bbox[0] || b[0] > bbox[2] || b[3] < bbox[1] || b[1] > bbox[3]);
    };
    const data = {
      gemeente: g,
      wegen: turf.featureCollection(wegen.features.filter(inBox)),
      rijkswegen: turf.featureCollection((rijk?.features ?? []).filter(inBox)),
      snelheden: snel ? turf.featureCollection(snel.features.filter(inBox)) : null,
    };
    const s = JSON.stringify(data);
    totaal += s.length;
    fs.writeFileSync(path.join(uit, `${slug}.json`), s);
  }
  console.log(`[data] ${prov}: ${gemeenten.features.length} gemeentebestanden, gemiddeld ${Math.round(totaal / gemeenten.features.length / 1024)} kB`);
}
