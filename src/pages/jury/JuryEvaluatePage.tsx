import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Col, Empty, Flex, Pagination, Row, Segmented, Spin, Tag } from "antd";
import { CheckCircleOutlined, StarOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import PhotoCard from "../../components/photo/PhotoCard";
import ScoreModal from "./ScoreModal";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchJuryPhotos, fetchJuryProgress } from "../../app/slices/jurySlice";
import { formatScore } from "../../utils/format";
import type { JuryPhoto, JuryPhotoFilter } from "../../services/types";

type ScoredView = "all" | "unscored" | "scored";

const JuryEvaluatePage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const photos = useAppSelector((s) => s.jury.photos);
  const progress = useAppSelector((s) => s.jury.progress);
  const loading = useAppSelector((s) => s.jury.loading.photos);
  const [filter, setFilter] = useState<JuryPhotoFilter>({ page: 1, pageSize: 12, scored: false });
  const [view, setView] = useState<ScoredView>("unscored");
  const [active, setActive] = useState<JuryPhoto | null>(null);

  const readOnly = !!progress?.isFinalSubmitted;

  const load = useCallback(() => {
    dispatch(fetchJuryPhotos(filter)).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, filter, message]);

  useEffect(load, [load]);
  useEffect(() => {
    dispatch(fetchJuryProgress());
  }, [dispatch]);

  const changeView = (v: ScoredView) => {
    setView(v);
    setFilter((f) => ({ ...f, page: 1, scored: v === "all" ? undefined : v === "scored" }));
  };

  return (
    <>
      <PageHeader
        title="Evaluate Photographs"
        subtitle={progress ? `${progress.scoredPhotos} of ${progress.totalPhotos} scored` : undefined}
      />

      {readOnly && <Alert type="success" showIcon style={{ marginBottom: 16 }} title="Final evaluation submitted — scores are read-only." />}

      <Flex gap={12} wrap style={{ marginBottom: 16 }}>
        <Segmented<ScoredView>
          value={view}
          onChange={changeView}
          options={[
            { label: "Not scored", value: "unscored" },
            { label: "Scored", value: "scored" },
            { label: "All", value: "all" },
          ]}
        />
        <ThemeSelect allowClear placeholder="All themes" style={{ width: 160 }} onChange={(theme) => setFilter((f) => ({ ...f, theme, page: 1 }))} />
      </Flex>

      <Spin spinning={loading}>
        {photos && photos.items.length === 0 ? (
          <Empty description={view === "unscored" ? "All photographs in this view are scored" : "No photographs"} />
        ) : (
          <Row gutter={[16, 16]}>
            {photos?.items.map((p) => (
              <Col key={p.photoId} xs={24} sm={12} lg={8} xl={6}>
                <PhotoCard
                  photo={p}
                  tags={
                    p.myScore != null ? (
                      <Tag icon={<CheckCircleOutlined />} color="green">My score: {formatScore(p.myScore)}</Tag>
                    ) : (
                      <Tag>Not scored</Tag>
                    )
                  }
                  actions={[
                    <Button key="score" type="link" icon={<StarOutlined />} onClick={() => setActive(p)}>
                      {readOnly ? "View" : p.myScore != null ? "Edit score" : "Score"}
                    </Button>,
                  ]}
                />
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      {photos && photos.totalCount > (photos.pageSize ?? 12) && (
        <Flex justify="center" style={{ marginTop: 24 }}>
          <Pagination
            current={photos.page}
            pageSize={photos.pageSize}
            total={photos.totalCount}
            onChange={(page, pageSize) => setFilter((f) => ({ ...f, page, pageSize }))}
          />
        </Flex>
      )}

      <ScoreModal
        photo={active}
        maxScore={progress?.maxScore ?? 10}
        readOnly={readOnly}
        onClose={() => setActive(null)}
        onSaved={() => {
          setActive(null);
          load();
          dispatch(fetchJuryProgress());
        }}
      />
    </>
  );
};

export default JuryEvaluatePage;
