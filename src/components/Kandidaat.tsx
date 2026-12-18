import type { Kandidaat as K } from "@/lib/config";
import type { Lid } from "@/lib/raadsleden";
import { Punt } from "./Stapel";

const initialen = (naam: string) =>
  naam
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join("");

function Portret({ k, klein }: { k: Pick<K, "naam" | "foto">; klein?: boolean }) {
  return (
    <div className={klein ? "portret portret--klein" : "portret"}>
      {k.foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={k.foto} alt={`Foto van ${k.naam}`} width={192} height={192} />
      ) : (
        <div className="leeg" aria-hidden="true"><span className="initialen">{initialen(k.naam)}</span></div>
      )}
    </div>
  );
}

/** Kaartje in het overzicht van alle kandidaten. */
export function KandidaatKaart({ k }: { k: K }) {
  return (
    <li className="kkaart">
      <Portret k={k} klein />
      <div>
        <span className="kkaart__nr">{k.plek}</span>
        {k.lijsttrekker && <span className="kkaart__label">Lijsttrekker</span>}
        <h3>{k.naam}</h3>
        <p className="hint">{k.woonplaats}</p>
      </div>
    </li>
  );
}

/** Kaartje van een lokaal raadslid. Zonder foto tonen we initialen in een groene cirkel. */
export function LidKaart({ lid }: { lid: Lid }) {
  return (
    <li className="kkaart kkaart--lid">
      <Portret k={lid} klein />
      <div>
        <h3>{lid.naam}</h3>
        <p className="hint">{lid.rol}</p>
      </div>
    </li>
  );
}

/** Groot blok op de gemeentepagina. */
export default function Kandidaat({ kandidaat, plaats }: { kandidaat?: K; plaats: string }) {
  if (!kandidaat)
    return (
      <div className="kandidaat">
        <div className="portret"><div className="leeg">Volgt</div></div>
        <div>
          <p className="quote">Wie er in {plaats} bij de winnaar staat, maken wij snel bekend<Punt /></p>
          <p>Een van onze kandidaten staat daar in de ochtendspits.</p>
        </div>
      </div>
    );
  return (
    <div className="kandidaat">
      <Portret k={kandidaat} />
      <div>
        <p className="quote">{kandidaat.naam}<Punt /></p>
        {kandidaat.quote && <p className="lead">&ldquo;{kandidaat.quote}&rdquo;</p>}
        <p>
          Nummer {kandidaat.plek} op onze lijst{kandidaat.lijsttrekker ? " en onze lijsttrekker" : ""}. Woont in {kandidaat.woonplaats}.
        </p>
      </div>
    </div>
  );
}
