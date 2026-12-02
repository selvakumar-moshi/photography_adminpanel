import { useCallback, useEffect, useState } from "react";
import { App, Button, Flex, Image, Popconfirm, Select, Table, Tabs, Tag } from "antd";
import { DownloadOutlined, ReloadOutlined, SendOutlined, StopOutlined, TrophyOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import { ThemeTag } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchSettings } from "../../app/slices/adminSlice";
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

const EvaluationPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const { juries, scores, rankings, loading, saving } = useAppSelector((s) => s.evaluation);
  const settings = useAppSelector((s) => s.admin.settings);

  const [rankTheme, setRankTheme] = useState<PhotoTheme | undefined>();
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>({ page: 1, pageSize: DEFAULT_PAGE_SIZE });

  const loadJuries = useCallback(() => {
    dispatch(fetchJuryStatus()).unwrap().catch((e) => message.error(String(e)));
    dispatch(fetchSettings());
  }, [dispatch, message]);

  useEffect(loadJuries, [loadJuries]);
  useEffect(() => {
    dispatch(fetchRankings(rankTheme)).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, rankTheme, message]);
  useEffect(() => {
    dispatch(fetchScores(scoreFilter)).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, scoreFilter, message]);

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
        title="Jury Evaluation"
        subtitle="Scores from all juries, combined rankings and results"
        extra={
          <>
            <Button icon={<ReloadOutlined />} onClick={loadJuries}>Refresh</Button>
            {settings?.resultsPublished ? (
              <Popconfirm title="Hide published results?" onConfirm={() => handlePublish(false)}>
                <Button icon={<StopOutlined />} loading={saving}>Unpublish Results</Button>
              </Popconfirm>
            ) : (
              <Popconfirm title="Publish final results publicly?" onConfirm={() => handlePublish(true)} disabled={!allFinal}>
                <Button type="primary" icon={<SendOutlined />} disabled={!allFinal} loading={saving}>
                  Publish Results
                </Button>
              </Popconfirm>
            )}
          </>
        }
      />

      <Tabs
        items={[
          {
            key: "juries",
            label: "Jury Status",
            children: (
              <Table<JuryStatus>
                rowKey="juryNumber"
                loading={loading.juries}
                dataSource={juries}
                pagination={false}
                scroll={{ x: 700 }}
                columns={[
                  { title: "Jury", dataIndex: "juryNumber", render: (n) => <Tag color="purple">Jury {n}</Tag> },
                  { title: "Name", dataIndex: "juryName", render: (v, j) => (j.assigned ? v : <Tag color="red">Not assigned</Tag>) },
                  { title: "Email", dataIndex: "email", render: (v) => v ?? "—" },
                  { title: "Progress", render: (_, j) => `${j.scoredCount} / ${j.totalToScore}` },
                  {
                    title: "Final Submission",
                    render: (_, j) =>
                      j.isFinalSubmitted ? <Tag color="green">Submitted {formatDateTime(j.finalSubmittedAt)}</Tag> : <Tag>Pending</Tag>,
                  },
                ]}
              />
            ),
          },
          {
            key: "scores",
            label: "Individual Scores",
            children: (
              <>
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
                  rowKey="scoreId"
                  loading={loading.scores}
                  dataSource={scores?.items ?? []}
                  scroll={{ x: 900 }}
                  pagination={{
                    current: scores?.page ?? scoreFilter.page,
                    pageSize: scores?.pageSize ?? scoreFilter.pageSize,
                    total: scores?.totalCount ?? 0,
                    showSizeChanger: true,
                    onChange: (page, pageSize) => setScoreFilter((f) => ({ ...f, page, pageSize })),
                  }}
                  columns={[
                    { title: "Photo", dataIndex: "photoTitle" },
                    { title: "Theme", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
                    { title: "Jury", dataIndex: "juryNumber", render: (n, r) => `Jury ${n} (${r.juryName})` },
                    { title: "Score", dataIndex: "score", render: formatScore },
                    { title: "Comments", dataIndex: "comments", render: (v) => v ?? "—" },
                    { title: "Final", dataIndex: "isFinal", render: (v: boolean) => (v ? <Tag color="green">Final</Tag> : <Tag>Draft</Tag>) },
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
                <Flex gap={12} wrap style={{ marginBottom: 16 }}>
                  <ThemeSelect allowClear placeholder="All themes" style={{ width: 160 }} value={rankTheme} onChange={setRankTheme} />
                  <Button icon={<DownloadOutlined />} onClick={handleExport} loading={saving}>
                    Export CSV
                  </Button>
                </Flex>
                <Table<PhotoScoreSummary>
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
                      render: (r: number, row) => (row.isWinner ? <Tag icon={<TrophyOutlined />} color="gold">#{r}</Tag> : `#${r}`),
                    },
                    {
                      title: "Photo",
                      dataIndex: "imageUrl",
                      render: (url: string, row) => <Image src={url} alt={row.title} width={72} height={48} style={{ objectFit: "cover", borderRadius: 4 }} />,
                    },
                    { title: "Title", dataIndex: "title" },
                    { title: "Photographer", dataIndex: "photographerName" },
                    { title: "Jury 1", dataIndex: "jury1Score", render: formatScore },
                    { title: "Jury 2", dataIndex: "jury2Score", render: formatScore },
                    { title: "Jury 3", dataIndex: "jury3Score", render: formatScore },
                    { title: "Total", dataIndex: "totalScore", render: (v) => <strong>{formatScore(v)}</strong> },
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
