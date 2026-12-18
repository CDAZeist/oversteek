"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import maplibregl from "maplibre-gl";
import { achtergrond, passend } from "@/lib/kaart";

export default function ProvincieKaart({ provincie }: { provincie: string }) {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!el.current) return;
    const map = new maplibregl.Map({ container: el.current, style: achtergrond(), center: [5.2, 52.08], zoom: 8.5, cooperativeGestures: true });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", async () => {
      map.resize();
      const d = `/data/${provincie}`;
      map.addSource("gemeenten", { type: "geojson", data: `${d}/gemeenten.geojson`, promoteId: "slug" });
      map.addSource("wegen", { type: "geojson", data: `${d}/wegen-overzicht.geojson` });
      map.addLayer({
        id: "gem-vlak",
        type: "fill",
        source: "gemeenten",
        paint: { "fill-color": "#3c415d", "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.12, 0] },
      });
      map.addLayer({ id: "gem-lijn", type: "line", source: "gemeenten", paint: { "line-color": "#3c415d", "line-width": 1, "line-opacity": 0.6 } });
      map.addLayer({
        id: "wegen-rand",
        type: "line",
        source: "wegen",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#3c415d", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 3, 13, 8] },
      });
      map.addLayer({
        id: "wegen",
        type: "line",
        source: "wegen",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2cc84d", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 13, 5] },
      });
      const fc = await (await fetch(`${d}/provincie.geojson`)).json();
      map.fitBounds(passend(fc), { padding: 16, duration: 0 });

      let hover: string | null = null;
      map.on("mousemove", "gem-vlak", (e) => {
        const id = e.features?.[0]?.id as string | undefined;
        if (hover) map.setFeatureState({ source: "gemeenten", id: hover }, { hover: false });
        hover = id ?? null;
        if (hover) map.setFeatureState({ source: "gemeenten", id: hover }, { hover: true });
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "gem-vlak", () => {
        if (hover) map.setFeatureState({ source: "gemeenten", id: hover }, { hover: false });
        hover = null;
        map.getCanvas().style.cursor = "";
      });
      map.on("click", "gem-vlak", (e) => {
        const g = e.features?.[0]?.properties?.slug;
        if (g) router.push(`/${provincie}/${g}`);
      });
    });
    return () => map.remove();
  }, [provincie, router]);

  return (
    <>
      <div ref={el} className="kaart" role="img" aria-label="Kaart van de provincie met de provinciale wegen in groen. Kies je gemeente in de keuzelijst." />
      <ul className="legenda" aria-hidden="true">
        <li><span style={{ background: "#2cc84d", outline: "1px solid #3c415d" }} />Provinciale weg</li>
        <li><span style={{ background: "#3c415d", height: 1 }} />Gemeentegrens</li>
      </ul>
      <p className="hint">Tik op een gemeente om daar een oversteek te nomineren.</p>
    </>
  );
}
