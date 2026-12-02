import type { ReactNode } from "react";
import { Card, Statistic } from "antd";

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: ReactNode;
  color?: string;
  loading?: boolean;
  suffix?: ReactNode;
}

const StatCard = ({ title, value, icon, color, loading, suffix }: StatCardProps) => (
  <Card loading={loading} className="stat-card">
    <Statistic
      title={title}
      value={value}
      prefix={icon}
      suffix={suffix}
      styles={color ? { content: { color } } : undefined}
    />
  </Card>
);

export default StatCard;
