import Link from "next/link";

export default function Footer() {
  return (
    <footer className="voet">
      <div className="wrap voet__in">
        <p>Dit is een actie van het CDA.</p>
        <ul>
          <li><Link href="/privacy">Privacyverklaring</Link></li>
          <li><a href="https://www.cda.nl/word-lid">Word lid</a></li>
          <li><a href="https://www.cda.nl/doe-mee">Doe mee</a></li>
        </ul>
      </div>
    </footer>
  );
}
