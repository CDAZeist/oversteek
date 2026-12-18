import Link from "next/link";
import { notFound } from "next/navigation";
import { provincie, provincieMeta, provincies } from "@/lib/config";
import { nominatiesVan, plekLabel } from "@/lib/nominaties";
import { ProvincieKaart } from "@/components/Kaarten";
import AanmeldFormulier from "@/components/AanmeldFormulier";
import GemeenteKiezer from "@/components/GemeenteKiezer";
import Stapel, { Punt } from "@/components/Stapel";
import Kandidaat, { KandidaatKaart } from "@/components/Kandidaat";
import { Terug } from "@/components/Iconen";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return provincies().map((p) => ({ provincie: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ provincie: string }> }) {
  const cfg = provincie((await params).provincie);
  return { title: cfg ? `Wijs het aan in ${cfg.naam} | CDA` : "Niet gevonden" };
}

export default async function ProvinciePagina({ params }: { params: Promise<{ provincie: string }> }) {
  const { provincie: slug } = await params;
  const cfg = provincie(slug);
  if (!cfg) notFound();

  if (!cfg.actief) {
    return (
      <section className="wrap sectie smal">
        <Stapel regels={["Provincie", cfg.naam]} />
        <h1>
          Jouw provincie doet binnenkort mee<Punt />
        </h1>
        <p className="lead">Wij starten de actie eerst in Utrecht. Wil je bericht als {cfg.naam} meedoet? Laat dan je e-mailadres achter.</p>
        <AanmeldFormulier provincie={slug} />
        <p><Link href="/#kies"><Terug className="inline" /> Kies een andere provincie</Link></p>
      </section>
    );
  }

  const meta = provincieMeta(slug);
  const alle = nominatiesVan(slug);
  const perGemeente = new Map<string, typeof alle>();
  for (const n of alle) perGemeente.set(n.gemeente, [...(perGemeente.get(n.gemeente) ?? []), n]);

  return (
    <>
      <section className="held">
        <div className="wrap held__in" style={{ gridTemplateColumns: "1fr" }}>
          <div>
            <Stapel regels={["Wijs het aan", `in ${cfg.naam}`]} />
            <h1>
              Waar is het hier gevaarlijk<span className="punt" aria-hidden="true">?</span>
            </h1>
            <p className="lead">{cfg.intro}</p>
            {meta && <GemeenteKiezer provincie={slug} gemeenten={meta.gemeenten} />}
          </div>
        </div>
      </section>

      <section className="wrap" aria-label="Kaart">
        {meta ? <ProvincieKaart provincie={slug} /> : <p>Nog geen kaartdata. Draai: npm run data -- {slug}</p>}
      </section>

      <section className="wrap sectie">
        <h2>
          Top 3 per gemeente<Punt />
        </h2>
        {perGemeente.size === 0 ? (
          <p className="lead">Er zijn nog geen nominaties. Kies je gemeente en nomineer als eerste.</p>
        ) : (
          <div className="top3">
            {meta?.gemeenten
              .filter((g) => perGemeente.has(g.slug))
              .map((g) => (
                <div key={g.slug} className="top3__gemeente">
                  <h3><Link href={`/${slug}/${g.slug}`}>{g.naam}<Punt /></Link></h3>
                  <ol>
                    {perGemeente.get(g.slug)!.slice(0, 3).map((n) => (
                      <li key={n.id}>
                        {plekLabel(n.soort)} op de {n.weg ?? n.straat ?? "provinciale weg"}
                        {n.weg && n.straat ? ` (${n.straat})` : ""}: <strong>{n.steun}</strong> steun
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
          </div>
        )}
      </section>

      <section className="vlak sectie" id="kandidaten">
        <div className="wrap">
          <h2>
            Onze kandidaten<Punt />
          </h2>
          <p className="lead">Zij willen namens jou in de Provinciale Staten. Bij de winnaar in hun gemeente staan zij in de ochtendspits.</p>
          {cfg.kandidaten.length === 0 ? (
            <Kandidaat plaats={cfg.naam} />
          ) : (
            <ol className="kandidaten">
              {[...cfg.kandidaten].sort((a, b) => a.plek - b.plek).map((k) => (
                <KandidaatKaart key={k.plek} k={k} />
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
