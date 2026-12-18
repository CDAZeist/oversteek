import Link from "next/link";
import { provincies } from "@/lib/config";
import { fase, periode } from "@/lib/fase";
import NederlandKaart from "@/components/NederlandKaart";
import LocatieKnop from "@/components/LocatieKnop";

export default function Home() {
  const lijst = provincies().map(({ slug, naam, actief }) => ({ slug, naam, actief }));
  const f = fase();
  return (
    <>
      <section className="vlak">
        <div className="wrap">
          <h1>
            Waar is oversteken gevaarlijk<span className="punt" aria-hidden="true">?</span>
          </h1>
          <p className="lead">
            Jij weet waar het gevaarlijk is om over te steken. Nomineer die plek op een provinciale weg in jouw gemeente. Bij de
            winnaar staat onze kandidaat in de ochtendspits. Na de verkiezingen gaan wij met jouw lijst aan de slag.
          </p>
          <p className="klein">
            {f === "voor" && `Nomineren kan van ${periode} 2027.`}
            {f === "open" && `Nomineren kan tot en met 31 januari.`}
            {(f === "gesloten" || f === "uitslag") && "Nomineren is gesloten. Bekijk de winnaar in jouw gemeente."}
          </p>
        </div>
      </section>
      <section className="wrap sectie">
        <h2 id="kies">
          In welke provincie woon jij<span className="punt" aria-hidden="true">?</span>
        </h2>
        <LocatieKnop />
        <div className="kies">
          <NederlandKaart provincies={lijst} />
          <ul className="provincies" aria-labelledby="kies">
            {lijst.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`} className={p.actief ? "provknop provknop--actief" : "provknop"}>
                  {p.naam}
                  {!p.actief && <span className="klein"> binnenkort</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
