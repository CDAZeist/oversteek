"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import maplibregl from "maplibre-gl";
import { achtergrond, passend } from "@/lib/kaart";
import { afstandMeter, controleerPin, UITLEG, type GemeenteData, type PinUitslag } from "@/lib/geo";
import campagne from "../../config/campagne.json";
import type { Lid } from "@/lib/raadsleden";
import LokaleMelding from "./LokaleMelding";
import NominatieFormulier from "./NominatieFormulier";
import { plekLabel, type Plek } from "@/lib/nominaties";
import { Pijl, Zoek } from "./Iconen";

export type ZichtbareNominatie = {
  id: string;
  lngLat: [number, number];
  weg: string | null;
  straat: string | null;
  steun: number;
  woonplaats: string | null;
  waarom: string;
  soort: Plek;
};

type Props = { provincie: string; gemeente: string; gemeenteNaam: string; open: boolean; nominaties: ZichtbareNominatie[]; leden: Lid[] };

type Stap =
  | { soort: "kies" }
  | { soort: "geweigerd"; pin: [number, number]; uitslag: Extract<PinUitslag, { ok: false }> }
  | { soort: "bedoel-je"; pin: [number, number]; uitslag: Extract<PinUitslag, { ok: true }>; kandidaten: ZichtbareNominatie[] }
  | { soort: "nieuw"; pin: [number, number]; uitslag: Extract<PinUitslag, { ok: true }> }
  | { soort: "steun"; nominatie: ZichtbareNominatie };

