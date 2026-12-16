import { Suspense } from "react";
import { Button } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { Outlet, useNavigate } from "react-router-dom";
import BrandMark from "../common/BrandMark";
import FullPageLoader from "../common/FullPageLoader";
import ThemeToggle from "../common/ThemeToggle";
import { ROUTES } from "../../constants/routes";

/** Shell for public pages (results) when the visitor is not signed in. */
const PublicLayout = () => {
  const navigate = useNavigate();
  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="topbar-brand">
            <BrandMark size={34} />
          </span>
          <div className="topbar-actions">
            <ThemeToggle />
            <Button type="primary" onClick={() => navigate(ROUTES.login)}>
              Sign in <ArrowRightOutlined />
            </Button>
          </div>
        </div>
      </header>
      <main className="app-content">
        <Suspense fallback={<FullPageLoader />}>
          <div className="page-enter">
            <Outlet />
          </div>
        </Suspense>
      </main>
    </div>
  );
};

export default PublicLayout;
