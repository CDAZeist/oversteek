"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PLEKKEN } from "@/lib/nominaties";
import type { Lid } from "@/lib/raadsleden";
import { LidKaart } from "./Kandidaat";
import { Pijl } from "./Iconen";

type Props = { provincie: string; gemeente: string; gemeenteNaam: string; leden: Lid[]; lngLat: [number, number] };

/** Plek ligt niet aan een provinciale weg: verwijs naar de lokale CDA-afdeling, met gezichten en een formulier. */
export default function LokaleMelding({ provincie, gemeente, gemeenteNaam, leden, lngLat }: Props) {
  const [open, setOpen] = useState(false);
  const [klaar, setKlaar] = useState(false);
  const [tekens, setTekens] = useState(0);
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const dank = useRef<HTMLDivElement>(null);

  // Alleen "raadsleden" zeggen als er ook raadsleden bekend zijn. Anders noemen we de afdeling.
  const raad = leden.some((l) => l.rol === "Fractievoorzitter" || l.rol === "Raadslid" || l.rol === "Fractielid");
  const wie = raad ? `Onze raadsleden in ${gemeenteNaam}` : `CDA ${gemeenteNaam}`;

  useEffect(() => {
    if (open) form.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, [open]);
  useEffect(() => {
    if (klaar) dank.current?.focus();
  }, [klaar]);

  async function verstuur(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFout(null);
    const fd = new FormData(e.currentTarget);
    fd.set("extra", JSON.stringify({ provincie, gemeente, lngLat }));
    setBezig(true);
    try {
      const r = await fetch("/api/melding", { method: "POST", body: fd });
      const d = await r.json().catch(() => ({}));
      if (r.ok) setKlaar(true);
      else setFout(d.fout ?? "Er ging iets mis. Probeer het opnieuw.");
    } catch {
      setFout("Er ging iets mis. Controleer je internet en probeer het opnieuw.");
    } finally {
      setBezig(false);
    }
  }

  if (klaar)
    return (
      <div className="melding melding--ok" role="status" tabIndex={-1} ref={dank}>
        <strong>Bedankt.</strong>
        <p>{wie} {raad ? "lezen" : "leest"} jouw melding.</p>
      </div>
    );

  return (
    <>
      <div className="melding">
        <strong>Deze plek is niet van de provincie.</strong>
        <p>
          Deze plek ligt niet aan een provinciale weg. Hier beslist de gemeente of het waterschap over. {wie} {raad ? "pakken" : "pakt"} het graag op.
        </p>
        {leden.length > 0 && (
          <ul className="gezichten">
            {leden.slice(0, 3).map((l) => <LidKaart key={l.naam} lid={l} />)}
          </ul>
        )}
        {!open && (
          <p>
            <button type="button" className="knop" onClick={() => setOpen(true)}>
              {raad ? "Meld het bij onze raadsleden" : `Meld het bij CDA ${gemeenteNaam}`} <Pijl />
            </button>
          </p>
        )}
        <p className="hint">Toch een provinciale weg bedoeld? Tik dan op een groene weg.</p>
      </div>

      {open && (
        <form onSubmit={verstuur} className="formulier" aria-label={`Melding voor CDA ${gemeenteNaam}`} ref={form}>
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
            <label htmlFor="m-waarom">Waarom is het hier gevaarlijk?</label>
            <textarea id="m-waarom" name="waarom" required maxLength={500} aria-describedby="m-waarom-hint" onChange={(e) => setTekens(e.target.value.length)} />
            <span id="m-waarom-hint" className="hint teken">Nog {500 - tekens} tekens</span>
          </div>
          <div className="veld">
            <label htmlFor="m-naam">Naam</label>
            <input id="m-naam" name="naam" type="text" autoComplete="name" required maxLength={100} />
          </div>
          <div className="veld">
            <label htmlFor="m-email">E-mailadres</label>
            <input id="m-email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="veld">
            <label htmlFor="m-postcode">Postcode</label>
            <input id="m-postcode" name="postcode" type="text" autoComplete="postal-code" required pattern="[1-9][0-9]{3} ?[A-Za-z]{2}" style={{ maxWidth: "10rem" }} />
          </div>
          <label className="vink">
            <input type="checkbox" name="contact" value="ja" required />
            CDA {gemeenteNaam} mag contact met mij opnemen
          </label>
          <div className="verborgen" aria-hidden="true">
            <label htmlFor="m-website">Website</label>
            <input id="m-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          {fout && <p className="melding" role="alert">{fout}</p>}
          <p>
            <button className="knop knop--blok" disabled={bezig}>Verstuur mijn melding <Pijl /></button>
          </p>
          <p className="hint">
            Lees in onze <Link href="/privacy">privacyverklaring</Link> wat wij met je gegevens doen.
          </p>
        </form>
      )}
    </>
  );
}
