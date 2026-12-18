"use client";
import dynamic from "next/dynamic";

// Kaarten laden pas in de browser, na de tekst. Zo staat de pagina snel in beeld op 4G.
const laden = () => <div className="kaart kaart--laden" aria-hidden="true" />;
export const NederlandKaart = dynamic(() => import("./NederlandKaart"), { ssr: false, loading: () => <div className="nl-kaart" /> });
export const ProvincieKaart = dynamic(() => import("./ProvincieKaart"), { ssr: false, loading: laden });
export const Nomineren = dynamic(() => import("./Nomineren"), { ssr: false, loading: laden });
