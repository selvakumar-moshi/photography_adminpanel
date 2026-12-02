import { useEffect, useMemo, type CSSProperties } from "react";
import { Alert, App, Button, Skeleton, Steps } from "antd";
import { ArrowRightOutlined, CameraOutlined, FieldTimeOutlined, PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchUserDashboard } from "../../app/slices/profileSlice";
import { THEMES, THEME_COLORS, THEME_DESCRIPTIONS, THEME_LABELS } from "../../constants/app";
import { ROUTES } from "../../constants/routes";
import { formatDateTime } from "../../utils/format";
import { showApiError } from "../../utils/apiError";
import type { Photo, PhotoTheme } from "../../services/types";

/** Whole days left until the deadline (null when no deadline or already past). */
const daysLeft = (deadline?: string | null) => {
  if (!deadline) return null;
  const d = dayjs(deadline).diff(dayjs(), "day", true);
  return d > 0 ? Math.ceil(d) : null;
};

const JOURNEY_STEPS = (open: boolean) => [
  { title: "Submit", content: open ? "You can still add or edit" : "Closed" },
  { title: "Curation", content: "The contest office shortlists entries" },
  { title: "Jury", content: "Three judges score independently" },
  { title: "Results", content: "Winners are announced publicly" },
];

/**
 * Participant overview: where my entry stands. Read-only by design —
 * uploading, editing and deleting live only on "My Photographs".
 */
const UserDashboardPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const dashboard = useAppSelector((s) => s.profile.dashboard);
  // Same list My Photographs edits, so counts are current without another request.
  const items = useAppSelector((s) => s.photos.items);

  useEffect(() => {
    // Cached: coming back from another page shows this instantly without a new call.
    dispatch(fetchUserDashboard()).unwrap().catch(showApiError(message));
  }, [dispatch, message]);

  // Photo counts per category. No photographs are shown here on purpose: the originals are
  // full size (1–5 MB) and made switching to this page slow. Add banner images back once
  // smaller banner/thumbnail versions are available.
  const byTheme = useMemo(() => {
    const groups = Object.fromEntries(THEMES.map((t) => [t, [] as Photo[]])) as Record<PhotoTheme, Photo[]>;
    items.forEach((p) => groups[p.theme]?.push(p));
    return groups;
  }, [items]);

  if (!dashboard) return <Skeleton active paragraph={{ rows: 10 }} />;

  const firstName = dashboard.profile.fullName.split(" ")[0];
  const days = daysLeft(dashboard.submissionDeadline);
  const photoCount = items.length;
  const remaining = Math.max(0, dashboard.maxPhotos - photoCount);

  return (
    <>
      <section className="hero-banner">
        <div className="hero-banner-content">
          <div className="eyebrow eyebrow-accent">Your entry</div>
          <h1>Hello, {firstName}</h1>
          <p>
            {dashboard.submissionOpen
              ? "Your entry is open for changes. Add your strongest frames before the deadline."
              : "Submissions are closed. Your photographs are with the contest office."}
          </p>
          <div className="hero-banner-actions">
            <Button type="primary" size="large" className="btn-on-dark" onClick={() => navigate(ROUTES.myPhotos)}>
              {dashboard.submissionOpen && remaining > 0 ? "Add photographs" : "View my photographs"} <ArrowRightOutlined />
            </Button>
          </div>
        </div>
        <div className="hero-banner-stats">
          <div>
            <span className="hb-value">
              {photoCount}
              <small>/{dashboard.maxPhotos}</small>
            </span>
            <span className="hb-label">Photographs</span>
          </div>
          <div>
            <span className="hb-value">{remaining}</span>
            <span className="hb-label">Slots left</span>
          </div>
          <div>
            <span className="hb-value">{days ?? "—"}</span>
            <span className="hb-label">{days === 1 ? "Day left" : "Days left"}</span>
          </div>
        </div>
      </section>

      {dashboard.submissionDeadline && dashboard.submissionOpen && (
        <div className="deadline-strip">
          <FieldTimeOutlined /> Submissions close <strong>{formatDateTime(dashboard.submissionDeadline)}</strong>
        </div>
      )}
      {!dashboard.submissionOpen && (
        <Alert className="section-tight" type="info" showIcon title="The submission period is closed. Your photographs can no longer be changed." />
      )}

      <div className="section-heading">
        <h3>Your entry by category</h3>
        <span>Spread your work across categories to give the jury more to consider.</span>
      </div>
      <div className="category-tiles">
        {THEMES.map((t) => {
          const inTheme = byTheme[t];
          return (
            <button
              key={t}
              type="button"
              className="category-tile"
              style={{ "--accent-c": THEME_COLORS[t] } as CSSProperties}
              onClick={() => navigate(ROUTES.myPhotos)}
            >
              <span className="category-tile-top">
                <span className="category-tile-count">{inTheme.length}</span>
                {inTheme.length === 0 && (
                  <span className="category-tile-empty">
                    {dashboard.submissionOpen ? <PlusOutlined /> : <CameraOutlined />}
                  </span>
                )}
              </span>
              <span className="category-tile-text">
                <span className="category-tile-name">{THEME_LABELS[t]}</span>
                <span className="category-tile-desc">
                  {inTheme.length ? `${inTheme.length} photograph${inTheme.length === 1 ? "" : "s"}` : THEME_DESCRIPTIONS[t]}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="section-heading">
        <h3>What happens next</h3>
      </div>
      <div className="journey-card">
        <Steps current={dashboard.submissionOpen ? 0 : 1} responsive items={JOURNEY_STEPS(dashboard.submissionOpen)} />
      </div>
    </>
  );
};

export default UserDashboardPage;
