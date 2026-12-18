// Gestapeld label zoals op cda.nl: elke regel een eigen blok, afwisselend blauw en groen.
export default function Stapel({ regels, als = "p" }: { regels: string[]; als?: "p" | "h1" | "h2" }) {
  const Tag = als;
  return (
    <Tag className="stapel">
      {regels.map((r, i) => (
        <span key={i}>{r}</span>
      ))}
    </Tag>
  );
}

export const Punt = () => <span className="punt" aria-hidden="true">.</span>;
export const Vraag = () => <span className="punt" aria-hidden="true">?</span>;
