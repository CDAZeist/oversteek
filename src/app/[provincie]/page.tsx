import { notFound } from "next/navigation";
import { provincie, provincieMeta, provincies } from "@/lib/config";
import ProvincieKaart from "@/components/ProvincieKaart";

export function generateStaticParams() {
  return provincies().map((p) => ({ provincie: p.slug }));
}

export default async function ProvinciePagina({ params }: { params: Promise<{ provincie: string }> }) {
  const { provincie: slug } = await params;
  const cfg = provincie(slug);
  if (!cfg) notFound();
  const meta = provincieMeta(slug);

  return (
    <div className="wrap sectie">
      <h1>
        De gevaarlijkste oversteek van {cfg.naam}<span className="punt" aria-hidden="true">.</span>
      </h1>
      <p>{cfg.intro}</p>
      {meta ? (
        <>
          <ProvincieKaart provincie={slug} />
          <div className="cijfers">
            <div><strong>{meta.gemeenten.length}</strong>gemeenten</div>
            <div><strong>{meta.wegen.length}</strong>provinciale wegen</div>
          </div>
          <p className="klein">
            Data opgehaald op {new Date(meta.opgehaald).toLocaleDateString("nl-NL")}. Ongevallen: geregistreerde ongevallen{" "}
            {meta.ongevallenJaren.length ? `${meta.ongevallenJaren[0]} tot en met ${meta.ongevallenJaren.at(-1)}` : ""} (BRON, Rijkswaterstaat).
          </p>
        </>
      ) : (
        <p>Voor deze provincie is nog geen kaartdata. Draai eerst: npm run data -- {slug}</p>
      )}
    </div>
  );
}
