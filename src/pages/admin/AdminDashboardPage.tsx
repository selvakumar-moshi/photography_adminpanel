import { useCallback, useEffect } from "react";
import { Alert, App, Button, Card, Col, Popconfirm, Row, Skeleton, Steps, Tooltip } from "antd";
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileImageOutlined,
  HourglassOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchAdminDashboard, openJuryEvaluation } from "../../app/slices/adminSlice";
import { STATUS_COLORS, THEME_COLORS, THEME_DESCRIPTIONS, THEME_LABELS } from "../../constants/app";
import { ROUTES } from "../../constants/routes";
import { formatDateTime } from "../../utils/format";
import type { ContestSettings, ThemeStats } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

/** Index of the active phase: 0 submissions, 1 curation, 2 jury, 3 results. */
const currentPhase = (s: ContestSettings) =>
  s.resultsPublished ? 3 : s.juryEvaluationOpen ? 2 : s.submissionWindowOpenNow ? 0 : 1;

const ThemeCard = ({ stats }: { stats: ThemeStats }) => {
  const color = THEME_COLORS[stats.theme];
  const total = stats.totalSubmissions;
  const segments = [
    { key: "Selected", value: stats.selected, color: STATUS_COLORS.Selected },
    { key: "Pending", value: stats.pending, color: "var(--border-strong)" },
    { key: "Rejected", value: stats.rejected, color: STATUS_COLORS.Rejected },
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

      {stats.selectionLimit != null && (
        <div className="theme-card-limit">
          Selection limit <strong>{stats.selected}</strong> / {stats.selectionLimit}
          {stats.selected > stats.selectionLimit && <span className="over-limit"> · over limit</span>}
        </div>
      )}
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
      message.success("Jury evaluation opened. Pending photographs were marked Rejected.");
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  const total = dashboard?.totalSubmissions ?? 0;
  const phase = settings ? currentPhase(settings) : 0;

  return (
    <>
      <PageHeader
        eyebrow="Contest Office"
        title={firstName ? `Welcome back, ${firstName}` : "Contest overview"}
        subtitle="Live view of entries, curation and judging across all categories."
        extra={
          <>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
              Refresh
            </Button>
            <Button type="primary" onClick={() => navigate(ROUTES.adminPhotos)}>
              Review entries <ArrowRightOutlined />
            </Button>
          </>
        }
      />

      <Row gutter={[20, 20]} className="section">
        <Col xs={12} md={8} xl={5}>
          <StatCard title="Participants" value={dashboard?.totalParticipants ?? 0} icon={<TeamOutlined />} loading={initial} footer="Registered photographers" />
        </Col>
        <Col xs={12} md={8} xl={5}>
          <StatCard title="Submissions" value={total} icon={<FileImageOutlined />} color="#9a7425" loading={initial} footer="Across all categories" />
        </Col>
        <Col xs={12} md={8} xl={5}>
          <StatCard
            title="Selected"
            value={dashboard?.totalSelected ?? 0}
            icon={<CheckCircleOutlined />}
            color={STATUS_COLORS.Selected}
            loading={initial}
            footer={`${pct(dashboard?.totalSelected ?? 0, total)}% of submissions`}
          />
        </Col>
        <Col xs={12} md={12} xl={4}>
          <StatCard
            title="Rejected"
            value={dashboard?.totalRejected ?? 0}
            icon={<CloseCircleOutlined />}
            color={STATUS_COLORS.Rejected}
            loading={initial}
            footer={`${pct(dashboard?.totalRejected ?? 0, total)}% of submissions`}
          />
        </Col>
        <Col xs={24} md={12} xl={5}>
          <StatCard
            title="Awaiting review"
            value={dashboard?.totalPending ?? 0}
            icon={<HourglassOutlined />}
            color="#b7791f"
            loading={initial}
            footer={dashboard?.totalPending ? "Needs a curator decision" : "All entries reviewed"}
          />
        </Col>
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
                  description: settings.submissionWindowOpenNow
                    ? `Open${settings.submissionDeadline ? ` · closes ${formatDateTime(settings.submissionDeadline)}` : ""}`
                    : "Closed",
                },
                { title: "Curation", description: `${dashboard?.totalPending ?? 0} awaiting review` },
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
                    title="Opening jury evaluation closes submissions, marks every Pending entry as Rejected and locks curation. This cannot be undone."
                  />
                  <Popconfirm
                    title="Open jury evaluation now?"
                    description="Pending entries will be rejected and curation locked."
                    okText="Open evaluation"
                    onConfirm={handleOpenJury}
                  >
                    <Tooltip title={!dashboard?.totalSelected ? "Select at least one photograph first" : undefined}>
                      <Button type="primary" icon={<PlayCircleOutlined />} loading={saving} disabled={!dashboard?.totalSelected}>
                        Open jury evaluation
                      </Button>
                    </Tooltip>
                  </Popconfirm>
                </>
              ) : (
                <>
                  <Alert type="info" showIcon title="Selected photographs are with the jury. Track scores and publish results from Jury Evaluation." />
                  <Button onClick={() => navigate(ROUTES.adminEvaluation)}>
                    Go to jury evaluation <ArrowRightOutlined />
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </Card>

      <div className="section-heading">
        <h3>Categories</h3>
        <span>Curation progress by theme</span>
      </div>
      <Row gutter={[20, 20]}>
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
    </>
  );
};

export default AdminDashboardPage;
