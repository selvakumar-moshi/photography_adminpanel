import type { ReactNode } from "react";
import { Flex, Typography } from "antd";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  extra?: ReactNode;
}

/** Consistent page title row with optional actions on the right. */
const PageHeader = ({ title, subtitle, extra }: PageHeaderProps) => (
  <Flex justify="space-between" align="flex-start" wrap gap={12} className="page-header">
    <div>
      <Typography.Title level={3} style={{ margin: 0 }}>
        {title}
      </Typography.Title>
      {subtitle && <Typography.Text type="secondary">{subtitle}</Typography.Text>}
    </div>
    {extra && (
      <Flex gap={8} wrap>
        {extra}
      </Flex>
    )}
  </Flex>
);

export default PageHeader;
