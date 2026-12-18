/**
 * Eenvoudige rem tegen spam: maximaal 10 verzoeken per IP-adres per 10 minuten.
 * Per serverinstantie. In stap 4 komt een gedeelde teller in de database.
 */
const pogingen = new Map<string, number[]>();
const VENSTER = 10 * 60 * 1000;
const MAX = 10;

export function teVaak(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "onbekend";
  const nu = Date.now();
  const lijst = (pogingen.get(ip) ?? []).filter((t) => nu - t < VENSTER);
  lijst.push(nu);
  pogingen.set(ip, lijst);
  return lijst.length > MAX;
}
