"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Locatie } from "./Iconen";

export default function LocatieKnop() {
  const router = useRouter();
  const [melding, setMelding] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);

  function zoek() {
    if (!navigator.geolocation) return setMelding("Je browser kan je locatie niet doorgeven. Kies je provincie hieronder.");
    setBezig(true);
    setMelding("We zoeken je locatie.");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const r = await fetch(`/api/locatie?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
        const d = await r.json();
        setBezig(false);
        if (!r.ok) return setMelding(d.fout ?? "We vonden geen gemeente bij je locatie.");
        setMelding(`Je bent in ${d.gemeenteNaam}, provincie ${d.provincieNaam}.`);
        router.push(d.actief ? `/${d.provincie}/${d.gemeente}` : `/${d.provincie}`);
      },
      () => {
        setBezig(false);
        setMelding("We konden je locatie niet ophalen. Kies je provincie hieronder.");
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  return (
    <div>
      <button type="button" className="knop knop--rand" onClick={zoek} disabled={bezig}>
        <Locatie /> Gebruik mijn locatie
      </button>
      <p role="status" aria-live="polite" className="hint" style={{ marginTop: ".5rem" }}>{melding}</p>
    </div>
  );
}
