import { Button, Flex, Layout } from "antd";
import { CameraOutlined, LoginOutlined } from "@ant-design/icons";
import { Outlet, useNavigate } from "react-router-dom";
import { APP_NAME } from "../../constants/app";
import { ROUTES } from "../../constants/routes";

/** Minimal shell for public pages (results) when the visitor is not signed in. */
const PublicLayout = () => {
  const navigate = useNavigate();
  return (
    <Layout className="app-layout">
      <Layout.Header className="app-header">
        <Flex align="center" gap={10} className="public-brand">
          <CameraOutlined /> {APP_NAME}
        </Flex>
        <Button type="primary" icon={<LoginOutlined />} onClick={() => navigate(ROUTES.login)}>
          Login
        </Button>
      </Layout.Header>
      <Layout.Content className="app-content">
        <Outlet />
      </Layout.Content>
    </Layout>
  );
};

export default PublicLayout;
