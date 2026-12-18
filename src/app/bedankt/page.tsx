import Link from "next/link";
import { headers } from "next/headers";
import { vind } from "@/lib/nominaties";
import { provincie, provincieMeta } from "@/lib/config";
import DeelKnoppen from "@/components/DeelKnoppen";

export const dynamic = "force-dynamic";

export default async function Bedankt({ searchParams }: { searchParams: Promise<{ id?: string; steun?: string }> }) {
  const sp = await searchParams;
  const n = sp.id ? vind(sp.id) : undefined;
  const h = await headers();
  const basis = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const gemeenteNaam = n ? provincieMeta(n.provincie)?.gemeenten.find((g) => g.slug === n.gemeente)?.naam : undefined;
  const link = n ? `${basis}/${n.provincie}/${n.gemeente}#n-${n.id}` : basis;
  const plek = n?.weg ? `de oversteek bij de ${n.weg}` : "een gevaarlijke oversteek";
  const tekst = n
    ? `Ik ${sp.steun ? "steun" : "nomineer"} ${plek} in ${gemeenteNaam}. Steun jij ook?`
    : "Nomineer de gevaarlijkste oversteek in jouw gemeente.";

  return (
    <div className="wrap sectie">
      <h1>
        Bijna klaar<span className="punt" aria-hidden="true">.</span>
      </h1>
      <div className="melding">
        <strong>Kijk in je mail.</strong>
        <p>Wij stuurden je een mail met een link. Klik op die link. Pas dan telt je {sp.steun ? "steun" : "nominatie"}.</p>
      </div>
      <h2>
        Vraag anderen om steun<span className="punt" aria-hidden="true">.</span>
      </h2>
      <p>Hoe meer steun, hoe groter de kans dat deze oversteek wint. Deel het met je buren, de school of de sportclub.</p>
      <DeelKnoppen tekst={tekst} link={link} />
      {n && provincie(n.provincie) && (
        <p><Link href={`/${n.provincie}/${n.gemeente}`}>Terug naar {gemeenteNaam}</Link></p>
      )}
    </div>
  );
}
