import { Card, Flex, Typography } from "antd";
import { CameraOutlined } from "@ant-design/icons";
import { Outlet } from "react-router-dom";
import { APP_NAME } from "../../constants/app";

/** Centered card layout shared by login, register and password pages. */
const AuthLayout = () => (
  <Flex className="auth-layout" justify="center" align="center">
    <Card className="auth-card" variant="borderless">
      <Flex vertical align="center" gap={4} style={{ marginBottom: 24 }}>
        <CameraOutlined className="auth-logo" />
        <Typography.Title level={3} style={{ margin: 0 }}>
          {APP_NAME}
        </Typography.Title>
      </Flex>
      <Outlet />
    </Card>
  </Flex>
);

export default AuthLayout;
