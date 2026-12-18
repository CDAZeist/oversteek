"use client";
import { useState } from "react";
import { Pijl } from "./Iconen";

export default function AanmeldFormulier({ provincie }: { provincie: string }) {
  const [status, setStatus] = useState<"" | "bezig" | "ok" | "fout">("");
  async function verstuur(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("bezig");
    const fd = new FormData(e.currentTarget);
    const r = await fetch("/api/aanmelden", { method: "POST", body: JSON.stringify({ provincie, email: fd.get("email"), website: fd.get("website") }) });
    setStatus(r.ok ? "ok" : "fout");
  }
  if (status === "ok")
    return (
      <div className="melding melding--ok" role="status">
        <strong>Dank je.</strong>
        <p>Wij mailen je zodra jouw provincie meedoet.</p>
      </div>
    );
  return (
    <form onSubmit={verstuur} className="formulier">
      <div className="veld">
        <label htmlFor="email">Jouw e-mailadres</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        <span className="hint">Wij gebruiken je e-mailadres alleen voor dit ene bericht.</span>
      </div>
      <div className="verborgen" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="knop" disabled={status === "bezig"}>Houd mij op de hoogte <Pijl /></button>
      {status === "fout" && <p className="melding" role="alert">Dat lukte niet. Controleer je e-mailadres en probeer het opnieuw.</p>}
    </form>
  );
}
