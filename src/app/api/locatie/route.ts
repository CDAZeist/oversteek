import fs from "node:fs";
import path from "node:path";
import * as turf from "@turf/turf";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { provincie } from "@/lib/config";

let gemeenten: FeatureCollection<Polygon | MultiPolygon> | null = null;

/** Zoekt bij een locatie de provincie en gemeente. De locatie bewaren we niet. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return Response.json({ fout: "Geen geldige locatie" }, { status: 400 });
  gemeenten ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "data", "gemeenten-nl.geojson"), "utf8"));
  const pt = turf.point([lon, lat]);
  const g = gemeenten!.features.find((f) => turf.booleanPointInPolygon(pt, f));
  if (!g) return Response.json({ fout: "Deze locatie ligt niet in Nederland" }, { status: 404 });
  const p = provincie(g.properties?.provincie);
  return Response.json({
    provincie: p?.slug ?? null,
    provincieNaam: p?.naam ?? null,
    actief: p?.actief ?? false,
    gemeente: g.properties?.slug,
    gemeenteNaam: g.properties?.naam,
  });
}
