"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import maplibregl from "maplibre-gl";

type P = { slug: string; naam: string; actief: boolean };

export default function NederlandKaart({ provincies }: { provincies: P[] }) {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!el.current) return;
    const actief = provincies.filter((p) => p.actief).map((p) => p.slug);
    const map = new maplibregl.Map({
      container: el.current,
      style: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#ffffff" } }] },
      bounds: [3.3, 50.72, 7.25, 53.56],
      fitBoundsOptions: { padding: 10 },
      interactive: false,
      attributionControl: false,
    });
    map.on("load", () => {
      map.resize();
      map.fitBounds([3.3, 50.72, 7.25, 53.56], { padding: 10, duration: 0 });
      map.addSource("nl", { type: "geojson", data: "/data/nederland.geojson", promoteId: "slug" });
      map.addLayer({
        id: "vlak",
        type: "fill",
        source: "nl",
        paint: {
          "fill-color": ["case", ["in", ["get", "slug"], ["literal", actief]], "#2cc84d", "#eee9e2"],
          "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.75, 1],
        },
      });
      map.addLayer({ id: "rand", type: "line", source: "nl", paint: { "line-color": "#ffffff", "line-width": 1.5 } });
      let hover: string | null = null;
      map.on("mousemove", "vlak", (e) => {
        const id = e.features?.[0]?.id as string | undefined;
        if (hover) map.setFeatureState({ source: "nl", id: hover }, { hover: false });
        hover = id ?? null;
        if (hover) map.setFeatureState({ source: "nl", id: hover }, { hover: true });
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "vlak", () => {
        if (hover) map.setFeatureState({ source: "nl", id: hover }, { hover: false });
        hover = null;
        map.getCanvas().style.cursor = "";
      });
      map.on("click", "vlak", (e) => {
        const slug = e.features?.[0]?.properties?.slug;
        if (slug) router.push(`/${slug}`);
      });
    });
    // Klikken mag, ook al staat verschuiven en zoomen uit.
    map.getCanvas().style.pointerEvents = "auto";
    return () => map.remove();
  }, [provincies, router]);

  // De kaart is een extra hulp. De knoppen eronder doen hetzelfde en werken met toetsenbord en schermlezer.
  return <div ref={el} className="nl-kaart" aria-hidden="true" />;
}
