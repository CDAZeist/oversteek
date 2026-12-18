import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { provincie, provincieMeta } from "@/lib/config";
import { nominatiesVan, plekLabel } from "@/lib/nominaties";
import { fase, periode } from "@/lib/fase";
import { Nomineren } from "@/components/Kaarten";
import Stapel, { Punt } from "@/components/Stapel";
import Kandidaat, { LidKaart } from "@/components/Kandidaat";
import { afdeling } from "@/lib/raadsleden";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ provincie: string; gemeente: string }> };

function gemeenteNaam(prov: string, slug: string) {
  return provincieMeta(prov)?.gemeenten.find((g) => g.slug === slug)?.naam;
}

export async function generateMetadata({ params }: Params) {
  const p = await params;
  const naam = gemeenteNaam(p.provincie, p.gemeente);
  return { title: naam ? `Wijs het aan in ${naam} | CDA` : "Niet gevonden" };
}

export default async function GemeentePagina({ params }: Params) {
  const { provincie: prov, gemeente: slug } = await params;
  const cfg = provincie(prov);
  const naam = gemeenteNaam(prov, slug);
  if (!cfg || !cfg.actief || !naam) notFound();
  if (!fs.existsSync(path.join(process.cwd(), "public", "data", prov, "gemeente", `${slug}.json`))) notFound();

  const nominaties = nominatiesVan(prov, slug);
  const kandidaten = cfg.kandidaten.filter((k) => k.gemeenten.includes(slug)).sort((a, b) => a.plek - b.plek);
  const lokaal = afdeling(prov, slug);
  const f = fase();

  return (
    <>
      <section className="held">
        <div className="wrap held__in" style={{ gridTemplateColumns: "1fr", paddingBottom: "1.5rem" }}>
          <div>
            <p className="klein"><Link href={`/${prov}`}>{cfg.naam}</Link></p>
            <Stapel regels={["Wijs het aan", `in ${naam}`]} />
            {f === "open" && (
              <>
                <h1>Tik de plek aan<Punt /></h1>
                <p className="lead">Zoek de gevaarlijke plek op de kaart en tik erop. Een oversteek, een kruising, een bocht: alles mag. Alleen de groene wegen doen mee. Dat zijn de provinciale wegen.</p>
              </>
            )}
            {f === "voor" && (
              <>
                <h1>Bijna open<Punt /></h1>
                <p className="lead">Aanwijzen kan van {periode} 2027. Bekijk alvast de provinciale wegen in {naam}.</p>
              </>
            )}
            {f !== "open" && f !== "voor" && (
              <>
                <h1>De uitslag<Punt /></h1>
                <p className="lead">Aanwijzen is gesloten. Hieronder zie je welke plek de meeste steun kreeg.</p>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="wrap">
        <Nomineren
          provincie={prov}
          gemeente={slug}
          gemeenteNaam={naam}
          open={f === "open"}
          leden={lokaal?.leden ?? []}
          nominaties={nominaties.map(({ id, lngLat, weg, straat, steun, woonplaats, waarom, soort }) => ({ id, lngLat, weg, straat, steun, woonplaats, waarom, soort }))}
        />
      </section>

      <section className="wrap sectie">
        <h2>
          Aangewezen in {naam}<Punt />
        </h2>
        {nominaties.length === 0 ? (
          <p className="lead">Nog niemand heeft hier een plek aangewezen. Wees de eerste.</p>
        ) : (
          <ol className="lijst">
            {nominaties.map((n, i) => (
              <li key={n.id} className={`nominatie${i === 0 ? " nominatie--1" : ""}`} id={`n-${n.id}`}>
                <span className="nominatie__nr" aria-hidden="true">{i + 1}</span>
                <h3>
                  <span className="plektag">{plekLabel(n.soort)}</span>
                  {n.weg ?? n.straat ?? "Provinciale weg"}
                  {n.weg && n.straat ? `, ${n.straat}` : ""}
                </h3>
                <p>{n.waarom}</p>
                <p className="steun">
                  <b>{n.steun}</b> steun{n.woonplaats ? ` · ingestuurd door iemand uit ${n.woonplaats}` : ""}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="vlak sectie">
        <div className="wrap">
          <h2>
            {kandidaten.length > 1 ? `Onze kandidaten uit ${naam}` : "Onze kandidaat"}<Punt />
          </h2>
          {kandidaten.length === 0 ? (
            <Kandidaat plaats={naam} />
          ) : (
            kandidaten.map((k) => <Kandidaat key={k.plek} kandidaat={k} plaats={naam} />)
          )}
          <p style={{ marginTop: "2rem" }}><Link href={`/${prov}#kandidaten`}>Bekijk al onze kandidaten in {cfg.naam}</Link></p>
        </div>
      </section>

      {lokaal && lokaal.leden.length > 0 && (
        <section className="wrap sectie" id="lokaal">
          <h2>
            {lokaal.afdeling}<Punt />
          </h2>
          <p className="lead">Deze mensen zetten zich in {naam} voor jou in. Ligt jouw plek niet aan een provinciale weg? Dan kun je het bij hen melden.</p>
          <ul className="kandidaten">
            {lokaal.leden.map((l) => <LidKaart key={l.naam} lid={l} />)}
          </ul>
        </section>
      )}
    </>
  );
}
