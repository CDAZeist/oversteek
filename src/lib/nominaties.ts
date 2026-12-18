/**
 * Opslag van nominaties en steun.
 * TIJDELIJK: in het geheugen van de server, alleen voor stap 3. In stap 4 komt Supabase hiervoor in de plaats.
 */
export type Wie = "schoolkinderen" | "fietsers" | "ouderen" | "landbouwverkeer" | "anders";
export const WIE: { id: Wie; label: string }[] = [
  { id: "schoolkinderen", label: "Schoolkinderen" },
  { id: "fietsers", label: "Fietsers" },
  { id: "ouderen", label: "Ouderen" },
  { id: "landbouwverkeer", label: "Landbouwverkeer" },
  { id: "anders", label: "Anders" },
];

export type Plek = "oversteek" | "kruising" | "rotonde" | "bocht" | "fietspad" | "inhalen" | "anders";
export const PLEKKEN: { id: Plek; label: string }[] = [
  { id: "oversteek", label: "Oversteek" },
  { id: "kruising", label: "Kruising" },
  { id: "rotonde", label: "Rotonde" },
  { id: "bocht", label: "Bocht" },
  { id: "fietspad", label: "Fietspad langs de weg" },
  { id: "inhalen", label: "Inhalen" },
  { id: "anders", label: "Anders" },
];
export const plekLabel = (p: Plek) => PLEKKEN.find((x) => x.id === p)?.label ?? "Anders";

export type Nominatie = {
  id: string;
  provincie: string;
  gemeente: string;
  lngLat: [number, number];
  weg: string | null;
  straat: string | null;
  wvk: number;
  soort: Plek;
  waarom: string;
  wie: Wie[];
  woonplaats: string | null;
  steun: number;
  status: "wacht" | "goedgekeurd" | "afgekeurd";
  aangemaakt: string;
};

type Store = { nominaties: Nominatie[] };
const g = globalThis as unknown as { __oversteek?: Store };
const store: Store = (g.__oversteek ??= { nominaties: [] });

/** Zichtbaar voor bezoekers: alleen goedgekeurd. In stap 3 tonen we ook "wacht", zodat je de route kunt testen. */
const zichtbaar = (n: Nominatie) => n.status === "goedgekeurd" || (process.env.TOON_ONGEKEURD === "1" && n.status === "wacht");

export function nominatiesVan(provincie: string, gemeente?: string): Nominatie[] {
  return store.nominaties
    .filter((n) => n.provincie === provincie && (!gemeente || n.gemeente === gemeente) && zichtbaar(n))
    .sort((a, b) => b.steun - a.steun || a.aangemaakt.localeCompare(b.aangemaakt));
}

export function voegToe(n: Omit<Nominatie, "id" | "steun" | "status" | "aangemaakt">): Nominatie {
  const nieuw: Nominatie = { ...n, id: crypto.randomUUID(), steun: 1, status: "wacht", aangemaakt: new Date().toISOString() };
  store.nominaties.push(nieuw);
  return nieuw;
}

export function steun(id: string): Nominatie | undefined {
  const n = store.nominaties.find((x) => x.id === id);
  if (n) n.steun++;
  return n;
}

export function vind(id: string) {
  return store.nominaties.find((x) => x.id === id);
}
