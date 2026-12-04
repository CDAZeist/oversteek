import Link from "next/link";

export default function Header() {
  return (
    <header className="kop">
      <div className="wrap kop__in">
        <a href="https://www.cda.nl" className="logo" aria-label="CDA, naar cda.nl">
          {/* Tijdelijk woordmerk. Vervang door het officiële logo (public/cda-logo.svg). */}
          <span aria-hidden="true">CDA</span>
        </a>
        <Link href="/" className="kop__titel">De gevaarlijkste oversteek</Link>
      </div>
    </header>
  );
}
