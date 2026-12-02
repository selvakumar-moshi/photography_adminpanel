import { useState } from "react";
import { Avatar, Button, Dropdown, Flex, Layout, Menu, Tag, Typography, theme } from "antd";
import { CameraOutlined, KeyOutlined, LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined } from "@ant-design/icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { logout } from "../../app/slices/authSlice";
import { APP_NAME } from "../../constants/app";
import { MENU_BY_ROLE } from "../../constants/menu";
import { ROUTES } from "../../constants/routes";

const { Header, Sider, Content } = Layout;

/** Shell for all signed-in pages: role-based sidebar, header with user menu, routed content. */
const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  const items = user ? MENU_BY_ROLE[user.role] : [];
  // Highlight the longest menu key that prefixes the current path (e.g. /admin/users/123 → /admin/users)
  const selectedKey =
    items
      .map((i) => i.key)
      .filter((k) => location.pathname.startsWith(k))
      .sort((a, b) => b.length - a.length)[0] ?? location.pathname;

  const handleLogout = async () => {
    await dispatch(logout());
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <Layout className="app-layout">
      <Sider collapsible collapsed={collapsed} trigger={null} breakpoint="lg" onBreakpoint={setCollapsed} width={232}>
        <Flex align="center" gap={10} className="app-brand">
          <CameraOutlined />
          {!collapsed && <span>{APP_NAME}</span>}
        </Flex>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={items.map(({ key, label, icon }) => ({ type: "item" as const, key, label, icon }))}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout>
        <Header className="app-header" style={{ borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle menu"
          />
          <Dropdown
            menu={{
              items: [
                { key: "password", icon: <KeyOutlined />, label: "Change Password", onClick: () => navigate(ROUTES.changePassword) },
                { type: "divider" },
                { key: "logout", icon: <LogoutOutlined />, label: "Logout", danger: true, onClick: handleLogout },
              ],
            }}
          >
            <Flex align="center" gap={8} className="app-user">
              <Avatar icon={<UserOutlined />} />
              <Typography.Text strong className="app-user-name">
                {user?.fullName}
              </Typography.Text>
              <Tag color={user?.role === "Admin" ? "red" : user?.role === "Jury" ? "purple" : "blue"}>
                {user?.role === "Jury" && user.juryNumber ? `Jury ${user.juryNumber}` : user?.role}
              </Tag>
            </Flex>
          </Dropdown>
        </Header>

        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
