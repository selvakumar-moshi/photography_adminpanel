import { Suspense, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button, Drawer, Dropdown } from "antd";
import { CloseOutlined, DownOutlined, KeyOutlined, LogoutOutlined, MenuOutlined } from "@ant-design/icons";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import BrandMark from "../common/BrandMark";
import FullPageLoader from "../common/FullPageLoader";
import ThemeToggle from "../common/ThemeToggle";
import UserAvatar from "../common/UserAvatar";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { logout } from "../../app/slices/authSlice";
import { prefetchRoute } from "../../app/utils/routePages";
import { MENU_BY_ROLE } from "../../constants/menu";
import { ValidatePermission } from "../../utils/validatePermission";
import { ROUTES } from "../../constants/routes";
import type { UserProfile } from "../../services/types";

const roleLabel = (user: UserProfile | null) =>
  user?.role === "Jury" && user.juryNumber ? `Jury member ${user.juryNumber}` : user?.role === "User" ? "Participant" : user?.role ?? "";

/**
 * Signed-in shell: a slim glass top bar (brand · navigation · theme · account) over a centred,
 * airy content column. Navigation collapses into a drawer below 992px, and also on wider screens
 * whenever its links do not fit beside the brand and the theme / account controls (so no link is
 * ever covered by them).
 */
const AppLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  // Show only the sections this role may open (rules in utils/validatePermission.ts)
  const items = useMemo(
    () => (user ? MENU_BY_ROLE[user.role].filter((m) => ValidatePermission.canAccess(m.key, user)) : []),
    [user]
  );

  // Collapse the links into the drawer when they would not fit in the bar.
  const barRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const bar = barRef.current, brand = brandRef.current, nav = navRef.current, actions = actionsRef.current;
    if (!bar || !brand || !nav || !actions) return;
    const measure = () => {
      const links = [...nav.children] as HTMLElement[];
      // Below 992px the CSS hides the links (nothing to measure) and always uses the drawer.
      if (links.length === 0 || links[0].offsetWidth === 0) return setCompact(false);
      const barStyle = getComputedStyle(bar);
      const barGap = parseFloat(barStyle.columnGap) || 0;
      const linkGap = parseFloat(getComputedStyle(nav).columnGap) || 0;
      const needed = links.reduce((w, l) => w + l.offsetWidth, 0) + linkGap * (links.length - 1);
      const available =
        bar.clientWidth -
        parseFloat(barStyle.paddingLeft) -
        parseFloat(barStyle.paddingRight) -
        brand.offsetWidth -
        actions.offsetWidth -
        2 * barGap;
      setCompact(needed > available);
    };
    measure();
    const observer = new ResizeObserver(measure);
    [bar, brand, actions, ...nav.children].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  // Close the mobile drawer whenever the route changes.
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    if (drawerOpen) setDrawerOpen(false);
  }

  const handleLogout = async () => {
    await dispatch(logout());
    navigate(ROUTES.login, { replace: true });
  };

  const navLinks = (className: string) =>
    items.map((i) => (
      <NavLink
        key={i.key}
        to={i.key}
        className={({ isActive }) => `${className}${isActive ? " is-active" : ""}`}
        // Fetch only this page's code when the user is about to open it
        onMouseEnter={() => prefetchRoute(i.key)}
        onFocus={() => prefetchRoute(i.key)}
        onTouchStart={() => prefetchRoute(i.key)}
      >
        <span className="nav-icon">{i.icon}</span>
        <span>{i.label}</span>
      </NavLink>
    ));

  return (
    <div className="app-layout">
      {/* Dense: a long menu (Admin) drops the link icons so every item fits beside the controls. */}
      <header className={`topbar${items.length > 5 ? " topbar-dense" : ""}${compact ? " topbar-compact" : ""}`}>
        <div className="topbar-inner" ref={barRef}>
          <Button
            type="text"
            className="topbar-burger"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
          />
          <NavLink to={items[0]?.key ?? "/"} className="topbar-brand" aria-label="Home" ref={brandRef}>
            <BrandMark size={34} tone="auto" />
          </NavLink>

          <nav className="topnav" aria-label="Main" ref={navRef} aria-hidden={compact || undefined}>
            {navLinks("topnav-link")}
          </nav>

          <div className="topbar-actions" ref={actionsRef}>
            <ThemeToggle />
            <Dropdown
              trigger={["click"]}
              placement="bottomRight"
              menu={{
                items: [
                  {
                    key: "who",
                    type: "group",
                    label: (
                      <div className="user-menu-head">
                        <strong>{user?.fullName}</strong>
                        <span>{user?.email}</span>
                      </div>
                    ),
                  },
                  { type: "divider" },
                  { key: "password", icon: <KeyOutlined />, label: "Change password", onClick: () => navigate(ROUTES.changePassword) },
                  { key: "logout", icon: <LogoutOutlined />, label: "Sign out", danger: true, onClick: handleLogout },
                ],
              }}
            >
              <button type="button" className="account-btn" aria-label="Account menu">
                <UserAvatar name={user?.fullName} size={34} />
                <span className="account-text">
                  <span className="account-name">{user?.fullName}</span>
                  <span className="account-role">{roleLabel(user)}</span>
                </span>
                <DownOutlined className="account-caret" />
              </button>
            </Dropdown>
          </div>
        </div>
      </header>

      <Drawer
        open={drawerOpen}
        placement="left"
        size={300}
        onClose={() => setDrawerOpen(false)}
        closable={false}
        className="nav-drawer"
      >
        <div className="nav-drawer-head">
          <BrandMark size={34} tone="auto" />
          <Button type="text" icon={<CloseOutlined />} onClick={() => setDrawerOpen(false)} aria-label="Close navigation" />
        </div>
        <nav className="drawer-nav" aria-label="Main">
          {navLinks("drawer-link")}
        </nav>
        <div className="nav-drawer-foot">
          <UserAvatar name={user?.fullName} size={36} />
          <div className="account-text">
            <span className="account-name">{user?.fullName}</span>
            <span className="account-role">{roleLabel(user)}</span>
          </div>
          <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout} aria-label="Sign out" />
        </div>
      </Drawer>

      <main className="app-content">
        {/* The shell stays put while a page chunk loads; only the page area shows the loader. */}
        <Suspense fallback={<FullPageLoader />}>
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </Suspense>
      </main>
    </div>
  );
};

export default AppLayout;
