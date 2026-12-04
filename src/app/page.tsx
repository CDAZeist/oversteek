import Link from "next/link";
import { provincies } from "@/lib/config";

export default function Home() {
  return (
    <div className="wrap sectie">
      <h1>
        Waar is het gevaarlijk oversteken<span className="punt" aria-hidden="true">?</span>
      </h1>
      <p>In welke provincie woon jij?</p>
      <ul>
        {provincies().map((p) => (
          <li key={p.slug}>
            <Link href={`/${p.slug}`}>{p.naam}</Link>
            {p.actief ? "" : " (doet binnenkort mee)"}
          </li>
        ))}
      </ul>
    </div>
  );
}
