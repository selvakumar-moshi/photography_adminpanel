import { useEffect, useState } from "react";
import { Alert, App, Button, Card, Col, Flex, Popconfirm, Progress, Row, Select, Spin, Table, Tabs, Tooltip } from "antd";
import { CheckCircleFilled, DownloadOutlined, EyeInvisibleOutlined, LockOutlined, ReloadOutlined, SendOutlined, StopOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import RankBadge from "../../components/common/RankBadge";
import ThemeSelect from "../../components/common/ThemeSelect";
import UserAvatar from "../../components/common/UserAvatar";
import { EntryCodeTag, Pill, ThemeTag } from "../../components/common/Tags";
import TableThumb from "../../components/photo/TableThumb";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchSettings } from "../../app/slices/adminSlice";
import { invalidateApiCache } from "../../app/createAppAsyncThunk";
import {
  exportRankings,
  fetchJuryStatus,
  fetchRankings,
  fetchScores,
  publishResults,
  unpublishResults,
} from "../../app/slices/evaluationSlice";
import { DEFAULT_PAGE_SIZE } from "../../constants/app";
import { downloadBlob } from "../../utils/download";
import { formatDateTime, formatScore } from "../../utils/format";
import type { JuryScoreDetail, JuryStatus, PhotoScoreSummary, PhotoTheme, ScoreFilter } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const JuryStatusCard = ({ jury }: { jury: JuryStatus }) => {
  const percent = jury.totalToScore ? Math.round((jury.scoredCount / jury.totalToScore) * 100) : 0;
  return (
    <Card variant="borderless" className={`jury-card${jury.isFinalSubmitted ? " is-final" : ""}`}>
      <Flex gap={16} align="center">
        <Progress
          type="circle"
          size={76}
          percent={percent}
          strokeColor={jury.isFinalSubmitted ? "#2f7d5b" : "#c9a24b"}
          format={() => (jury.isFinalSubmitted ? <CheckCircleFilled style={{ color: "#2f7d5b" }} /> : `${percent}%`)}
        />
        <div className="jury-card-info">
          <div className="eyebrow">Jury {jury.juryNumber}</div>
          {jury.assigned ? (
            <>
              <div className="jury-card-name">{jury.juryName}</div>
              <div className="cell-sub">{jury.email}</div>
            </>
          ) : (
            <div className="jury-card-name muted-text">Not assigned</div>
          )}
        </div>
      </Flex>
      <div className="jury-card-foot">
        <span>
          <strong>{jury.scoredCount}</strong> / {jury.totalToScore} scored
        </span>
        {jury.isFinalSubmitted ? (
          <Pill color="#2f7d5b" icon={<LockOutlined />}>Submitted {formatDateTime(jury.finalSubmittedAt)}</Pill>
        ) : jury.assigned ? (
          <Pill color="#b7791f">In progress</Pill>
        ) : (
          <Pill color="#8a8577">Awaiting assignment</Pill>
        )}
      </div>
    </Card>
  );
};

const EvaluationPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const { juries, scores, rankings, loading, saving } = useAppSelector((s) => s.evaluation);
  const settings = useAppSelector((s) => s.admin.settings);

  const [rankTheme, setRankTheme] = useState<PhotoTheme | undefined>();
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>({ page: 1, pageSize: DEFAULT_PAGE_SIZE });

  // Jury members submit from their own sessions, which cannot clear this browser's request cache: start from fresh
  // data on entering the page, and Refresh reloads every tab (jury status, individual scores, rankings).
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => {
    invalidateApiCache("evaluation/");
    setRefreshKey((k) => k + 1);
  };

  // Declared before the loading effects, so it runs first when the page opens.
  useEffect(() => {
    invalidateApiCache("evaluation/");
  }, []);

  useEffect(() => {
    dispatch(fetchJuryStatus()).unwrap().catch(showApiError(message));
    dispatch(fetchSettings());
  }, [dispatch, message, refreshKey]);
  useEffect(() => {
    dispatch(fetchRankings(rankTheme)).unwrap().catch(showApiError(message));
  }, [dispatch, rankTheme, message, refreshKey]);
  useEffect(() => {
    dispatch(fetchScores(scoreFilter)).unwrap().catch(showApiError(message));
  }, [dispatch, scoreFilter, message, refreshKey]);

  const allFinal = juries.length > 0 && juries.every((j) => j.isFinalSubmitted);

  const handleExport = async () => {
    try {
      const { blob, fileName } = await dispatch(exportRankings(rankTheme)).unwrap();
      downloadBlob(blob, fileName);
    } catch (err) {
      message.error(String(err));
    }
  };

  const handlePublish = async (publish: boolean) => {
    try {
      await dispatch(publish ? publishResults() : unpublishResults()).unwrap();
      message.success(publish ? "Results published" : "Results unpublished");
      dispatch(fetchSettings());
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Judging"
        title="Jury evaluation"
        subtitle="Follow each jury member, review individual scores and publish the final rankings."
        extra={
          <>
            <Button icon={<ReloadOutlined />} onClick={refresh}>Refresh</Button>
            {settings?.resultsPublished ? (
              <Popconfirm title="Hide published results?" onConfirm={() => handlePublish(false)}>
                <Button icon={<StopOutlined />} loading={saving}>Unpublish Results</Button>
              </Popconfirm>
            ) : (
              <Popconfirm title="Publish final results publicly?" description="Winners become visible on the public results page." onConfirm={() => handlePublish(true)} disabled={!allFinal}>
                <Tooltip title={!allFinal ? "Available once all three juries have submitted their final evaluation" : undefined}>
                  <Button type="primary" className="btn-gold-solid" icon={<SendOutlined />} disabled={!allFinal} loading={saving}>
                    Publish results
                  </Button>
                </Tooltip>
              </Popconfirm>
            )}
          </>
        }
      />

      <Tabs
        className="page-tabs"
        items={[
          {
            key: "juries",
            label: "Jury Status",
            children: (
              <Spin spinning={loading.juries}>
                <Row gutter={[20, 20]}>
                  {juries.map((j) => (
                    <Col key={j.juryNumber} xs={24} md={12} xl={8}>
                      <JuryStatusCard jury={j} />
                    </Col>
                  ))}
                </Row>
              </Spin>
            ),
          },
          {
            key: "scores",
            label: "Individual Scores",
            children: (
              <>
                <p className="muted-text" style={{ marginTop: 0 }}>
                  Scores appear here once a jury member submits the final evaluation; marks still being worked on are not shown.
                  Each jury member's scores appear as soon as that member submits, independently of the others.
                </p>
                {juries.some((j) => j.assigned && !j.isFinalSubmitted) && (
                  <Alert
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                    title="Waiting for final submission"
                    description={juries
                      .filter((j) => j.assigned && !j.isFinalSubmitted)
                      .map((j) => `Jury ${j.juryNumber}: ${j.scoredCount} of ${j.totalToScore} marked (temporary, not yet submitted)`)
                      .join(" · ")}
                  />
                )}
                <Flex gap={12} wrap style={{ marginBottom: 16 }}>
                  <ThemeSelect allowClear placeholder="All themes" style={{ width: 160 }} onChange={(theme) => setScoreFilter((f) => ({ ...f, theme, page: 1 }))} />
                  <Select<number | undefined>
                    allowClear
                    placeholder="All juries"
                    style={{ width: 140 }}
                    options={[1, 2, 3].map((n) => ({ label: `Jury ${n}`, value: n }))}
                    onChange={(juryNumber) => setScoreFilter((f) => ({ ...f, juryNumber, page: 1 }))}
                  />
                </Flex>
                <Table<JuryScoreDetail>
                  className="data-table"
                  rowKey="scoreId"
                  loading={loading.scores}
                  dataSource={scores?.items ?? []}
                  locale={{ emptyText: "No submitted jury evaluations yet" }}
                  scroll={{ x: 900 }}
                  pagination={{
                    current: scores?.page ?? scoreFilter.page,
                    pageSize: scores?.pageSize ?? scoreFilter.pageSize,
                    total: scores?.totalCount ?? 0,
                    showSizeChanger: true,
                    onChange: (page, pageSize) => setScoreFilter((f) => ({ ...f, page, pageSize })),
                  }}
                  columns={[
                    {
                      title: "Photo",
                      dataIndex: "entryCode",
                      render: (code: string | null | undefined, r) => (
                        <div>
                          {r.photoTitle && <div className="cell-title">{r.photoTitle}</div>}
                          {code && <EntryCodeTag code={code} />}
                        </div>
                      ),
                    },
                    { title: "Theme", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
                    {
                      title: "Jury",
                      dataIndex: "juryNumber",
                      render: (n, r) => (
                        <Flex gap={8} align="center">
                          <UserAvatar name={r.juryName} size={26} />
                          <span>
                            {r.juryName} <span className="muted-text">· Jury {n}</span>
                          </span>
                        </Flex>
                      ),
                    },
                    { title: "Score", dataIndex: "score", render: (v) => <span className="score-total">{formatScore(v)}</span> },
                    { title: "Comments", dataIndex: "comments", render: (v) => v ?? <span className="muted-text">—</span> },
                    {
                      title: "State",
                      dataIndex: "isFinal",
                      render: (v: boolean) => (v ? <Pill color="#2f7d5b" icon={<LockOutlined />}>Final</Pill> : <Pill color="#8a8577">Draft</Pill>),
                    },
                    { title: "Updated", render: (_, r) => formatDateTime(r.updatedAt ?? r.createdAt) },
                  ]}
                />
              </>
            ),
          },
          {
            key: "rankings",
            label: "Combined Scores & Rankings",
            children: (
              <>
                <p className="muted-text" style={{ marginTop: 0 }}>
                  Overall marks count only the scores of jury members who have submitted their final evaluation.
                </p>
                <Flex gap={12} wrap style={{ marginBottom: 16 }}>
                  <ThemeSelect allowClear placeholder="All themes" style={{ width: 160 }} value={rankTheme} onChange={setRankTheme} />
                  <Button icon={<DownloadOutlined />} onClick={handleExport} loading={saving}>
                    Export CSV
                  </Button>
                </Flex>
                <Table<PhotoScoreSummary>
                  className="data-table"
                  rowKey="photoId"
                  loading={loading.rankings}
                  dataSource={rankings}
                  scroll={{ x: 1100 }}
                  pagination={{ pageSize: 50, showSizeChanger: true }}
                  columns={[
                    { title: "Theme", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
                    {
                      title: "Rank",
                      dataIndex: "rank",
                      width: 90,
                      render: (r: number, row) => <RankBadge rank={r} winner={row.isWinner} />,
                    },
                    {
                      title: "Photograph",
                      dataIndex: "entryCode",
                      render: (code: string | null | undefined, row) => (
                        <Flex gap={12} align="center">
                          <TableThumb photo={row} alt={row.title || code || "Photograph"} />
                          <div>
                            {row.title && <div className="cell-title">{row.title}</div>}
                            {code && <EntryCodeTag code={code} />}
                            {row.identityRevealed ? (
                              <div className="cell-sub">
                                {[row.photographerName, row.contestantNumber, row.country].filter(Boolean).join(" · ")}
                              </div>
                            ) : (
                              <div className="cell-sub">
                                <EyeInvisibleOutlined /> Photographer hidden until all juries submit
                              </div>
                            )}
                          </div>
                        </Flex>
                      ),
                    },
                    { title: "Jury 1", dataIndex: "jury1Score", render: formatScore },
                    { title: "Jury 2", dataIndex: "jury2Score", render: formatScore },
                    { title: "Jury 3", dataIndex: "jury3Score", render: formatScore },
                    { title: "Total", dataIndex: "totalScore", render: (v) => <span className="score-total">{formatScore(v)}</span> },
                    { title: "Average", dataIndex: "averageScore", render: formatScore },
                  ]}
                />
              </>
            ),
          },
        ]}
      />
    </>
  );
};

export default EvaluationPage;
