"use client";
import { useState } from "react";

export default function AanmeldFormulier({ provincie }: { provincie: string }) {
  const [status, setStatus] = useState<"" | "bezig" | "ok" | "fout">("");
  async function verstuur(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("bezig");
    const fd = new FormData(e.currentTarget);
    const r = await fetch("/api/aanmelden", { method: "POST", body: JSON.stringify({ provincie, email: fd.get("email"), website: fd.get("website") }) });
    setStatus(r.ok ? "ok" : "fout");
  }
  if (status === "ok") return <p className="melding melding--ok" role="status">Dank je. Wij mailen je zodra jouw provincie meedoet.</p>;
  return (
    <form onSubmit={verstuur} noValidate={false}>
      <div className="veld">
        <label htmlFor="email">Jouw e-mailadres</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="verborgen" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="knop" disabled={status === "bezig"}>Houd mij op de hoogte</button>
      {status === "fout" && <p className="melding" role="alert">Dat lukte niet. Controleer je e-mailadres en probeer het opnieuw.</p>}
      <p className="hint">Wij gebruiken je e-mailadres alleen voor dit bericht. Daarna verwijderen wij het.</p>
    </form>
  );
}
