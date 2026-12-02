import { useEffect } from "react";
import { Card, Col, Empty, Result, Row, Spin, Tag, Typography } from "antd";
import { TrophyOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import PhotoCard from "../../components/photo/PhotoCard";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchPublishedResults } from "../../app/slices/evaluationSlice";
import { THEMES, THEME_LABELS } from "../../constants/app";
import { formatScore } from "../../utils/format";

const RANK_COLORS: Record<number, string> = { 1: "gold", 2: "default", 3: "orange" };

/** Public winners list (available once the admin publishes results). */
const ResultsPage = () => {
  const dispatch = useAppDispatch();
  const results = useAppSelector((s) => s.evaluation.publishedResults);
  const loading = useAppSelector((s) => s.evaluation.loading.results);

  useEffect(() => {
    dispatch(fetchPublishedResults());
  }, [dispatch]);

  if (!loading && results.length === 0) {
    return <Result icon={<TrophyOutlined />} title="Results are not published yet" subTitle="Please check back after the jury evaluation is complete." />;
  }

  return (
    <Spin spinning={loading}>
      <PageHeader title="Contest Results" subtitle="Congratulations to all the winners!" />
      {THEMES.map((theme) => {
        const winners = results.filter((r) => r.theme === theme);
        return (
          <Card key={theme} title={THEME_LABELS[theme]} style={{ marginBottom: 24 }}>
            {winners.length === 0 ? (
              <Empty description="No winners in this theme" />
            ) : (
              <Row gutter={[16, 16]}>
                {winners.map((w) => (
                  <Col key={`${w.theme}-${w.rank}-${w.photoTitle}`} xs={24} sm={12} lg={8}>
                    <PhotoCard
                      photo={{ imageUrl: w.imageUrl, title: w.photoTitle, theme: w.theme, country: w.country }}
                      tags={<Tag icon={<TrophyOutlined />} color={RANK_COLORS[w.rank] ?? "blue"}>Rank #{w.rank}</Tag>}
                    >
                      <Typography.Text style={{ display: "block", marginTop: 8 }}>by {w.photographerName}</Typography.Text>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        Total {formatScore(w.totalScore)} · Avg {formatScore(w.averageScore)}
                      </Typography.Text>
                    </PhotoCard>
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        );
      })}
    </Spin>
  );
};

export default ResultsPage;
