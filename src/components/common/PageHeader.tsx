import type { ReactNode } from "react";
import { Flex, Typography } from "antd";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small uppercase label above the title (e.g. section name). */
  eyebrow?: ReactNode;
  extra?: ReactNode;
}

/** Consistent page title row: eyebrow, serif title, subtitle and actions on the right. */
const PageHeader = ({ title, subtitle, eyebrow, extra }: PageHeaderProps) => (
  <Flex justify="space-between" align="flex-end" wrap gap={16} className="page-header">
    <div className="page-header-text">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <Typography.Title level={2} className="page-title">
        {title}
      </Typography.Title>
      {subtitle && <Typography.Text className="page-subtitle">{subtitle}</Typography.Text>}
    </div>
    {extra && (
      <Flex gap={8} wrap className="page-header-actions">
        {extra}
      </Flex>
    )}
  </Flex>
);

export default PageHeader;
