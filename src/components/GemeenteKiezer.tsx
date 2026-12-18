"use client";
import { useRouter } from "next/navigation";
import { Pijl } from "./Iconen";

export default function GemeenteKiezer({ provincie, gemeenten }: { provincie: string; gemeenten: { naam: string; slug: string }[] }) {
  const router = useRouter();
  return (
    <form
      className="veld"
      style={{ maxWidth: "30rem" }}
      onSubmit={(e) => {
        e.preventDefault();
        const v = new FormData(e.currentTarget).get("gemeente");
        if (v) router.push(`/${provincie}/${v}`);
      }}
    >
      <label htmlFor="gemeente">Kies jouw gemeente</label>
      <div className="zoekrij">
        <select id="gemeente" name="gemeente" defaultValue="">
          <option value="" disabled>Kies een gemeente</option>
          {gemeenten.map((g) => (
            <option key={g.slug} value={g.slug}>{g.naam}</option>
          ))}
        </select>
        <button className="knop" aria-label="Ga naar de gemeente"><Pijl /></button>
      </div>
    </form>
  );
}
