"use client";
import { useState } from "react";
import Link from "next/link";
import { PLEKKEN, WIE } from "@/lib/nominaties";
import { Pijl } from "./Iconen";

type Props =
  | { soort: "nominatie"; extra: { provincie: string; gemeente: string; lngLat: [number, number] }; onKlaar: (id: string) => void }
  | { soort: "steun"; extra: { nominatie: string }; onKlaar: (id: string) => void };

const MAX_FOTO = 10 * 1024 * 1024;

export default function NominatieFormulier({ soort, extra, onKlaar }: Props) {
  const [tekens, setTekens] = useState(0);
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);

  async function verstuur(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFout(null);
    const fd = new FormData(e.currentTarget);
    const foto = fd.get("foto");
    if (foto instanceof File && foto.size > MAX_FOTO) return setFout("De foto is groter dan 10 MB. Kies een kleinere foto.");
    if (foto instanceof File && foto.size === 0) fd.delete("foto");
    fd.set("extra", JSON.stringify(extra));
    setBezig(true);
    const r = await fetch(soort === "nominatie" ? "/api/nominatie" : "/api/steun", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    setBezig(false);
    if (!r.ok) return setFout(d.fout ?? "Er ging iets mis. Probeer het opnieuw.");
    onKlaar(d.id);
  }

  return (
    <form onSubmit={verstuur} className="formulier" aria-label={soort === "nominatie" ? "Nominatie" : "Steun"}>
      {soort === "nominatie" && (
        <>
          <fieldset className="veld">
            <legend>Wat voor plek is het?</legend>
            <div className="vinkjes">
              {PLEKKEN.map((p) => (
                <label key={p.id} className="vinkpil">
                  <input type="radio" name="soort" value={p.id} required />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="veld">
            <label htmlFor="waarom">Waarom is het hier gevaarlijk?</label>
            <textarea id="waarom" name="waarom" required maxLength={500} aria-describedby="waarom-hint" onChange={(e) => setTekens(e.target.value.length)} />
            <span id="waarom-hint" className="hint teken">Nog {500 - tekens} tekens</span>
          </div>
          <fieldset className="veld">
            <legend>Wie heeft er last van?</legend>
            <span className="hint">Kies er een of meer.</span>
            <div className="vinkjes">
              {WIE.map((w) => (
                <label key={w.id} className="vinkpil">
                  <input type="checkbox" name="wie" value={w.id} />
                  <span>{w.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="veld">
            <label htmlFor="foto">Foto van de plek <span className="hint">(mag je overslaan)</span></label>
            <input id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/heic,image/webp" />
            <span className="hint">Maximaal 10 MB. Wij halen de locatie- en toestelgegevens uit de foto.</span>
          </div>
        </>
      )}
      <div className="veld">
        <label htmlFor="naam">Naam</label>
        <input id="naam" name="naam" type="text" autoComplete="name" required />
        <span className="hint">Wij tonen je naam nergens op de site.</span>
      </div>
      <div className="veld">
        <label htmlFor="email">E-mailadres</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        <span className="hint">Je krijgt een mail. Pas na de klik in die mail telt je {soort === "nominatie" ? "plek" : "steun"}.</span>
      </div>
      <div className="veld">
        <label htmlFor="postcode">Postcode</label>
        <input id="postcode" name="postcode" type="text" autoComplete="postal-code" required pattern="[1-9][0-9]{3} ?[A-Za-z]{2}" inputMode="text" style={{ maxWidth: "10rem" }} />
      </div>
      <label className="vink">
        <input type="checkbox" name="uitslag" value="ja" />
        Stuur mij de uitslag
      </label>
      <div className="verborgen" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {fout && <p className="melding" role="alert">{fout}</p>}
      <p>
        <button className="knop knop--blok" disabled={bezig}>
          {soort === "nominatie" ? "Wijs deze plek aan" : "Steun deze plek"} <Pijl />
        </button>
      </p>
      <p className="hint">
        Lees in onze <Link href="/privacy">privacyverklaring</Link> wat wij met je gegevens doen.
      </p>
    </form>
  );
}
