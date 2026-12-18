"use client";
import { useRouter } from "next/navigation";

export default function GemeenteKiezer({ provincie, gemeenten }: { provincie: string; gemeenten: { naam: string; slug: string }[] }) {
  const router = useRouter();
  return (
    <form
      className="veld"
      style={{ maxWidth: "26rem" }}
      onSubmit={(e) => {
        e.preventDefault();
        const v = new FormData(e.currentTarget).get("gemeente");
        if (v) router.push(`/${provincie}/${v}`);
      }}
    >
      <label htmlFor="gemeente">Kies jouw gemeente</label>
      <select id="gemeente" name="gemeente" defaultValue="" onChange={(e) => e.target.value && router.push(`/${provincie}/${e.target.value}`)}>
        <option value="" disabled>Kies een gemeente</option>
        {gemeenten.map((g) => (
          <option key={g.slug} value={g.slug}>{g.naam}</option>
        ))}
      </select>
      <noscript><button className="knop">Ga verder</button></noscript>
    </form>
  );
}
