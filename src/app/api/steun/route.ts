import { steun } from "@/lib/nominaties";
import { leesPersoon } from "@/lib/invoer";
import { teVaak } from "@/lib/rem";
import { fase } from "@/lib/fase";

export async function POST(req: Request) {
  if (fase() !== "open") return Response.json({ fout: "Steunen is nu niet open." }, { status: 403 });
  if (teVaak(req)) return Response.json({ fout: "Te veel pogingen. Probeer het over een paar minuten opnieuw." }, { status: 429 });
  const fd = await req.formData();
  if (fd.get("website")) return Response.json({ id: "ok" });
  const extra = JSON.parse(String(fd.get("extra") ?? "{}"));
  const persoon = leesPersoon(fd);
  if (typeof persoon === "string") return Response.json({ fout: persoon }, { status: 400 });
  // Stap 4: pas tellen na klik in de bevestigingsmail, en één steun per e-mailadres per oversteek.
  const n = steun(String(extra.nominatie));
  if (!n) return Response.json({ fout: "Deze nominatie bestaat niet." }, { status: 404 });
  return Response.json({ id: n.id });
}
