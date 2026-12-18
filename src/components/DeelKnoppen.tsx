"use client";
import { useState } from "react";
import { Pijl } from "./Iconen";

export default function DeelKnoppen({ tekst, link }: { tekst: string; link: string }) {
  const [gekopieerd, setGekopieerd] = useState(false);
  return (
    <div className="deel">
      <a className="knop knop--whatsapp" href={`https://wa.me/?text=${encodeURIComponent(`${tekst} ${link}`)}`} target="_blank" rel="noopener">
        Deel via WhatsApp <Pijl />
      </a>
      <a className="knop knop--rand" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`} target="_blank" rel="noopener">
        Deel via Facebook <Pijl />
      </a>
      <button
        type="button"
        className="knop knop--rand"
        onClick={async () => {
          await navigator.clipboard.writeText(`${tekst} ${link}`);
          setGekopieerd(true);
        }}
      >
        Kopieer de link
      </button>
      <p role="status" className="hint">{gekopieerd ? "De link staat klaar om te plakken." : ""}</p>
    </div>
  );
}
