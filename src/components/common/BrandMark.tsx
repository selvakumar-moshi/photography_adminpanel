import { useId } from "react";
import { APP_NAME, APP_TAGLINE } from "../../constants/app";

interface BrandMarkProps {
  size?: number;
  /** Show the name + tagline next to the mark. */
  showText?: boolean;
  /** "light" = on dark imagery, "dark" = on light, "auto" = follows the current theme. */
  tone?: "light" | "dark" | "auto";
}

/** Aperture logo mark used in the top bar, auth screens and public header. */
const BrandMark = ({ size = 36, showText = true, tone = "auto" }: BrandMarkProps) => {
  const gradientId = `brand-gold-${useId().replace(/:/g, "")}`;
  const gold = `url(#${gradientId})`;
  const hub = tone === "light" ? "#0e0e10" : tone === "dark" ? "#ffffff" : "var(--bg)";
  return (
    <span className={`brand brand-${tone}`}>
      <svg className="brand-icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e7c977" />
            <stop offset="1" stopColor="#a9802f" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="22" fill="none" stroke={gold} strokeWidth="2.5" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path key={deg} d="M24 6 L33 21 L24 24 Z" fill={gold} opacity={0.9} transform={`rotate(${deg} 24 24)`} />
        ))}
        <circle cx="24" cy="24" r="5" style={{ fill: hub }} />
      </svg>
      {showText && (
        <span className="brand-text">
          <span className="brand-name">{APP_NAME}</span>
          <span className="brand-tagline">{APP_TAGLINE}</span>
        </span>
      )}
    </span>
  );
};

export default BrandMark;