export default function Nomineren({ provincie, gemeente, gemeenteNaam, open, nominaties, leden }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const kaart = useRef<maplibregl.Map | null>(null);
  const marker = useRef<maplibregl.Marker | null>(null);
  const data = useRef<GemeenteData | null>(null);
  const melding = useRef<HTMLDivElement>(null);
  const [stap, setStap] = useState<Stap>({ soort: "kies" });
  const [geladen, setGeladen] = useState(false);
  const router = useRouter();

  function plaatsPin(lngLat: [number, number]) {
    if (!data.current || !kaart.current) return;
    marker.current?.remove();
    marker.current = new maplibregl.Marker({ color: "#ff8f1f" }).setLngLat(lngLat).addTo(kaart.current);
    const u = controleerPin(lngLat, data.current);
    if (!u.ok) setStap({ soort: "geweigerd", pin: lngLat, uitslag: u });
    else {
      const dichtbij = nominaties
        .map((n) => ({ n, m: afstandMeter(n.lngLat, lngLat) }))
        .filter((x) => x.m <= campagne.zoekBestaandeNominatieMeter)
        .sort((a, b) => a.m - b.m)
        .map((x) => x.n);
      setStap(dichtbij.length ? { soort: "bedoel-je", pin: lngLat, uitslag: u, kandidaten: dichtbij } : { soort: "nieuw", pin: lngLat, uitslag: u });
    }
    // Breng de uitleg in beeld en laat een schermlezer hem voorlezen.
    setTimeout(() => melding.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }

  useEffect(() => {
    if (!el.current) return;
    const map = new maplibregl.Map({ container: el.current, style: achtergrond(), center: [5.2, 52.08], zoom: 11, cooperativeGestures: true });
    kaart.current = map;
    // Alleen voor geautomatiseerde tests: ?test=1 maakt de kaart bereikbaar.
    if (new URLSearchParams(location.search).has("test")) (window as unknown as { __kaart: maplibregl.Map }).__kaart = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", async () => {
      map.resize();
      const d: GemeenteData = await (await fetch(`/data/${provincie}/gemeente/${gemeente}.json`)).json();
      data.current = d;
      // Buiten de gemeente iets donkerder, zodat de gemeente opvalt.
      const wereld = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
      const ringen = d.gemeente.geometry.type === "Polygon" ? [d.gemeente.geometry.coordinates[0]] : d.gemeente.geometry.coordinates.map((p) => p[0]);
      map.addSource("masker", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [wereld, ...ringen] } } });
      map.addSource("gemeente", { type: "geojson", data: d.gemeente });
      map.addSource("wegen", { type: "geojson", data: d.wegen });
      map.addSource("nominaties", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: nominaties.map((n, i) => ({ type: "Feature", properties: { id: n.id, nr: String(i + 1) }, geometry: { type: "Point", coordinates: n.lngLat } })),
        },
      });
      map.addLayer({ id: "masker", type: "fill", source: "masker", paint: { "fill-color": "#3c415d", "fill-opacity": 0.25 } });
      map.addLayer({ id: "grens", type: "line", source: "gemeente", paint: { "line-color": "#3c415d", "line-width": 2 } });
      map.addLayer({
        id: "wegen-rand",
        type: "line",
        source: "wegen",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#3c415d", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 4, 16, 16] },
      });
      map.addLayer({
        id: "wegen",
        type: "line",
        source: "wegen",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2cc84d", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 2.5, 16, 12] },
      });
      map.addLayer({
        id: "nominaties",
        type: "circle",
        source: "nominaties",
        paint: { "circle-radius": 9, "circle-color": "#ff8f1f", "circle-stroke-color": "#3c415d", "circle-stroke-width": 2 },
      });
      map.fitBounds(passend({ features: [d.gemeente] }), { padding: 12, duration: 0 });
      setGeladen(true);
    });
    map.on("click", (e) => {
      if (!open) return;
      const hit = map.queryRenderedFeatures(e.point, { layers: ["nominaties"] })[0];
      if (hit) {
        const n = nominaties.find((x) => x.id === hit.properties?.id);
        if (n) return setStap({ soort: "steun", nominatie: n });
      }
      plaatsPin([e.lngLat.lng, e.lngLat.lat]);
    });
    return () => map.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provincie, gemeente]);

  return (
    <div className="nomineren">
      {open && <AdresZoeker gemeenteNaam={gemeenteNaam} onKies={(ll) => { kaart.current?.flyTo({ center: ll, zoom: 16 }); plaatsPin(ll); }} disabled={!geladen} />}
      <div
        ref={el}
        className="kaart"
        role="application"
        aria-label={`Kaart van ${gemeenteNaam}. Provinciale wegen zijn groen. Tik op een weg om een plek te kiezen, of zoek hierboven een adres.`}
      />
      <ul className="legenda" aria-hidden="true">
        <li><i className="weg" />Provinciale weg, doet mee</li>
        <li><i className="pin" />Al aangewezen</li>
      </ul>

      <div ref={melding} aria-live="polite">
        {stap.soort === "geweigerd" && stap.uitslag.reden === "geen-provinciale-weg" && (
          <LokaleMelding key={stap.pin.join()} provincie={provincie} gemeente={gemeente} gemeenteNaam={gemeenteNaam} leden={leden} lngLat={stap.pin} />
        )}

        {stap.soort === "geweigerd" && stap.uitslag.reden !== "geen-provinciale-weg" && (
          <div className="melding" role="alert">
            <strong>
              {stap.uitslag.reden === "rijksweg" && stap.uitslag.weg ? `De ${stap.uitslag.weg} doet niet mee.` : "Deze plek doet niet mee."}
            </strong>
            <p>{UITLEG[stap.uitslag.reden]}</p>
          </div>
        )}

        {stap.soort === "bedoel-je" && (
          <div className="melding melding--ok">
            <strong>Bedoel je deze?</strong>
            <p>Hier vlakbij heeft iemand al een plek aangewezen. Steun die, dan telt jouw stem mee.</p>
            <ul className="lijst">
              {stap.kandidaten.map((n) => (
                <li key={n.id} className="nominatie" style={{ background: "#fff", gridTemplateColumns: "1fr" }}>
                  <span className="plektag">{plekLabel(n.soort)}</span>
                  <h3>{n.weg ?? n.straat ?? "Provinciale weg"}{n.weg && n.straat ? `, ${n.straat}` : ""}</h3>
                  <p>{n.waarom}</p>
                  <p className="steun"><b>{n.steun}</b> steun</p>
                  <button className="knop" onClick={() => setStap({ soort: "steun", nominatie: n })}>Ja, deze steun ik <Pijl /></button>
                </li>
              ))}
            </ul>
            <p>
              <button className="knop knop--rand" onClick={() => setStap({ soort: "nieuw", pin: stap.pin, uitslag: stap.uitslag })}>
                Nee, ik bedoel een andere plek
              </button>
            </p>
          </div>
        )}

        {stap.soort === "nieuw" && (
          <>
            <div className="melding melding--ok">
              <strong>
                Goed gekozen: {stap.uitslag.weg ?? stap.uitslag.straat ?? "provinciale weg"}
                {stap.uitslag.weg && stap.uitslag.straat ? `, ${stap.uitslag.straat}` : ""}.
              </strong>
              <p>
                {stap.uitslag.snelheid ? `Je mag hier ${stap.uitslag.snelheid} km per uur. ` : ""}Vertel hieronder waarom het hier gevaarlijk is.
              </p>
            </div>
            <NominatieFormulier
              soort="nominatie"
              extra={{ provincie, gemeente, lngLat: stap.pin }}
              onKlaar={(id) => router.push(`/bedankt?id=${id}`)}
            />
          </>
        )}

        {stap.soort === "steun" && (
          <>
            <div className="melding melding--ok">
              <strong>Je steunt: {stap.nominatie.weg ?? stap.nominatie.straat ?? "provinciale weg"}{stap.nominatie.weg && stap.nominatie.straat ? `, ${stap.nominatie.straat}` : ""}.</strong>
              <p>Vul je gegevens in. Na de klik in de bevestigingsmail telt je steun.</p>
            </div>
            <NominatieFormulier soort="steun" extra={{ nominatie: stap.nominatie.id }} onKlaar={(id) => router.push(`/bedankt?id=${id}&steun=1`)} />
          </>
        )}
      </div>
    </div>
  );
}

