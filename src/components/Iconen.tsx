// Lijniconen zoals op cda.nl: stroke 2, currentColor.
type P = { className?: string };
const basis = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const Pijl = (p: P) => <svg {...basis} {...p}><path d="M18 12H6m7-5 5 5-5 5" /></svg>;
export const Vink = (p: P) => <svg {...basis} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
export const Locatie = (p: P) => <svg {...basis} {...p}><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" /></svg>;
export const Zoek = (p: P) => <svg {...basis} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>;
export const Terug = (p: P) => <svg {...basis} {...p}><path d="M6 12h12M11 7l-5 5 5 5" /></svg>;
