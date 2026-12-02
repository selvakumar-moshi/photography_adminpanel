import type { CSSProperties, ReactNode } from "react";
import { Skeleton } from "antd";

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: ReactNode;
  /** Accent colour (any CSS colour, including var(--x)) for the icon chip and value. */
  color?: string;
  loading?: boolean;
  suffix?: ReactNode;
  /** Small line under the value (context, comparison, hint). */
  footer?: ReactNode;
}

/** KPI widget: label, tinted icon chip, large serif value and an optional footer line. */
const StatCard = ({ title, value, icon, color = "var(--text)", loading, suffix, footer }: StatCardProps) => (
  <div className="stat-card" style={{ "--stat-c": color } as CSSProperties}>
    {loading ? (
      <Skeleton active paragraph={{ rows: 1 }} title={{ width: "50%" }} />
    ) : (
      <>
        <div className="stat-card-top">
          <span className="stat-card-label">{title}</span>
          {icon && <span className="stat-card-icon">{icon}</span>}
        </div>
        <div className="stat-card-value">
          {value}
          {suffix && <span className="stat-card-suffix">{suffix}</span>}
        </div>
        {footer && <div className="stat-card-footer">{footer}</div>}
      </>
    )}
  </div>
);

export default StatCard;
