import fs from "node:fs";
import path from "node:path";
import { provincie } from "@/lib/config";
import { controleerPin, type GemeenteData } from "@/lib/geo";
import { voegMeldingToe } from "@/lib/meldingen";
import { leesPersoon, leesPlek } from "@/lib/invoer";
import { teVaak } from "@/lib/rem";
import { fase } from "@/lib/fase";

const fout = (tekst: string, status = 400) => Response.json({ fout: tekst }, { status });

type Extra = { provincie?: unknown; gemeente?: unknown; lngLat?: unknown };

function leesExtra(fd: FormData): Extra {
  try {
    return (JSON.parse(String(fd.get("extra") ?? "{}")) as Extra) ?? {};
  } catch {
    return {};
  }
}

/** Melding over een plek die niet aan een provinciale weg ligt, voor de lokale CDA-afdeling. */
export async function POST(req: Request) {
  if (fase() !== "open") return fout("Melden is nu niet open.", 403);
  if (teVaak(req)) return fout("Te veel pogingen. Probeer het over een paar minuten opnieuw.", 429);
  const fd = await req.formData();
  if (fd.get("website")) return Response.json({ ok: true }); // honeypot

  const extra = leesExtra(fd);
  const cfg = provincie(String(extra.provincie));
  const slug = String(extra.gemeente).replace(/[^a-z0-9-]/g, "");
  const bestand = cfg ? path.join(process.cwd(), "public", "data", cfg.slug, "gemeente", `${slug}.json`) : null;
  if (!cfg?.actief || !bestand || !fs.existsSync(bestand)) return fout("Onbekende gemeente.");

  const ll = extra.lngLat;
  if (!Array.isArray(ll) || ll.length !== 2 || !ll.every((x) => Number.isFinite(x))) return fout("Kies eerst een plek op de kaart.");
  const data: GemeenteData = JSON.parse(fs.readFileSync(bestand, "utf8"));
  const pin = controleerPin(ll as [number, number], data);
  if (pin.ok) return fout("Deze plek ligt aan een provinciale weg. Tik opnieuw op de kaart om hem aan te wijzen.");
  if (pin.reden !== "geen-provinciale-weg") return fout("Deze plek kun je hier niet melden.");

  const soort = leesPlek(fd);
  if (!soort) return fout("Kies wat voor plek het is.");
  const waarom = String(fd.get("waarom") ?? "").trim();
  if (!waarom) return fout("Schrijf kort waarom het hier gevaarlijk is.");
  if (waarom.length > 500) return fout("Je uitleg is langer dan 500 tekens.");
  const persoon = leesPersoon(fd);
  if (typeof persoon === "string") return fout(persoon);
  if (fd.get("contact") !== "ja") return fout(`Vink aan dat CDA ${data.gemeente.properties.naam} contact met je mag opnemen.`);

  voegMeldingToe({
    provincie: cfg.slug,
    gemeente: slug,
    lngLat: ll as [number, number],
    soort,
    waarom,
    persoon: { naam: persoon.naam, email: persoon.email, postcode: persoon.postcode },
  });
  return Response.json({ ok: true });
}
