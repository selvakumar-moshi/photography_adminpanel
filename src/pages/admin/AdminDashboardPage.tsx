import { useCallback, useEffect } from "react";
import { Alert, App, Button, Card, Col, Descriptions, Popconfirm, Row, Table, Tag } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined, FileImageOutlined, HourglassOutlined, PlayCircleOutlined, ReloadOutlined, TeamOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { ThemeTag } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchAdminDashboard, openJuryEvaluation } from "../../app/slices/adminSlice";
import { formatDateTime } from "../../utils/format";
import type { ThemeStats } from "../../services/types";

const AdminDashboardPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const dashboard = useAppSelector((s) => s.admin.dashboard);
  const loading = useAppSelector((s) => s.admin.loading.dashboard);
  const saving = useAppSelector((s) => s.admin.saving);
  const settings = dashboard?.settings;

  const load = useCallback(() => {
    dispatch(fetchAdminDashboard()).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, message]);

  useEffect(load, [load]);

  const handleOpenJury = async () => {
    try {
      await dispatch(openJuryEvaluation()).unwrap();
      message.success("Jury evaluation opened. Pending photos were marked Rejected.");
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Submissions, selection and contest workflow"
        extra={<Button icon={<ReloadOutlined />} onClick={load} loading={loading}>Refresh</Button>}
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} lg={4}><StatCard title="Participants" value={dashboard?.totalParticipants ?? 0} icon={<TeamOutlined />} loading={loading && !dashboard} /></Col>
        <Col xs={12} lg={5}><StatCard title="Total Submissions" value={dashboard?.totalSubmissions ?? 0} icon={<FileImageOutlined />} loading={loading && !dashboard} /></Col>
        <Col xs={12} lg={5}><StatCard title="Total Selected" value={dashboard?.totalSelected ?? 0} icon={<CheckCircleOutlined />} color="#389e0d" loading={loading && !dashboard} /></Col>
        <Col xs={12} lg={5}><StatCard title="Total Rejected" value={dashboard?.totalRejected ?? 0} icon={<CloseCircleOutlined />} color="#cf1322" loading={loading && !dashboard} /></Col>
        <Col xs={24} lg={5}><StatCard title="Pending Review" value={dashboard?.totalPending ?? 0} icon={<HourglassOutlined />} loading={loading && !dashboard} /></Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <Card title="Theme-wise Statistics">
            <Table<ThemeStats>
              rowKey="theme"
              loading={loading}
              dataSource={dashboard?.themes ?? []}
              pagination={false}
              size="middle"
              scroll={{ x: true }}
              columns={[
                { title: "Theme", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
                { title: "Submissions", dataIndex: "totalSubmissions" },
                {
                  title: "Selected",
                  dataIndex: "selected",
                  render: (v, r) => (
                    <>
                      <Tag color="success">{v}</Tag>
                      {r.selectionLimit != null && <span className="muted">/ {r.selectionLimit}</span>}
                    </>
                  ),
                },
                { title: "Rejected", dataIndex: "rejected", render: (v) => <Tag color="error">{v}</Tag> },
                { title: "Pending", dataIndex: "pending" },
              ]}
            />
          </Card>
        </Col>

        <Col xs={24} xl={10}>
          <Card title="Contest Workflow">
            {settings && (
              <>
                <Descriptions
                  column={1}
                  size="small"
                  items={[
                    { key: "sub", label: "Submissions", children: settings.submissionWindowOpenNow ? <Tag color="green">Open</Tag> : <Tag>Closed</Tag> },
                    { key: "deadline", label: "Deadline", children: formatDateTime(settings.submissionDeadline) },
                    { key: "jury", label: "Jury evaluation", children: settings.juryEvaluationOpen ? <Tag color="purple">Open since {formatDateTime(settings.juryEvaluationOpenedAt)}</Tag> : <Tag>Not started</Tag> },
                    { key: "results", label: "Results", children: settings.resultsPublished ? <Tag color="gold">Published</Tag> : <Tag>Not published</Tag> },
                  ]}
                />
                {!settings.juryEvaluationOpen ? (
                  <>
                    <Alert
                      type="warning"
                      showIcon
                      style={{ margin: "16px 0" }}
                      title="Opening jury evaluation closes submissions, marks all Pending photos as Rejected and locks the selection. This cannot be undone."
                    />
                    <Popconfirm title="Open jury evaluation now?" okText="Open" onConfirm={handleOpenJury}>
                      <Button type="primary" icon={<PlayCircleOutlined />} loading={saving} disabled={!dashboard?.totalSelected}>
                        Open Jury Evaluation
                      </Button>
                    </Popconfirm>
                  </>
                ) : (
                  <Alert type="info" showIcon style={{ marginTop: 16 }} title="Selected photos are now with the jury. Track progress on the Jury Evaluation page." />
                )}
              </>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AdminDashboardPage;
