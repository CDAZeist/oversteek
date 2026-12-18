import Link from "next/link";
import Logo from "./Logo";
import { Pijl, Vink } from "./Iconen";
import { Punt } from "./Stapel";
import { provincies } from "@/lib/config";

export default function Footer() {
  // Onze kandidaten: de provinciale kandidaten. Doet er meer dan één provincie mee, dan eerst een provincie kiezen.
  const actief = provincies().filter((p) => p.actief);
  const mensen = actief.length === 1 ? `/${actief[0].slug}#kandidaten` : "/#kies";
  return (
    <footer className="voet">
      <div className="voet__boog" aria-hidden="true">
        <svg className="boog" viewBox="0 0 1440 72" preserveAspectRatio="none">
          <path d="M0 72C240 24 480 0 720 0s480 24 720 72Z" fill="#3c415d" />
        </svg>
        <a href="https://www.cda.nl" className="voet__logo" tabIndex={-1}>
          <Logo titel="CDA" />
        </a>
      </div>
      <div className="voet__blauw">
        <div className="wrap voet__grid">
          <div>
            <h2>
              Samen maken we de weg veilig<Punt />
            </h2>
            <p>Wij willen dat iedereen veilig kan oversteken. In de stad en in het buitengebied. Doe mee en help ons.</p>
            <div className="knoppen">
              <a className="knop knop--oranje" href="https://www.cda.nl/lid-worden/">
                Word lid van het CDA <Vink />
              </a>
              <a className="knop knop--rand" href="https://www.cda.nl/actief-binnen-het-cda/">
                Doe mee <Pijl />
              </a>
            </div>
          </div>
          <ul className="voet__groot">
            <li><Link href="/#kies">Wijs het aan<Punt /></Link></li>
            <li><Link href="/#zo-werkt-het">Zo werkt het<Punt /></Link></li>
            <li><Link href={mensen}>Onze kandidaten<Punt /></Link></li>
            <li><a href="https://www.cda.nl/themas/">Onze oplossingen<Punt /></a></li>
          </ul>
          <ul className="voet__klein">
            <li><a href="https://www.cda.nl/lid-worden/">Word lid</a></li>
            <li><a href="https://www.cda.nl/actief-binnen-het-cda/">Doe mee</a></li>
            <li><a href="https://www.cda.nl/afdelingen/">Afdelingen</a></li>
            <li><a href="https://www.cda.nl/contact/">Contact</a></li>
            <li><a href="https://www.cda.nl">Naar cda.nl</a></li>
          </ul>
        </div>
      </div>
      <div className="voet__balk">
        <div className="wrap">
          <span>Deze actie is van het CDA. © 2026 CDA.</span>
          <ul>
            <li><Link href="/privacy">Privacyverklaring<Punt /></Link></li>
            <li><span>Wij gebruiken geen trackingcookies<Punt /></span></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
