import Link from "next/link";
import { notFound } from "next/navigation";
import { provincie, provincieMeta, provincies } from "@/lib/config";
import { nominatiesVan } from "@/lib/nominaties";
import ProvincieKaart from "@/components/ProvincieKaart";
import AanmeldFormulier from "@/components/AanmeldFormulier";
import GemeenteKiezer from "@/components/GemeenteKiezer";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return provincies().map((p) => ({ provincie: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ provincie: string }> }) {
  const cfg = provincie((await params).provincie);
  return { title: cfg ? `De gevaarlijkste oversteek van ${cfg.naam} | CDA` : "Niet gevonden" };
}

export default async function ProvinciePagina({ params }: { params: Promise<{ provincie: string }> }) {
  const { provincie: slug } = await params;
  const cfg = provincie(slug);
  if (!cfg) notFound();

  if (!cfg.actief) {
    return (
      <div className="wrap sectie">
        <h1>
          {cfg.naam} doet binnenkort mee<span className="punt" aria-hidden="true">.</span>
        </h1>
        <p className="lead">Wij starten de actie eerst in andere provincies. Wil je bericht als {cfg.naam} meedoet? Laat dan je e-mailadres achter.</p>
        <AanmeldFormulier provincie={slug} />
        <p><Link href="/">Kies een andere provincie</Link></p>
      </div>
    );
  }

  const meta = provincieMeta(slug);
  const alle = nominatiesVan(slug);
  const perGemeente = new Map<string, typeof alle>();
  for (const n of alle) perGemeente.set(n.gemeente, [...(perGemeente.get(n.gemeente) ?? []), n]);

  return (
    <>
      <section className="vlak">
        <div className="wrap">
          <h1>
            De gevaarlijkste oversteek van {cfg.naam}<span className="punt" aria-hidden="true">.</span>
          </h1>
          <p className="lead">{cfg.intro}</p>
          {meta && <GemeenteKiezer provincie={slug} gemeenten={meta.gemeenten} />}
        </div>
      </section>
      <section className="wrap sectie">
        {meta ? <ProvincieKaart provincie={slug} /> : <p>Nog geen kaartdata. Draai: npm run data -- {slug}</p>}
      </section>
      <section className="wrap sectie">
        <h2>
          Top 3 per gemeente<span className="punt" aria-hidden="true">.</span>
        </h2>
        {perGemeente.size === 0 ? (
          <p>Er zijn nog geen nominaties. Kies je gemeente en nomineer als eerste.</p>
        ) : (
          <div className="lijst">
            {meta?.gemeenten
              .filter((g) => perGemeente.has(g.slug))
              .map((g) => (
                <div key={g.slug} className="nominatie">
                  <h3><Link href={`/${slug}/${g.slug}`}>{g.naam}</Link></h3>
                  <ol>
                    {perGemeente.get(g.slug)!.slice(0, 3).map((n) => (
                      <li key={n.id}>
                        {n.weg ?? "Provinciale weg"}
                        {n.straat ? `, ${n.straat}` : ""}: {n.steun} {n.steun === 1 ? "steun" : "keer steun"}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
          </div>
        )}
      </section>
      <section className="wrap sectie">
        <h2>
          Onze kandidaten<span className="punt" aria-hidden="true">.</span>
        </h2>
        {cfg.kandidaten.length === 0 ? (
          <p>De kandidaten volgen binnenkort.</p>
        ) : (
          <ul className="lijst">
            {cfg.kandidaten.map((k) => (
              <li key={k.naam} className="kandidaat">
                {k.foto ? <img src={k.foto} alt={`Foto van ${k.naam}`} width={96} height={96} style={{ borderRadius: "50%", objectFit: "cover" }} /> : <div className="foto-volgt">Foto volgt</div>}
                <div>
                  <strong>{k.naam}</strong>
                  {k.quote && <p>&ldquo;{k.quote}&rdquo;</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
