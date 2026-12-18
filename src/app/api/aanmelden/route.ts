import { provincie } from "@/lib/config";
import { teVaak } from "@/lib/rem";

/** Aanmelding "Jouw provincie doet binnenkort mee". TIJDELIJK: wordt in stap 4 opgeslagen in de database. */
export async function POST(req: Request) {
  if (teVaak(req)) return Response.json({ fout: "Te veel pogingen. Probeer het over een paar minuten opnieuw." }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  if (b.website) return Response.json({ ok: true }); // honeypot: bots vullen dit veld in
  if (!provincie(b.provincie)) return Response.json({ fout: "Onbekende provincie" }, { status: 400 });
  if (typeof b.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return Response.json({ fout: "Ongeldig e-mailadres" }, { status: 400 });
  return Response.json({ ok: true });
}