function AdresZoeker({ gemeenteNaam, onKies, disabled }: { gemeenteNaam: string; onKies: (ll: [number, number]) => void; disabled: boolean }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ id: string; label: string; ll: [number, number] }[]>([]);
  const [leeg, setLeeg] = useState(false);

  async function zoek(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim().length < 3) return;
    // PDOK Locatieserver: open zoekdienst voor adressen en wegen.
    const url = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(q)}&fq=${encodeURIComponent(`gemeentenaam:"${gemeenteNaam}"`)}&fq=type:(adres OR weg OR postcode)&rows=5&fl=id,weergavenaam,centroide_ll`;
    const d = await (await fetch(url)).json();
    const docs = (d.response?.docs ?? []) as { id: string; weergavenaam: string; centroide_ll: string }[];
    const lijst = docs.map((x) => {
      const [lon, lat] = x.centroide_ll.replace(/POINT\(|\)/g, "").split(" ").map(Number);
      return { id: x.id, label: x.weergavenaam, ll: [lon, lat] as [number, number] };
    });
    setRes(lijst);
    setLeeg(lijst.length === 0);
  }

  return (
    <form onSubmit={zoek} className="veld" role="search" style={{ maxWidth: "40rem" }}>
      <label htmlFor="adres">Zoek een straat of adres in {gemeenteNaam}</label>
      <div className="zoekrij">
        <input id="adres" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Bijvoorbeeld: Hoenkoopse Buurtweg" />
        <button className="knop" disabled={disabled} aria-label="Zoek"><Zoek /></button>
      </div>
      {leeg && <p className="hint" role="status">Niets gevonden. Probeer een andere straatnaam.</p>}
      {res.length > 0 && (
        <ul className="lijst" aria-label="Zoekresultaten">
          {res.map((r) => (
            <li key={r.id}>
              <button type="button" className="chip" style={{ width: "100%", textAlign: "left", font: "inherit", fontWeight: 600, cursor: "pointer" }} onClick={() => { onKies(r.ll); setRes([]); }}>
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
