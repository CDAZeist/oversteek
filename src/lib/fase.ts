import campagne from "../../config/campagne.json";

export type Fase = "voor" | "open" | "gesloten" | "uitslag";

/** In welke fase zit de campagne? Voor testen: zet FASE=open in de omgeving. */
export function fase(nu = new Date()): Fase {
  const override = process.env.FASE ?? process.env.NEXT_PUBLIC_FASE;
  if (override === "voor" || override === "open" || override === "gesloten" || override === "uitslag") return override;
  if (nu < new Date(campagne.nominerenStart)) return "voor";
  if (nu <= new Date(campagne.nominerenEind)) return "open";
  if (nu < new Date(campagne.uitslagVanaf)) return "gesloten";
  return "uitslag";
}

const d = (s: string) => new Date(s).toLocaleDateString("nl-NL", { day: "numeric", month: "long", timeZone: "Europe/Amsterdam" });
export const periode = `${d(campagne.nominerenStart)} tot en met ${d(campagne.nominerenEind)}`;
export const startDatum = d(campagne.nominerenStart);
