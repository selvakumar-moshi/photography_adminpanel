import { APP_NAME, LOGO_URL } from "../../constants/app";

interface BrandMarkProps {
  size?: number;
  /** Show the application name next to the logo. */
  showText?: boolean;
  /** "light" = on dark imagery, "dark" = on light, "auto" = follows the current theme. */
  tone?: "light" | "dark" | "auto";
}

/**
 * Official DJMPC logo + application name, used in the top bar, auth screens, first-upload page,
 * public header and loader. The logo has a white background, so it sits on a white rounded tile
 * that reads well on both light and dark surfaces.
 */
const BrandMark = ({ size = 36, showText = true, tone = "auto" }: BrandMarkProps) => (
  <span className={`brand brand-${tone}`}>
    <span className="brand-icon" style={{ width: size, height: size }}>
      <img src={LOGO_URL} alt={showText ? "" : APP_NAME} width={size} height={size} draggable={false} />
    </span>
    {showText && (
      <span className="brand-text">
        <span className="brand-name">{APP_NAME}</span>
      </span>
    )}
  </span>
);

export default BrandMark;
