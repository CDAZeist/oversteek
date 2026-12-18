import type { Persoon } from "./invoer";
import type { Plek } from "./nominaties";

/**
 * Meldingen over plekken die niet aan een provinciale weg liggen, voor de lokale CDA-afdeling.
 * Los van de nominaties: ze tellen niet mee en staan niet op de kaart.
 * TIJDELIJK: in het geheugen van de server. In stap 4 komt Supabase hiervoor in de plaats
 * en gaan alle meldingen naar het verzameladres (meldingenNaar in config/campagne.json).
 */
export type Melding = {
  id: string;
  provincie: string;
  gemeente: string;
  lngLat: [number, number];
  soort: Plek;
  waarom: string;
  persoon: Pick<Persoon, "naam" | "email" | "postcode">;
  aangemaakt: string;
};

const g = globalThis as unknown as { __meldingen?: Melding[] };
const store: Melding[] = (g.__meldingen ??= []);

export function voegMeldingToe(m: Omit<Melding, "id" | "aangemaakt">): Melding {
  const nieuw: Melding = { ...m, id: crypto.randomUUID(), aangemaakt: new Date().toISOString() };
  store.push(nieuw);
  return nieuw;
}
