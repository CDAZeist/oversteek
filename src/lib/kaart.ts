import type { StyleSpecification } from "maplibre-gl";
import maplibregl from "maplibre-gl";

// PDOK BRT-achtergrondkaart, grijze variant: rustig, zodat de wegen opvallen.
const BRT = "https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/grijs/EPSG:3857/{z}/{x}/{y}.png";

export function achtergrond(): StyleSpecification {
  return {
    version: 8,
    sources: { brt: { type: "raster", tiles: [BRT], tileSize: 256, maxzoom: 19, attribution: "Kaart: BRT-achtergrondkaart, Kadaster via PDOK" } },
    layers: [{ id: "brt", type: "raster", source: "brt" }],
  };
}

type Coords = number[] | Coords[];
export function passend(fc: { features: { geometry: { coordinates: Coords } }[] }) {
  const b = new maplibregl.LngLatBounds();
  const voeg = (c: Coords): void => (typeof c[0] === "number" ? void b.extend(c as [number, number]) : (c as Coords[]).forEach(voeg));
  fc.features.forEach((f) => voeg(f.geometry.coordinates));
  return b;
}
