import { useCallback, useEffect } from "react";
import { Alert, App, Button, Card, Col, Flex, Popconfirm, Progress, Row, Typography } from "antd";
import { CheckCircleOutlined, LockOutlined, StarOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import FullPageLoader from "../../components/common/FullPageLoader";
import { ThemeTag } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchJuryProgress, submitFinalEvaluation } from "../../app/slices/jurySlice";
import { ROUTES } from "../../constants/routes";
import { formatDateTime } from "../../utils/format";

const JuryDashboardPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const progress = useAppSelector((s) => s.jury.progress);
  const loading = useAppSelector((s) => s.jury.loading.progress);
  const saving = useAppSelector((s) => s.jury.saving);

  const load = useCallback(() => {
    dispatch(fetchJuryProgress()).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, message]);

  useEffect(load, [load]);

  const submitFinal = async () => {
    try {
      await dispatch(submitFinalEvaluation()).unwrap();
      message.success("Final evaluation submitted. Your scores are now locked.");
    } catch (err) {
      message.error(String(err));
    }
  };

  if (!progress && loading) return <FullPageLoader />;
  if (!progress) return null;

  const percent = progress.totalPhotos ? Math.round((progress.scoredPhotos / progress.totalPhotos) * 100) : 0;

  return (
    <>
      <PageHeader
        title={`Jury ${progress.juryNumber} — Evaluation Progress`}
        subtitle={`Score each photograph from 0 to ${progress.maxScore}. Your scores are visible only to you and the admin.`}
        extra={
          <Button type="primary" icon={<StarOutlined />} disabled={!progress.evaluationOpen} onClick={() => navigate(ROUTES.juryEvaluate)}>
            Evaluate Photos
          </Button>
        }
      />

      {!progress.evaluationOpen && (
        <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Jury evaluation has not been opened by the admin yet." />
      )}
      {progress.isFinalSubmitted && (
        <Alert
          type="success"
          showIcon
          icon={<LockOutlined />}
          style={{ marginBottom: 16 }}
          title={`Final evaluation submitted on ${formatDateTime(progress.finalSubmittedAt)}. Scores can no longer be changed.`}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={8}><StatCard title="Photos to evaluate" value={progress.totalPhotos} /></Col>
        <Col xs={12} md={8}><StatCard title="Scored" value={progress.scoredPhotos} color="#389e0d" /></Col>
        <Col xs={12} md={8}><StatCard title="Remaining" value={progress.remaining} color={progress.remaining ? "#d46b08" : undefined} /></Col>
      </Row>

      <Card title="Theme-wise progress" style={{ marginBottom: 24 }}>
        <Flex vertical gap={16}>
          <Progress percent={percent} status={percent === 100 ? "success" : "active"} />
          {progress.themes.map((t) => (
            <Flex key={t.theme} align="center" gap={12}>
              <div style={{ width: 110 }}><ThemeTag theme={t.theme} /></div>
              <Progress
                style={{ flex: 1, margin: 0 }}
                percent={t.totalPhotos ? Math.round((t.scoredPhotos / t.totalPhotos) * 100) : 0}
                format={() => `${t.scoredPhotos}/${t.totalPhotos}`}
              />
            </Flex>
          ))}
        </Flex>
      </Card>

      {!progress.isFinalSubmitted && progress.evaluationOpen && (
        <Card>
          <Flex justify="space-between" align="center" wrap gap={12}>
            <Typography.Text>
              Once you submit your final evaluation, <strong>you cannot change any score</strong>.
            </Typography.Text>
            <Popconfirm
              title="Submit final evaluation?"
              description="All your scores will be locked permanently."
              okText="Submit"
              onConfirm={submitFinal}
              disabled={progress.remaining > 0}
            >
              <Button type="primary" danger icon={<CheckCircleOutlined />} disabled={progress.remaining > 0} loading={saving}>
                Submit Final Evaluation
              </Button>
            </Popconfirm>
          </Flex>
        </Card>
      )}
    </>
  );
};

export default JuryDashboardPage;
