import * as turf from "@turf/turf";
import type { Feature, FeatureCollection, LineString, MultiLineString, MultiPolygon, Point, Polygon } from "geojson";
import campagne from "../../config/campagne.json";

export type GemeenteData = {
  gemeente: Feature<Polygon | MultiPolygon, { naam: string; slug: string }>;
  wegen: FeatureCollection<LineString | MultiLineString>;
  rijkswegen: FeatureCollection<LineString | MultiLineString>;
  snelheden: FeatureCollection | null;
};

export type PinUitslag =
  | { ok: true; weg: string | null; straat: string | null; wvk: number; ongevallen: number; afstand: number; snelheid: number | null }
  | { ok: false; reden: "buiten-gemeente" | "rijksweg" | "geen-provinciale-weg"; weg?: string | null; afstand?: number };

function dichtsteBij(pt: Feature<Point>, fc: FeatureCollection<LineString | MultiLineString>) {
  let best: { f: Feature<LineString | MultiLineString>; m: number } | null = null;
  for (const f of fc.features) {
    const lijnen: number[][][] = f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const l of lijnen) {
      if (l.length < 2) continue;
      const m = turf.pointToLineDistance(pt, turf.lineString(l), { units: "meters" });
      if (!best || m < best.m) best = { f, m };
    }
  }
  return best;
}

/** Controleert of een pin op een provinciale weg in deze gemeente ligt. Draait in de browser en op de server. */
export function controleerPin(lngLat: [number, number], data: GemeenteData): PinUitslag {
  const pt = turf.point(lngLat);
  if (!turf.booleanPointInPolygon(pt, data.gemeente)) return { ok: false, reden: "buiten-gemeente" };
  const prov = dichtsteBij(pt, data.wegen);
  if (prov && prov.m <= campagne.maxAfstandTotWegMeter) {
    const p = prov.f.properties ?? {};
    // Snelheid: dichtstbijzijnde snelheidsvak binnen 50 meter, als de provincie die data heeft.
    const snel = data.snelheden ? dichtsteBij(pt, data.snelheden as FeatureCollection<LineString | MultiLineString>) : null;
    const snelheid = snel && snel.m <= campagne.maxAfstandTotWegMeter ? Number(snel.f.properties?.REGIMESNELHEID ?? snel.f.properties?.snelheid) || null : null;
    return { ok: true, weg: p.weg ?? null, straat: p.straat ?? null, wvk: p.wvk, ongevallen: p.ongevallen ?? 0, afstand: Math.round(prov.m), snelheid };
  }
  const rijk = dichtsteBij(pt, data.rijkswegen);
  if (rijk && rijk.m <= campagne.maxAfstandTotWegMeter) return { ok: false, reden: "rijksweg", weg: rijk.f.properties?.weg ?? null };
  return { ok: false, reden: "geen-provinciale-weg", afstand: prov ? Math.round(prov.m) : undefined };
}

export function afstandMeter(a: [number, number], b: [number, number]) {
  return turf.distance(turf.point(a), turf.point(b), { units: "meters" });
}

export const UITLEG: Record<"buiten-gemeente" | "rijksweg" | "geen-provinciale-weg", string> = {
  "buiten-gemeente": "Deze plek ligt buiten de gemeente. Kies een oversteek binnen de gemeente, of ga naar de pagina van de andere gemeente.",
  rijksweg:
    "Deze weg is van het Rijk, niet van de provincie. De provincie kan hier niets aan doen. Kies een oversteek op een groene weg.",
  "geen-provinciale-weg":
    "Deze plek ligt niet op een provinciale weg. Wij vragen naar provinciale wegen, omdat de provincie daarover beslist. Over andere wegen beslist de gemeenteraad of het waterschap. Tik op een groene weg.",
};
