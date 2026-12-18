import fs from "node:fs";
import path from "node:path";
import { provincie } from "@/lib/config";
import { controleerPin, UITLEG, type GemeenteData } from "@/lib/geo";
import { voegToe } from "@/lib/nominaties";
import { leesPersoon, leesPlek, leesWie } from "@/lib/invoer";
import { teVaak } from "@/lib/rem";
import { fase } from "@/lib/fase";

export async function POST(req: Request) {
  if (fase() !== "open") return Response.json({ fout: "Nomineren is nu niet open." }, { status: 403 });
  if (teVaak(req)) return Response.json({ fout: "Te veel pogingen. Probeer het over een paar minuten opnieuw." }, { status: 429 });
  const fd = await req.formData();
  if (fd.get("website")) return Response.json({ id: "ok" }); // honeypot

  const extra = JSON.parse(String(fd.get("extra") ?? "{}"));
  const cfg = provincie(extra.provincie);
  const bestand = path.join(process.cwd(), "public", "data", String(extra.provincie), "gemeente", `${String(extra.gemeente).replace(/[^a-z0-9-]/g, "")}.json`);
  if (!cfg?.actief || !fs.existsSync(bestand)) return Response.json({ fout: "Onbekende gemeente." }, { status: 400 });

  // Dezelfde controle als in de browser, nu op de server.
  const data: GemeenteData = JSON.parse(fs.readFileSync(bestand, "utf8"));
  const ll = extra.lngLat as [number, number];
  const pin = controleerPin(ll, data);
  if (!pin.ok) return Response.json({ fout: UITLEG[pin.reden] }, { status: 400 });

  const soort = leesPlek(fd);
  if (!soort) return Response.json({ fout: "Kies wat voor plek het is." }, { status: 400 });
  const waarom = String(fd.get("waarom") ?? "").trim();
  if (!waarom) return Response.json({ fout: "Schrijf kort waarom het hier gevaarlijk is." }, { status: 400 });
  if (waarom.length > 500) return Response.json({ fout: "Je uitleg is langer dan 500 tekens." }, { status: 400 });

  const persoon = leesPersoon(fd);
  if (typeof persoon === "string") return Response.json({ fout: persoon }, { status: 400 });

  // Stap 4: persoon opslaan, foto opschonen en bewaren, woonplaats uit postcode, bevestigingsmail sturen.
  const n = voegToe({
    provincie: cfg.slug,
    gemeente: data.gemeente.properties.slug,
    lngLat: ll,
    weg: pin.weg,
    straat: pin.straat,
    wvk: pin.wvk,
    soort,
    waarom,
    wie: leesWie(fd),
    woonplaats: data.gemeente.properties.naam,
  });
  return Response.json({ id: n.id });
}
