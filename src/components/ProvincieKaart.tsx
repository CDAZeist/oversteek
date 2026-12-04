"use client";
import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";

// PDOK BRT-achtergrondkaart, grijze variant: rustig, zodat de wegen opvallen.
const BRT = "https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/grijs/EPSG:3857/{z}/{x}/{y}.png";

export default function ProvincieKaart({ provincie }: { provincie: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!el.current) return;
    const map = new maplibregl.Map({
      container: el.current,
      style: {
        version: 8,
        sources: {
          brt: { type: "raster", tiles: [BRT], tileSize: 256, maxzoom: 19, attribution: "Kaart: BRT-achtergrondkaart, Kadaster via PDOK" },
        },
        layers: [{ id: "brt", type: "raster", source: "brt" }],
      },
      center: [5.2, 52.08],
      zoom: 9,
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("load", async () => {
      const d = `/data/${provincie}`;
      map.addSource("gemeenten", { type: "geojson", data: `${d}/gemeenten.geojson` });
      map.addSource("rijk", { type: "geojson", data: `${d}/rijkswegen.geojson` });
      map.addSource("wegen", { type: "geojson", data: `${d}/provinciale-wegen.geojson` });
      map.addLayer({ id: "gem-lijn", type: "line", source: "gemeenten", paint: { "line-color": "#3c415d", "line-width": 1, "line-opacity": 0.5 } });
      map.addLayer({ id: "rijk", type: "line", source: "rijk", paint: { "line-color": "#9aa0b4", "line-width": 2 } });
      map.addLayer({
        id: "wegen-rand",
        type: "line",
        source: "wegen",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#3c415d", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 3, 14, 9] },
      });
      map.addLayer({
        id: "wegen",
        type: "line",
        source: "wegen",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2cc84d", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 14, 6] },
      });
      const fc = await (await fetch(`${d}/provincie.geojson`)).json();
      const b = new maplibregl.LngLatBounds();
      type Coords = number[] | Coords[];
      const voeg = (c: Coords): void => (typeof c[0] === "number" ? void b.extend(c as [number, number]) : (c as Coords[]).forEach(voeg));
      fc.features.forEach((f: { geometry: { coordinates: Coords } }) => voeg(f.geometry.coordinates));
      map.fitBounds(b, { padding: 20, duration: 0 });

      const popup = new maplibregl.Popup({ closeButton: true });
      map.on("click", "wegen", (e) => {
        const p = e.features?.[0]?.properties;
        if (!p) return;
        popup
          .setLngLat(e.lngLat)
          .setHTML(
            `<strong>${p.weg ?? "Provinciale weg"}</strong><br>${p.straat ?? ""}<br>${p.gemeente ?? ""}<br>` +
              `${p.ongevallen} geregistreerde ongevallen op dit wegvak`,
          )
          .addTo(map);
      });
      map.on("mouseenter", "wegen", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "wegen", () => (map.getCanvas().style.cursor = ""));
    });
    return () => map.remove();
  }, [provincie]);

  return (
    <>
      <div ref={el} className="kaart" role="region" aria-label="Kaart met de provinciale wegen" />
      <ul className="legenda" aria-hidden="true">
        <li><span style={{ background: "#2cc84d", outline: "1px solid #3c415d" }} />Provinciale weg</li>
        <li><span style={{ background: "#9aa0b4" }} />Rijksweg (doet niet mee)</li>
        <li><span style={{ background: "#3c415d", height: 1 }} />Gemeentegrens</li>
      </ul>
    </>
  );
}
