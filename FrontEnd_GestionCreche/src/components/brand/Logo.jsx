import { T } from "../../constants/theme";

/** Marque KidTrack : une page de cahier (marge rouge, réglure) et le nom. */
export function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="25" height="25" rx="4" fill="#fff" stroke={T.encreDark} strokeWidth="2" />
      <path d="M9 2v24" stroke={T.marge} strokeWidth="1.6" />
      <path d="M11.5 10h11M11.5 15h11M11.5 20h7" stroke={T.ciel} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="21.5" cy="20" r="2.6" fill={T.sapin} />
    </svg>
  );
}

export function Logo({ size = 28, compact = false }) {
  return (
    <span className="brand" style={{ fontSize: size * 0.68 }}>
      <LogoMark size={size} />
      {!compact && <span className="brand-name">KidTrack</span>}
    </span>
  );
}
