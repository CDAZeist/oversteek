import type { Kandidaat as K } from "@/lib/config";
import { Punt } from "./Stapel";

export default function Kandidaat({ kandidaat, plaats }: { kandidaat?: K; plaats: string }) {
  return (
    <div className="kandidaat">
      <div className="portret">
        {kandidaat?.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={kandidaat.foto} alt={`Foto van ${kandidaat.naam}`} width={192} height={192} />
        ) : (
          <div className="leeg">Foto volgt</div>
        )}
      </div>
      <div>
        {kandidaat ? (
          <>
            {kandidaat.quote && <p className="quote">&ldquo;{kandidaat.quote}&rdquo;</p>}
            <p><strong>{kandidaat.naam}</strong>, kandidaat voor de Provinciale Staten</p>
          </>
        ) : (
          <>
            <p className="quote">Onze kandidaat voor {plaats} maken wij snel bekend<Punt /></p>
            <p>Die staat bij de winnaar in de ochtendspits.</p>
          </>
        )}
      </div>
    </div>
  );
}
