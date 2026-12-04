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
            <a href={`/${p.slug}`}>{p.naam}</a>
            {p.actief ? "" : " (doet binnenkort mee)"}
          </li>
        ))}
      </ul>
    </div>
  );
}
