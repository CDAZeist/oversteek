import Link from "next/link";
import Logo from "./Logo";
import { Vink } from "./Iconen";

export default function Header() {
  return (
    <header className="kop">
      <div className="wrap kop__in">
        <div className="kop__links">
          <a href="https://www.cda.nl" aria-label="Naar cda.nl">
            <Logo className="logo" titel="CDA" />
          </a>
          <Link href="/" className="kop__naam" style={{ textDecoration: "none" }}>
            Wijs het aan<span className="punt">.</span>
            <small>Een actie van het CDA</small>
          </Link>
        </div>
        <div className="kop__rechts">
          <a className="knop knop--oranje" href="https://www.cda.nl/lid-worden/" aria-label="Sluit je aan bij het CDA">
            <span>Sluit je aan</span>
            <Vink />
          </a>
        </div>
      </div>
    </header>
  );
}
