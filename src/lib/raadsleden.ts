import fs from "node:fs";
import path from "node:path";

export type Rol = "Fractievoorzitter" | "Raadslid" | "Fractielid" | "Wethouder" | "Kandidaat";
export type Lid = { naam: string; rol: Rol; foto: string | null };
export type Afdeling = { afdeling: string; bron: string; leden: Lid[] };

/** Lokale CDA-afdeling van een gemeente, uit config/raadsleden/<provincie>.json. */
export function afdeling(provincie: string, gemeente: string): Afdeling | null {
  const bestand = path.join(process.cwd(), "config", "raadsleden", `${provincie}.json`);
  if (!fs.existsSync(bestand)) return null;
  const alle = JSON.parse(fs.readFileSync(bestand, "utf8")) as Record<string, Afdeling>;
  return alle[gemeente] ?? null;
}
