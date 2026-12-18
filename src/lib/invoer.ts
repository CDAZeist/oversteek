import { PLEKKEN, WIE, type Plek, type Wie } from "./nominaties";

export type Persoon = { naam: string; email: string; postcode: string; uitslag: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE = /^[1-9][0-9]{3} ?[A-Za-z]{2}$/;

export function leesPersoon(fd: FormData): Persoon | string {
  const naam = String(fd.get("naam") ?? "").trim().slice(0, 100);
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const postcode = String(fd.get("postcode") ?? "").trim().toUpperCase().replace(/\s/g, "");
  if (!naam) return "Vul je naam in.";
  if (!EMAIL.test(email)) return "Vul een geldig e-mailadres in.";
  if (!POSTCODE.test(postcode)) return "Vul een geldige postcode in, bijvoorbeeld 3417 AB.";
  return { naam, email, postcode, uitslag: fd.get("uitslag") === "ja" };
}

export function leesPlek(fd: FormData): Plek | null {
  const v = String(fd.get("soort") ?? "");
  return PLEKKEN.some((p) => p.id === v) ? (v as Plek) : null;
}

export function leesWie(fd: FormData): Wie[] {
  const geldig = new Set(WIE.map((w) => w.id));
  return fd.getAll("wie").map(String).filter((w): w is Wie => geldig.has(w as Wie));
}
