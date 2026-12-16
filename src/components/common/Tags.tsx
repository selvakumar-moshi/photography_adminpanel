import type { CSSProperties, ReactNode } from "react";
import { Tag } from "antd";
import { CheckCircleFilled, ClockCircleFilled, CloseCircleFilled, CrownFilled } from "@ant-design/icons";
import { STATUS_COLORS, THEME_COLORS, THEME_LABELS } from "../../constants/app";
import type { PhotoStatus, PhotoTheme } from "../../services/types";

interface PillProps {
  color: string;
  icon?: ReactNode;
  children: ReactNode;
  /** "soft" = tinted background (default), "glass" = for use on top of photos. */
  variant?: "soft" | "glass";
}

/** Tinted rounded tag — the base for theme, status and award badges. */
export const Pill = ({ color, icon, children, variant = "soft" }: PillProps) => (
  <Tag
    className={`pill pill-${variant}`}
    icon={icon}
    // Colours are mixed in CSS (color-mix) so the same pill reads well on light and dark surfaces.
    style={{ "--pill-c": color } as CSSProperties}
  >
    {variant === "glass" && <span className="pill-dot" style={{ background: color }} />}
    {children}
  </Tag>
);

export const ThemeTag = ({ theme, variant }: { theme: PhotoTheme; variant?: PillProps["variant"] }) => (
  <Pill color={THEME_COLORS[theme]} variant={variant}>
    {THEME_LABELS[theme]}
  </Pill>
);

const STATUS_ICONS: Record<PhotoStatus, ReactNode> = {
  Pending: <ClockCircleFilled />,
  Selected: <CheckCircleFilled />,
  Rejected: <CloseCircleFilled />,
};

export const StatusTag = ({ status, variant }: { status: PhotoStatus; variant?: PillProps["variant"] }) => (
  <Pill color={STATUS_COLORS[status]} icon={variant === "glass" ? undefined : STATUS_ICONS[status]} variant={variant}>
    {status}
  </Pill>
);

/** Blind-judging entry code, e.g. WP-27-7K4Q9, in a fixed-width face so similar codes are easy to tell apart. */
export const EntryCodeTag = ({ code }: { code: string }) => <span className="entry-code">{code}</span>;

export const AwardTag = ({ hasAward, variant }: { hasAward: boolean; variant?: PillProps["variant"] }) =>
  hasAward ? (
    <Pill color="#9a7425" icon={variant === "glass" ? undefined : <CrownFilled />} variant={variant}>
      Award winner
    </Pill>
  ) : null;
