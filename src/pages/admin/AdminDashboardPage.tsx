import { useCallback, useEffect } from "react";
import { Alert, App, Button, Card, Col, Popconfirm, Row, Skeleton, Steps } from "antd";
import { ArrowRightOutlined, FileImageOutlined, PlayCircleOutlined, ReloadOutlined, TeamOutlined, TrophyOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchAdminDashboard, openJuryEvaluation } from "../../app/slices/adminSlice";
import { THEME_COLORS, THEME_DESCRIPTIONS, THEME_LABELS } from "../../constants/app";
import { ROUTES } from "../../constants/routes";
import { formatDateTime } from "../../utils/format";
import type { ContestSettings, ThemeStats } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

/** Index of the active phase: 0 submissions, 1 screening (Process Admin), 2 jury, 3 results. */
const currentPhase = (s: ContestSettings) =>
  s.resultsPublished ? 3 : s.juryEvaluationOpen ? 2 : s.submissionWindowOpenNow ? 0 : 1;

const ThemeCard = ({ stats }: { stats: ThemeStats }) => {
  const color = THEME_COLORS[stats.theme];
  const total = stats.totalSubmissions;
  // Admin sees submissions and awards only; screening status belongs to the Process Admin.
  const segments = [
    { key: "With award", value: stats.withAward, color },
    { key: "Without award", value: total - stats.withAward, color: "var(--border-strong)" },
  ];
  return (
    <Card className="theme-card" variant="borderless" style={{ ["--accent" as string]: color }}>
      <div className="theme-card-head">
        <div>
          <div className="theme-card-name">{THEME_LABELS[stats.theme]}</div>
          <div className="theme-card-desc">{THEME_DESCRIPTIONS[stats.theme]}</div>
        </div>
        <div className="theme-card-total">
          {total}
          <span>entries</span>
        </div>
      </div>

      <div className="stacked-bar" role="img" aria-label={segments.map((s) => `${s.key} ${s.value}`).join(", ")}>
        {total === 0 ? (
          <span style={{ flex: 1, background: "var(--surface-3)" }} />
        ) : (
          segments.map((s) => s.value > 0 && <span key={s.key} style={{ flex: s.value, background: s.color }} />)
        )}
      </div>

      <div className="theme-card-legend">
        {segments.map((s) => (
          <div key={s.key}>
            <span className="legend-dot" style={{ background: s.color }} />
            <span className="legend-label">{s.key}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>

    </Card>
  );
};

const AdminDashboardPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const dashboard = useAppSelector((s) => s.admin.dashboard);
  const loading = useAppSelector((s) => s.admin.loading.dashboard);
  const saving = useAppSelector((s) => s.admin.saving);
  const firstName = useAppSelector((s) => s.auth.user?.fullName?.split(" ")[0]);
  const settings = dashboard?.settings;
  const initial = loading && !dashboard;

  const load = useCallback(() => {
    dispatch(fetchAdminDashboard()).unwrap().catch(showApiError(message));
  }, [dispatch, message]);

  useEffect(load, [load]);

  const handleOpenJury = async () => {
    try {
      await dispatch(openJuryEvaluation()).unwrap();
      message.success("Jury evaluation opened.");
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  const total = dashboard?.totalSubmissions ?? 0;
  const withAward = (dashboard?.themes ?? []).reduce((sum, t) => sum + t.withAward, 0);
  const phase = settings ? currentPhase(settings) : 0;

  return (
    <>
      <PageHeader
        eyebrow="Contest Office"
        title={firstName ? `Welcome back, ${firstName}` : "Contest overview"}
        subtitle="Live view of participants, entries and judging across all themes."
        extra={
          <>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
              Refresh
            </Button>
            <Button type="primary" onClick={() => navigate(ROUTES.adminPhotos)}>
              Photographs <ArrowRightOutlined />
            </Button>
          </>
        }
      />

      <Row gutter={[20, 20]} className="section">
        <Col xs={24} md={8}>
          <StatCard title="Participants" value={dashboard?.totalParticipants ?? 0} icon={<TeamOutlined />} loading={initial} footer="Registered photographers" />
        </Col>
        <Col xs={12} md={8}>
          <StatCard title="Submissions" value={total} icon={<FileImageOutlined />} color="#9a7425" loading={initial} footer="Across all themes" />
        </Col>
        <Col xs={12} md={8}>
          <StatCard
            title="With award"
            value={withAward}
            icon={<TrophyOutlined />}
            color="#2f6690"
            loading={initial}
            footer={`${pct(withAward, total)}% of submissions`}
          />
        </Col>
      </Row>

      <div className="section-heading">
        <h3>Themes</h3>
        <span>Submissions and awards by theme</span>
      </div>
      <Row gutter={[20, 20]} className="section">
        {initial
          ? [0, 1, 2].map((i) => (
              <Col key={i} xs={24} md={12} xl={8}>
                <Card variant="borderless" className="theme-card">
                  <Skeleton active />
                </Card>
              </Col>
            ))
          : (dashboard?.themes ?? []).map((t) => (
              <Col key={t.theme} xs={24} md={12} xl={8}>
                <ThemeCard stats={t} />
              </Col>
            ))}
      </Row>

      <Card className="section phase-card" variant="borderless" title="Contest timeline">
        {!settings ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : (
          <>
            <Steps
              current={phase}
              status={phase === 3 ? "finish" : "process"}
              responsive
              items={[
                {
                  title: "Submissions",
                  description: settings.submissionWindowOpenNow ? "Open" : "Closed",
                },
                { title: "Screening", description: "Select / reject by the Process Admin" },
                {
                  title: "Jury evaluation",
                  description: settings.juryEvaluationOpen ? `Opened ${formatDateTime(settings.juryEvaluationOpenedAt)}` : "Not started",
                },
                {
                  title: "Results",
                  description: settings.resultsPublished ? `Published ${formatDateTime(settings.resultsPublishedAt)}` : "Not published",
                },
              ]}
            />

            <div className="phase-action">
              {!settings.juryEvaluationOpen ? (
                <>
                  <Alert
                    type="warning"
                    showIcon
                    title="Opening jury evaluation closes submissions. Only photographs the Process Admin has selected and finalized go to the jury; Pending and Rejected photographs are not forwarded. Screening follows the photo selection period in Settings. This cannot be undone."
                  />
                  <Popconfirm
                    title="Open jury evaluation now?"
                    description="Submissions close. Process Admin screening is not affected."
                    okText="Open evaluation"
                    onConfirm={handleOpenJury}
                  >
                    <Button type="primary" icon={<PlayCircleOutlined />} loading={saving}>
                      Open jury evaluation
                    </Button>
                  </Popconfirm>
                </>
              ) : (
                <>
                  <Alert type="info" showIcon title="The finalized selection is with the jury. Track scores and publish results from Jury Evaluation." />
                  <Button onClick={() => navigate(ROUTES.adminEvaluation)}>
                    Go to jury evaluation <ArrowRightOutlined />
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </Card>
    </>
  );
};

export default AdminDashboardPage;
