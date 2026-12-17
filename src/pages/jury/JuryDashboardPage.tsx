import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Card, Col, Progress, Row } from "antd";
import { ArrowRightOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import FullPageLoader from "../../components/common/FullPageLoader";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchJuryProgress } from "../../app/slices/jurySlice";
import { THEME_COLORS, THEME_LABELS } from "../../constants/app";
import { ROUTES } from "../../constants/routes";
import { formatDateTime } from "../../utils/format";
import { showApiError } from "../../utils/apiError";
import JurySubmitPanel from "./JurySubmitPanel";

const JuryDashboardPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const progress = useAppSelector((s) => s.jury.progress);
  const loading = useAppSelector((s) => s.jury.loading.progress);
  const firstName = useAppSelector((s) => s.auth.user?.fullName?.split(" ")[0]);
  const [progressError, setProgressError] = useState<string | null>(null);

  const load = useCallback(() => {
    dispatch(fetchJuryProgress())
      .unwrap()
      .then(
        () => setProgressError(null),
        (err) => {
          setProgressError(String(err));
          showApiError(message)(err);
        },
      );
  }, [dispatch, message]);

  useEffect(load, [load]);

  if (!progress && loading) return <FullPageLoader />;
  // A failed load is shown with Retry (never a blank page).
  if (!progress)
    return (
      <>
        <PageHeader eyebrow="Jury Room" title={firstName ? `Welcome, ${firstName}` : "Jury room"} />
        <JurySubmitPanel progress={null} progressError={progressError} onRetry={load} />
      </>
    );

  const percent = progress.totalPhotos ? Math.round((progress.scoredPhotos / progress.totalPhotos) * 100) : 0;

  return (
    <>
      <PageHeader
        eyebrow={`Jury ${progress.juryNumber}`}
        title={firstName ? `Welcome, ${firstName}` : "Jury room"}
        subtitle="Score each photograph from 1 to 10."
      />

      {!progress.evaluationOpen && (
        <Alert
          className="section-tight"
          type="info"
          showIcon
          title={progress.evaluationMessage ?? "Evaluation hasn't opened yet. The contest office will open it once curation is complete."}
        />
      )}
      {progress.isFinalSubmitted && (
        <Alert
          className="section-tight"
          type="success"
          showIcon
          icon={<LockOutlined />}
          title={`Final evaluation submitted on ${formatDateTime(progress.finalSubmittedAt)}. Thank you — your scores are locked.`}
        />
      )}

      <JurySubmitPanel
        progress={progress}
        progressError={progressError}
        onRetry={load}
        onShowUnmarked={() => navigate(ROUTES.juryEvaluate)}
      />

      <Row gutter={[20, 20]} className="section">
        <Col xs={24} lg={10}>
          <Card variant="borderless" className="jury-hero">
            <Progress
              type="circle"
              size={168}
              percent={percent}
              strokeWidth={7}
              strokeColor={{ "0%": "#e7c977", "100%": "#a9802f" }}
              railColor="rgba(255,255,255,0.08)"
              format={() => (
                <span className="jury-hero-ring">
                  <strong>{progress.scoredPhotos}</strong>
                  <span>of {progress.totalPhotos}</span>
                </span>
              )}
            />
            <div className="jury-hero-text">
              <div className="eyebrow eyebrow-accent">Your progress</div>
              <h3>{progress.remaining ? `${progress.remaining} photograph${progress.remaining === 1 ? "" : "s"} to go` : "All photographs scored"}</h3>
              <p>
                {progress.isFinalSubmitted
                  ? "Your final evaluation is submitted and locked. You can still view your marks."
                  : progress.remaining
                    ? "Pick up where you left off — unscored work is shown first."
                    : "Review your scores if needed, then click Submit Final Evaluation."}
              </p>
              <Button
                type="primary"
                size="large"
                className="btn-gold-solid"
                disabled={!progress.evaluationOpen}
                onClick={() => navigate(ROUTES.juryEvaluate)}
              >
                {progress.remaining ? "Continue scoring" : "Review scores"} <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card variant="borderless" title="By category" className="full-height">
            <div className="category-progress">
              {progress.themes.map((t) => {
                const p = t.totalPhotos ? Math.round((t.scoredPhotos / t.totalPhotos) * 100) : 0;
                return (
                  <div key={t.theme} className="category-progress-row">
                    <div className="category-progress-label">
                      <span className="legend-dot" style={{ background: THEME_COLORS[t.theme] }} />
                      {THEME_LABELS[t.theme]}
                    </div>
                    <Progress percent={p} strokeColor={THEME_COLORS[t.theme]} showInfo={false} style={{ flex: 1, margin: 0 }} />
                    <div className="category-progress-count">
                      {t.scoredPhotos}/{t.totalPhotos}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default JuryDashboardPage;
