import Link from "next/link";
import { provincies } from "@/lib/config";
import { fase, periode } from "@/lib/fase";
import { NederlandKaart } from "@/components/Kaarten";
import LocatieKnop from "@/components/LocatieKnop";
import Stapel, { Punt, Vraag } from "@/components/Stapel";
import HeldBeeld from "@/components/HeldBeeld";
import { Pijl } from "@/components/Iconen";

export default function Home() {
  const lijst = provincies()
    .map(({ slug, naam, actief }) => ({ slug, naam, actief }))
    .sort((a, b) => Number(b.actief) - Number(a.actief));
  const f = fase();
  return (
    <>
      <section className="held">
        <div className="wrap held__in">
          <div>
            <Stapel regels={["De gevaarlijkste", "oversteek"]} />
            <h1>
              Jij weet waar het misgaat<Punt />
            </h1>
            <p className="lead">
              Auto&apos;s die hard rijden. Kinderen die naar school fietsen. Een trekker die net de hoek om komt. Jij kent de plek waar
              oversteken eng is. Nomineer die plek. Bij de winnaar in jouw gemeente staat onze kandidaat in de ochtendspits.
            </p>
            <div className="knoppen">
              <Link className="knop" href="#kies">
                Nomineer jouw oversteek <Pijl />
              </Link>
              <Link className="knop knop--rand" href="#zo-werkt-het">
                Zo werkt het <Pijl />
              </Link>
            </div>
            <p className="klein" style={{ marginTop: "1rem" }}>
              {f === "voor" && `Nomineren kan van ${periode} 2027.`}
              {f === "open" && "Nomineren kan tot en met 31 januari."}
              {(f === "gesloten" || f === "uitslag") && "Nomineren is gesloten. Bekijk de winnaar in jouw gemeente."}
            </p>
          </div>
          <HeldBeeld />
        </div>
      </section>

      <section className="vlak sectie" id="zo-werkt-het">
        <div className="wrap">
          <h2>
            Zo werkt het<Punt />
          </h2>
          <ol className="stappen">
            <li>
              <div>
                <h3>Tik de plek aan<Punt /></h3>
                <p>Zoek de oversteek op de kaart van jouw gemeente. Het moet een provinciale weg zijn.</p>
              </div>
            </li>
            <li>
              <div>
                <h3>Vertel waarom<Punt /></h3>
                <p>Schrijf kort waarom het daar gevaarlijk is. Een foto mag ook. Het kost je twee minuten.</p>
              </div>
            </li>
            <li>
              <div>
                <h3>Vraag om steun<Punt /></h3>
                <p>Deel je nominatie met buren en vrienden. De oversteek met de meeste steun wint.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="wrap sectie" id="kies">
        <h2>
          In welke provincie woon jij<Vraag />
        </h2>
        <LocatieKnop />
        <div className="kies">
          <NederlandKaart provincies={lijst} />
          <div>
            <ul className="chips" aria-label="Kies je provincie">
              {lijst.map((p) => (
                <li key={p.slug}>
                  <Link href={`/${p.slug}`} className={p.actief ? "chip chip--actief" : "chip"}>
                    {p.naam}
                    {p.actief ? <Pijl className="chip__pijl" /> : <small>binnenkort</small>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="vlak sectie">
        <div className="wrap smal">
          <h2>
            Waarom provinciale wegen<Vraag />
          </h2>
          <p className="lead">
            Over de N-wegen beslist de provincie. Op 17 maart 2027 kies jij wie daar in de Provinciale Staten zit. Wij willen weten
            waar jij je zorgen over maakt. Na de verkiezingen gaat onze Statenfractie met jouw lijst aan de slag.
          </p>
        </div>
      </section>
    </>
  );
}
