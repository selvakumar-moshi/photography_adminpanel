import { useCallback, useEffect, useState } from "react";
import { Alert, App, Col, Empty, Flex, Pagination, Progress, Row, Segmented, Spin } from "antd";
import { CheckCircleFilled, LockOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import PhotoCard from "../../components/photo/PhotoCard";
import ScoreModal from "./ScoreModal";
import { Pill } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchJuryPhotos, fetchJuryProgress } from "../../app/slices/jurySlice";
import { formatScore } from "../../utils/format";
import type { JuryPhoto, JuryPhotoFilter } from "../../services/types";
import { showApiError } from "../../utils/apiError";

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
  const items = photos?.items ?? [];
  const activeIndex = active ? items.findIndex((p) => p.photoId === active.photoId) : -1;
  const nextPhoto = activeIndex >= 0 ? items[activeIndex + 1] ?? null : null;

  const load = useCallback(() => {
    dispatch(fetchJuryPhotos(filter)).unwrap().catch(showApiError(message));
  }, [dispatch, filter, message]);

  useEffect(load, [load]);
  useEffect(() => {
    dispatch(fetchJuryProgress());
  }, [dispatch]);

  const changeView = (v: ScoredView) => {
    setView(v);
    setFilter((f) => ({ ...f, page: 1, scored: v === "all" ? undefined : v === "scored" }));
  };

  const percent = progress?.totalPhotos ? Math.round((progress.scoredPhotos / progress.totalPhotos) * 100) : 0;

  return (
    <>
      <PageHeader
        eyebrow={progress ? `Jury ${progress.juryNumber}` : "Jury Room"}
        title="Evaluate photographs"
        subtitle="Open a photograph to score it. Your scores are private to you and the contest office."
        extra={
          progress && (
            <div className="header-progress">
              <span>
                <strong>{progress.scoredPhotos}</strong> of {progress.totalPhotos} scored
              </span>
              <Progress percent={percent} size="small" showInfo={false} style={{ width: 160, margin: 0 }} />
            </div>
          )
        }
      />

      {readOnly && (
        <Alert className="section-tight" type="success" showIcon icon={<LockOutlined />} title="Final evaluation submitted — scores are read-only." />
      )}

      <div className="toolbar">
        <Segmented<ScoredView>
          value={view}
          onChange={changeView}
          options={[
            { label: "To score", value: "unscored" },
            { label: "Scored", value: "scored" },
            { label: "All", value: "all" },
          ]}
        />
        <div className="toolbar-filters">
          <ThemeSelect allowClear placeholder="All categories" style={{ width: 170 }} onChange={(theme) => setFilter((f) => ({ ...f, theme, page: 1 }))} />
        </div>
      </div>

      <Spin spinning={loading}>
        {photos && items.length === 0 ? (
          <Empty
            className="empty-block"
            image={view === "unscored" ? <CheckCircleFilled className="empty-done" /> : undefined}
            description={view === "unscored" ? "Everything in this view is scored. Well done." : "No photographs"}
          />
        ) : (
          <Row gutter={[20, 20]}>
            {items.map((p) => (
              <Col key={p.photoId} xs={24} sm={12} lg={8} xxl={6}>
                <PhotoCard
                  photo={p}
                  onOpen={() => setActive(p)}
                  badge={
                    p.myScore != null ? (
                      <span className="score-badge">
                        {formatScore(p.myScore)}
                        <small>/{progress?.maxScore ?? 10}</small>
                      </span>
                    ) : (
                      <Pill color="#c9a24b" variant="glass">To score</Pill>
                    )
                  }
                />
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      {photos && photos.totalCount > (photos.pageSize ?? 12) && (
        <Flex justify="center" className="pager">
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
        hasNext={!!nextPhoto}
        onClose={() => setActive(null)}
        onSaved={(next) => {
          setActive(next ? nextPhoto : null);
          load();
          dispatch(fetchJuryProgress());
        }}
      />
    </>
  );
};

export default JuryEvaluatePage;
