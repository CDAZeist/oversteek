import Link from "next/link";
import { headers } from "next/headers";
import { vind } from "@/lib/nominaties";
import { provincie, provincieMeta } from "@/lib/config";
import DeelKnoppen from "@/components/DeelKnoppen";
import { Punt } from "@/components/Stapel";
import { Vink } from "@/components/Iconen";

export const dynamic = "force-dynamic";

export default async function Bedankt({ searchParams }: { searchParams: Promise<{ id?: string; steun?: string }> }) {
  const sp = await searchParams;
  const n = sp.id ? vind(sp.id) : undefined;
  const h = await headers();
  const basis = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const gemeenteNaam = n ? provincieMeta(n.provincie)?.gemeenten.find((g) => g.slug === n.gemeente)?.naam : undefined;
  const link = n ? `${basis}/${n.provincie}/${n.gemeente}#n-${n.id}` : basis;
  const plek = n?.weg ? `een gevaarlijke plek op de ${n.weg}` : "een gevaarlijke plek";
  const tekst = n
    ? `${sp.steun ? "Ik steun" : "Ik wijs"} ${plek} in ${gemeenteNaam}${sp.steun ? "" : " aan"}. Steun jij ook?`
    : "Waar is het gevaarlijk op de N-weg in jouw gemeente? Wijs het aan.";

  return (
    <section className="wrap sectie smal">
      <div className="vink-groot" aria-hidden="true"><Vink className="groot" /></div>
      <h1>
        Bijna klaar<Punt />
      </h1>
      <div className="melding">
        <strong>Kijk nu in je mail.</strong>
        <p>Wij stuurden je een mail met een link. Klik op die link. Pas dan telt je {sp.steun ? "steun" : "plek"}. Geen mail gezien? Kijk ook bij ongewenste mail.</p>
      </div>
      <h2>
        Vraag anderen om steun<Punt />
      </h2>
      <p className="lead">Hoe meer steun, hoe groter de kans dat deze plek wint. Deel hem met je buren, de school of de sportclub.</p>
      <DeelKnoppen tekst={tekst} link={link} />
      {n && provincie(n.provincie) && (
        <p style={{ marginTop: "2rem" }}><Link href={`/${n.provincie}/${n.gemeente}`}>Terug naar {gemeenteNaam}</Link></p>
      )}
    </section>
  );
}
