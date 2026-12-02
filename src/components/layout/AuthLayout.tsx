import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import BrandMark from "../common/BrandMark";
import FullPageLoader from "../common/FullPageLoader";
import ThemeToggle from "../common/ThemeToggle";
import { THEMES, THEME_COLORS, THEME_LABELS } from "../../constants/app";
import { ROUTES } from "../../constants/routes";

/**
 * Split-screen layout for login, register and password pages:
 * an editorial darkroom panel (brand + categories) on the left, the form on the right.
 * The panel collapses into a compact header on small screens.
 */
const AuthLayout = () => {
  const { pathname } = useLocation();
  const wide = pathname === ROUTES.register;

  return (
    <div className={`auth-layout${wide ? " is-wide" : ""}`}>
      <aside className="auth-hero" aria-hidden="true">
        <div className="auth-hero-glow" />
        <div className="auth-hero-frame">
          <span className="corner tl" />
          <span className="corner tr" />
          <span className="corner bl" />
          <span className="corner br" />
        </div>
        <div className="auth-hero-top">
          <BrandMark size={42} tone="light" />
        </div>
        <div className="auth-hero-body">
          <div className="eyebrow eyebrow-accent">Season {new Date().getFullYear()} · Open worldwide</div>
          <h1 className="auth-hero-title">
            Where the world&rsquo;s finest frames <em>compete.</em>
          </h1>
          <p className="auth-hero-text">
            Submit your best work, follow the curation and see it judged by an independent international jury.
          </p>
          <div className="auth-hero-themes">
            {THEMES.map((t) => (
              <span key={t} className="auth-hero-theme">
                <span className="pill-dot" style={{ background: THEME_COLORS[t] }} />
                {THEME_LABELS[t]}
              </span>
            ))}
          </div>
        </div>
        <div className="auth-hero-foot">
          <span>f/2.8</span>
          <span>1/500s</span>
          <span>ISO 200</span>
          <span>35mm</span>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-panel-top">
          <span className="auth-panel-brand">
            <BrandMark size={34} />
          </span>
          <ThemeToggle />
        </div>
        <div className="auth-card">
          <Suspense fallback={<FullPageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
