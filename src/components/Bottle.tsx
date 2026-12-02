/**
 * Illustrated bottle from the design. Used as a placeholder wherever a product
 * or brand has no photo yet, tinted with the brand's label colour.
 */
const PISCO = "M32 6h16v8h-2v38c0 10 22 20 22 46v128c0 6-4 10-10 10H22c-6 0-10-4-10-10V98c0-26 22-36 22-46V14h-2z";
const WINE = "M35 2h10v12h-1v54c0 8 18 16 18 34v126c0 5-3 8-8 8H26c-5 0-8-3-8-8V102c0-18 18-26 18-34V14h-1z";

export function Bottle({ kind = "pisco", label = "#1F3B5A", width = 84, height = 252, ink, cap }: { kind?: "pisco" | "wine"; label?: string; width?: number; height?: number; ink?: string; cap?: boolean }) {
  const wine = kind === "wine";
  const glass = wine ? "#2E3B30" : "#E9EFED";
  const stroke = wine ? "#1C251E" : "#B9C7C3";
  const labelInk = ink ?? (isLight(label) ? "#2E3B30" : "#F3E7C9");
  return (
    <svg width={width} height={height} viewBox="0 0 80 240" aria-hidden="true">
      <path d={wine ? WINE : PISCO} fill={glass} stroke={stroke} strokeWidth="1.5" />
      {cap && !wine && <rect x="31" y="2" width="18" height="10" rx="2" fill="#1E2A32" />}
      <rect x="18" y="130" width="44" height="62" rx="3" fill={label} />
      <rect x="26" y="148" width="28" height="3" fill={labelInk} />
      <rect x="30" y="158" width="20" height="2" fill={labelInk} />
    </svg>
  );
}

function isLight(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

/** The three bottles standing on the cloth in the hero. */
export function HeroBottles() {
  return (
    <div className="hero-bottles">
      <svg width="92" height="276" viewBox="0 0 80 240" aria-hidden="true"><path d={PISCO} fill="#E4ECE9" stroke="#B9C7C3" strokeWidth="1.5" /><rect x="31" y="2" width="18" height="10" rx="2" fill="#1E2A32" /><rect x="18" y="128" width="44" height="64" rx="3" fill="#1F3B5A" /><rect x="26" y="146" width="28" height="3" fill="#F3E7C9" /><rect x="30" y="156" width="20" height="2" fill="#F3E7C9" /></svg>
      <svg width="116" height="348" viewBox="0 0 80 240" aria-hidden="true"><path d={PISCO} fill="#EEF2F0" stroke="#B9C7C3" strokeWidth="1.5" /><rect x="31" y="2" width="18" height="10" rx="2" fill="#7A2E4A" /><rect x="18" y="124" width="44" height="70" rx="3" fill="#7A2E4A" /><rect x="26" y="142" width="28" height="3" fill="#F3E7C9" /><rect x="30" y="152" width="20" height="2" fill="#F3E7C9" /><rect x="28" y="178" width="24" height="2" fill="#F3E7C9" /></svg>
      <svg width="84" height="294" viewBox="0 0 80 280" aria-hidden="true"><path d="M34 4h12v10h-1v70c0 8 19 16 19 36v148c0 5-3 8-8 8H24c-5 0-8-3-8-8V120c0-20 19-28 19-36V14h-1z" fill="#2E3B30" stroke="#1C251E" strokeWidth="1.5" /><rect x="33" y="2" width="14" height="22" rx="2" fill="#8C2F2F" /><rect x="20" y="168" width="40" height="56" rx="2" fill="#F3E7C9" /><rect x="27" y="184" width="26" height="3" fill="#2E3B30" /><rect x="31" y="194" width="18" height="2" fill="#2E3B30" /></svg>
    </div>
  );
}

export function LimeSlice({ size = 420 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="hero-lime">
      <circle cx="12" cy="12" r="11" fill="#7E9A2A" />
      <circle cx="12" cy="12" r="9.6" fill="#C5D86D" />
      <g stroke="#E8F0BE" strokeWidth="0.35"><line x1="12" y1="2.4" x2="12" y2="21.6" /><line x1="2.4" y1="12" x2="21.6" y2="12" /><line x1="5.2" y1="5.2" x2="18.8" y2="18.8" /><line x1="18.8" y1="5.2" x2="5.2" y2="18.8" /></g>
      <circle cx="12" cy="12" r="1.1" fill="#E8F0BE" />
    </svg>
  );
}

export function Mountains() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className="night-mountains">
      <path d="M0 200 L120 140 L190 175 L300 70 L360 120 L420 95 L520 160 L640 40 L720 110 L790 85 L880 150 L1000 60 L1080 120 L1150 100 L1260 165 L1340 120 L1440 150" fill="none" stroke="#C5D86D" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M0 220 L150 175 L260 192 L380 135 L470 172 L600 125 L760 182 L900 135 L1040 178 L1180 145 L1300 188 L1440 165" fill="none" stroke="#C5D86D" strokeWidth="1" strokeLinejoin="round" opacity="0.6" />
      <path d="M278 90 L300 70 L322 92 M618 60 L640 40 L662 62 M978 80 L1000 60 L1022 82" fill="none" stroke="#F2EFE8" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Vineyard() {
  return (
    <svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="440" fill="#E8DCC6" />
      <circle cx="470" cy="80" r="40" fill="#F4C66B" />
      <path d="M0 250 L70 170 L110 200 L190 90 L240 140 L300 60 L360 150 L410 110 L470 175 L530 120 L600 180 V300 H0Z" fill="#9C93AE" />
      <path d="M190 90 L172 115 L186 110 L196 120 L208 106Z M300 60 L280 88 L296 82 L306 92 L320 78Z M530 120 L516 140 L528 136 L540 144Z" fill="#FFFFFF" />
      <path d="M0 250 C120 200 220 230 320 200 S520 160 600 180 V440 H0Z" fill="#C9B48F" />
      <path d="M0 300 C140 270 260 300 380 270 S540 240 600 250 V440 H0Z" fill="#9E8A5E" />
      <g stroke="#5E6B3A" strokeWidth="3" strokeLinecap="round"><path d="M40 330 L560 300" /><path d="M20 370 L580 340" /><path d="M0 410 L600 380" /></g>
      <g fill="#6F7F3C">
        {[[80, 326], [160, 321], [240, 317], [320, 312], [400, 308], [480, 304]].map(([cx, cy]) => <circle key={`a${cx}`} cx={cx} cy={cy} r="8" />)}
        {[[60, 367], [150, 362], [240, 357], [330, 352], [420, 347], [510, 342]].map(([cx, cy]) => <circle key={`b${cx}`} cx={cx} cy={cy} r="9" />)}
      </g>
    </svg>
  );
}
