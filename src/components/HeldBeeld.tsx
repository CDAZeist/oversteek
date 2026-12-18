// Eigen illustratie in plaats van een stockfoto: een stukje kaart met een provinciale weg,
// een zebrapad en een oranje pin. Vervang later door een echte foto van een gevaarlijke plek.
export default function HeldBeeld() {
  return (
    <div className="held__beeld" aria-hidden="true">
      <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="400" fill="#dfe9d6" />
        <path d="M0 120 C80 110 140 150 210 140 S340 90 400 100" stroke="#fff" strokeWidth="10" fill="none" />
        <path d="M60 400 C90 300 120 260 130 200 S150 60 140 0" stroke="#fff" strokeWidth="8" fill="none" />
        <path d="M0 300 L400 330" stroke="#fff" strokeWidth="6" fill="none" />
        <rect x="250" y="190" width="90" height="70" rx="6" fill="#cbd6c0" />
        <rect x="30" y="20" width="70" height="60" rx="6" fill="#cbd6c0" />
        <path d="M-20 260 C80 250 160 230 230 200 S360 120 430 110" stroke="#3c415d" strokeWidth="46" fill="none" strokeLinecap="round" />
        <path d="M-20 260 C80 250 160 230 230 200 S360 120 430 110" stroke="#2cc84d" strokeWidth="38" fill="none" strokeLinecap="round" />
        <path d="M-20 260 C80 250 160 230 230 200 S360 120 430 110" stroke="#fff" strokeWidth="2" strokeDasharray="14 12" fill="none" />
        <g transform="translate(232 199) rotate(-28)">
          {[-15, -9, -3, 3, 9, 15].map((x) => (
            <rect key={x} x={x - 2} y="-19" width="4" height="38" fill="#fff" />
          ))}
        </g>
        <g transform="translate(232 160)">
          <path d="M0 40 C-14 22 -26 10 -26 -6 a26 26 0 0 1 52 0 c0 16 -12 28 -26 46z" fill="#ff8f1f" stroke="#3c415d" strokeWidth="3" />
          <circle cx="0" cy="-6" r="9" fill="#fff" />
        </g>
        <text x="300" y="96" fontFamily="Montserrat, sans-serif" fontWeight="900" fontSize="22" fill="#3c415d">N228</text>
      </svg>
    </div>
  );
}
