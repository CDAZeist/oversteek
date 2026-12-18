import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { provincie, provincieMeta } from "@/lib/config";
import { nominatiesVan } from "@/lib/nominaties";
import { fase, periode } from "@/lib/fase";
import { Nomineren } from "@/components/Kaarten";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ provincie: string; gemeente: string }> };

function gemeenteNaam(prov: string, slug: string) {
  return provincieMeta(prov)?.gemeenten.find((g) => g.slug === slug)?.naam;
}

export async function generateMetadata({ params }: Params) {
  const p = await params;
  const naam = gemeenteNaam(p.provincie, p.gemeente);
  return { title: naam ? `De gevaarlijkste oversteek van ${naam} | CDA` : "Niet gevonden" };
}

export default async function GemeentePagina({ params }: Params) {
  const { provincie: prov, gemeente: slug } = await params;
  const cfg = provincie(prov);
  const naam = gemeenteNaam(prov, slug);
  if (!cfg || !cfg.actief || !naam) notFound();
  if (!fs.existsSync(path.join(process.cwd(), "public", "data", prov, "gemeente", `${slug}.json`))) notFound();

  const nominaties = nominatiesVan(prov, slug);
  const kandidaat = cfg.kandidaten.find((k) => k.gemeenten.includes(slug));
  const f = fase();

  return (
    <>
      <section className="vlak">
        <div className="wrap">
          <p className="klein"><Link href={`/${prov}`}>{cfg.naam}</Link></p>
          <h1>
            De gevaarlijkste oversteek van {naam}<span className="punt" aria-hidden="true">.</span>
          </h1>
          {f === "open" && <p className="lead">Tik op de kaart op de plek waar oversteken gevaarlijk is. Alleen de groene wegen doen mee: dat zijn de provinciale wegen.</p>}
          {f === "voor" && <p className="lead">Nomineren kan van {periode} 2027. Bekijk alvast de provinciale wegen in {naam}.</p>}
          {f !== "open" && f !== "voor" && <p className="lead">Nomineren is gesloten. Hieronder zie je de uitslag.</p>}
        </div>
      </section>

      <section className="wrap sectie">
        <Nomineren
          provincie={prov}
          gemeente={slug}
          gemeenteNaam={naam}
          open={f === "open"}
          nominaties={nominaties.map(({ id, lngLat, weg, straat, steun, woonplaats, waarom }) => ({ id, lngLat, weg, straat, steun, woonplaats, waarom }))}
        />
      </section>

      <section className="wrap sectie">
        <h2>
          Nominaties in {naam}<span className="punt" aria-hidden="true">.</span>
        </h2>
        {nominaties.length === 0 ? (
          <p>Er zijn nog geen nominaties in {naam}. Wees de eerste.</p>
        ) : (
          <ol className="lijst">
            {nominaties.map((n, i) => (
              <li key={n.id} className="nominatie" id={`n-${n.id}`}>
                <h3>
                  {i + 1}. {n.weg ?? "Provinciale weg"}
                  {n.straat ? `, ${n.straat}` : ""}
                </h3>
                <p>{n.waarom}</p>
                <p className="klein">
                  <span className="teller">{n.steun}</span> {n.steun === 1 ? "steun" : "keer steun"}
                  {n.woonplaats ? ` · genomineerd door iemand uit ${n.woonplaats}` : ""}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="wrap sectie">
        <h2>
          Onze kandidaat<span className="punt" aria-hidden="true">.</span>
        </h2>
        {kandidaat ? (
          <div className="kandidaat">
            {kandidaat.foto ? (
              <img src={kandidaat.foto} alt={`Foto van ${kandidaat.naam}`} width={96} height={96} style={{ borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              <div className="foto-volgt">Foto volgt</div>
            )}
            <div>
              <strong>{kandidaat.naam}</strong>
              {kandidaat.quote && <p>&ldquo;{kandidaat.quote}&rdquo;</p>}
              <p className="klein">Staat bij de winnaar in de ochtendspits.</p>
            </div>
          </div>
        ) : (
          <div className="kandidaat">
            <div className="foto-volgt">Foto volgt</div>
            <p>Onze kandidaat voor {naam} maken wij binnenkort bekend. Die staat bij de winnaar in de ochtendspits.</p>
          </div>
        )}
      </section>
    </>
  );
}
