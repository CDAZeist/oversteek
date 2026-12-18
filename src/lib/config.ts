import fs from "node:fs";
import path from "node:path";
import campagne from "../../config/campagne.json";

export type Kandidaat = {
  plek: number;
  naam: string;
  woonplaats: string;
  /** Gemeenten waar deze kandidaat bij de spitsactie staat. Standaard de woongemeente. */
  gemeenten: string[];
  lijsttrekker?: boolean;
  foto?: string | null;
  quote?: string | null;
};
export type Contactpersoon = { naam: string; email?: string; telefoon?: string };
export type ProvincieConfig = {
  slug: string;
  naam: string;
  pdokCode: string;
  actief: boolean;
  intro: string;
  mailtool: { lapostaLijstId: string | null; tag: string };
  snelheden: { wfs: string; typeName: string; bron: string } | null;
  kandidaten: Kandidaat[];
  contactpersonen: Record<string, Contactpersoon>;
};

const DIR = path.join(process.cwd(), "config", "provincies");

export function provincies(): ProvincieConfig[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as ProvincieConfig)
    .sort((a, b) => a.naam.localeCompare(b.naam, "nl"));
}

export function provincie(slug: string): ProvincieConfig | undefined {
  return provincies().find((p) => p.slug === slug);
}

export type ProvincieMeta = {
  opgehaald: string;
  gemeenten: { naam: string; slug: string; code: string }[];
  wegen: string[];
  ongevallenJaren: number[];
};

export function provincieMeta(slug: string): ProvincieMeta | null {
  const p = path.join(process.cwd(), "public", "data", slug, "meta.json");
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

export { campagne };
