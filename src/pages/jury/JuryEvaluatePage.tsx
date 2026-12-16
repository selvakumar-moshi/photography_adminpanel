import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, App, Button, Col, Empty, Flex, Pagination, Progress, Row, Segmented, Spin, Tooltip } from "antd";
import { CheckCircleFilled, CheckCircleOutlined, LockOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import PhotoCard from "../../components/photo/PhotoCard";
import { preloadImage } from "../../components/photo/photoImages";
import ScoreModal from "./ScoreModal";
import { Pill } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchJuryPhotos, fetchJuryProgress, submitFinalEvaluation } from "../../app/slices/jurySlice";
import { formatDateTime, formatScore } from "../../utils/format";
import type { JuryPhoto, JuryPhotoFilter } from "../../services/types";
import { showApiError } from "../../utils/apiError";
import { juryService } from "../../services/juryService";

type ScoredView = "all" | "unscored" | "scored";

const JuryEvaluatePage = () => {
  const { message, modal } = App.useApp();
  const dispatch = useAppDispatch();
  const photos = useAppSelector((s) => s.jury.photos);
  const progress = useAppSelector((s) => s.jury.progress);
  const loading = useAppSelector((s) => s.jury.loading.photos);
  const saving = useAppSelector((s) => s.jury.saving);
  // Guards against a second submission while the first is still on its way (double click, Enter in the dialog).
  const submitting = useRef(false);
  const [filter, setFilter] = useState<JuryPhotoFilter>({ page: 1, pageSize: 12, scored: false });
  const [view, setView] = useState<ScoredView>("unscored");
  const [active, setActive] = useState<JuryPhoto | null>(null);
  // Photographs visited in this popup session, so Previous returns to them even after they left the Pending list.
  const [history, setHistory] = useState<string[]>([]);
  // Photographs left with Previous: Next returns to them first (back / forward, like a browser).
  const [forward, setForward] = useState<string[]>([]);
  const [navigating, setNavigating] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);

  const readOnly = !!progress?.isFinalSubmitted;
  // Nothing is listed while evaluation is closed (no stale photographs from an earlier load).
  const items = progress?.evaluationOpen ? (photos?.items ?? []) : [];
  const activeIndex = active ? items.findIndex((p) => p.photoId === active.photoId) : -1;
  const nextPhoto = activeIndex >= 0 ? items[activeIndex + 1] ?? null : null;
  const previousOnPage = activeIndex > 0 ? items[activeIndex - 1] : null;

  // While scoring, load the next photograph's full-quality image so Save & Next shows it at once.
  const nextImageUrl = nextPhoto?.imageUrl;
  useEffect(() => {
    if (active) preloadImage(nextImageUrl);
  }, [active, nextImageUrl]);

  const load = useCallback(() => {
    dispatch(fetchJuryPhotos(filter)).unwrap().catch(showApiError(message));
  }, [dispatch, filter, message]);

  // Photographs are loaded only while evaluation is open (the server refuses them otherwise).
  const evaluationOpen = progress?.evaluationOpen ?? false;
  useEffect(() => {
    if (evaluationOpen) load();
  }, [load, evaluationOpen]);

  // Progress drives the Submit Final Evaluation panel: a failed load is shown (with Retry), never silently hidden.
  const loadProgress = useCallback(() => {
    dispatch(fetchJuryProgress())
      .unwrap()
      .then(
        () => setProgressError(null),
        (err) => setProgressError(String(err)),
      );
  }, [dispatch]);
  useEffect(loadProgress, [loadProgress]);

  /** Opens a photograph with its current mark from the server (a mark kept a moment ago is shown, not a stale copy). */
  const openFresh = async (target: JuryPhoto) => {
    setNavigating(true);
    try {
      setActive(await juryService.getPhoto(target.photoId));
    } catch (err) {
      showApiError(message)(err);
    } finally {
      setNavigating(false);
    }
  };

  const openFromGrid = (p: JuryPhoto) => {
    setHistory([]);
    setForward([]);
    setActive(p);
  };

  const closePopup = () => {
    setActive(null);
    setHistory([]);
    setForward([]);
  };

  const changeView = (v: ScoredView) => {
    setView(v);
    setFilter((f) => ({ ...f, page: 1, scored: v === "all" ? undefined : v === "scored" }));
  };

  const percent = progress?.totalPhotos ? Math.round((progress.scoredPhotos / progress.totalPhotos) * 100) : 0;
  // Server count: photographs forwarded to the jury that still have no mark (draft) from this jury member.
  const remaining = progress?.remaining ?? 0;
  const canSubmit = !!progress && progress.evaluationOpen && !readOnly && progress.totalPhotos > 0 && remaining === 0;
  // Save & Next can move on while another photograph follows on this page or any photograph is still unmarked.
  // After submission (browse only) Next follows this page.
  const hasNext = forward.length > 0 || (readOnly ? !!nextPhoto : !!nextPhoto || remaining > (active?.myScore == null ? 1 : 0));
  const hasPrevious = history.length > 0 || !!previousOnPage;

  /**
   * After Save & Next: the next photograph of this page, or, past the end of the page, the first photograph that still
   * has no mark (any page, any category), so the whole set can be marked in one pass. When none is left, the popup
   * closes and the jury member is told to submit.
   */
  const goToNext = async () => {
    const from = active;
    // After Previous, Next first returns along the way the jury member came.
    const ahead = forward[forward.length - 1];
    if (ahead && from) {
      setForward((f) => f.slice(0, -1));
      setHistory((h) => [...h, from.photoId]);
      await openFresh({ photoId: ahead } as JuryPhoto);
      if (!readOnly) {
        load();
        loadProgress();
      }
      return;
    }
    let next = nextPhoto;
    if (!next && !readOnly) {
      try {
        next = (await juryService.getPhotos({ page: 1, pageSize: 1, scored: false })).items[0] ?? null;
      } catch {
        next = null;
      }
      if (!next) message.success("All photographs are marked. Review them if needed, then click Submit Final Evaluation.");
    }
    if (next && from) {
      setHistory((h) => [...h, from.photoId]);
      await openFresh(next);
    } else {
      closePopup();
    }
    if (!readOnly) {
      load();
      loadProgress();
    }
  };

  /** Previous: the photograph this popup came from, or else the one before it on this page; its mark is re-read. */
  const goToPrevious = async () => {
    const back = history[history.length - 1];
    const target = back ?? previousOnPage?.photoId;
    if (!target) return;
    if (active) setForward((f) => [...f, active.photoId]);
    if (back) setHistory((h) => h.slice(0, -1));
    await openFresh({ photoId: target } as JuryPhoto);
    if (!readOnly) {
      load();
      loadProgress();
    }
  };

  /**
   * Final submission: "Save & Next" only keeps each mark as a temporary draft. Here the server checks that every
   * photograph has a valid mark from this jury member, saves them all permanently in one go, marks the evaluation
   * submitted and locks it. Only this jury member's own marks are involved.
   */
  const submitFinal = async () => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await dispatch(submitFinalEvaluation()).unwrap();
      message.success("Final evaluation submitted. All your marks are saved and locked.");
      closePopup();
      load();
    } catch (err) {
      showApiError(message)(err);
      loadProgress();
    } finally {
      submitting.current = false;
    }
  };

  const confirmSubmit = () => {
    if (!canSubmit || submitting.current) return;
    modal.confirm({
      title: "Submit final evaluation?",
      content: `Your marks for all ${progress?.scoredPhotos ?? 0} photographs will be saved and submitted together. You cannot change them afterwards.`,
      okText: "Submit",
      cancelText: "Cancel",
      icon: <CheckCircleOutlined />,
      onOk: submitFinal,
    });
  };

  return (
    <>
      <PageHeader
        eyebrow={progress ? `Jury ${progress.juryNumber}` : "Jury Room"}
        title="Evaluate photographs"
        subtitle="Open a photograph to score it. Marks are kept as you go and saved when you submit your final evaluation."
      />

      {/*
        Final submission panel: always rendered on this page (like the Process Admin finalize area), so the
        Submit Final Evaluation button never depends on the header layout or on progress having loaded.
      */}
      <section className={`jury-submit-panel${canSubmit ? " is-ready" : ""}`} aria-label="Final evaluation">
        <div className="jury-submit-status">
          {progress ? (
            <>
              <span>
                <strong>{progress.scoredPhotos}</strong> of <strong>{progress.totalPhotos}</strong> photographs marked
                {!readOnly && progress.evaluationOpen && remaining > 0 && (
                  <>
                    {" · "}
                    <strong>{remaining}</strong> still to mark
                  </>
                )}
              </span>
              <Progress percent={percent} size="small" showInfo={false} style={{ maxWidth: 320, margin: 0 }} />
              <span className="jury-submit-text">
                {readOnly
                  ? `Submitted on ${formatDateTime(progress.finalSubmittedAt)}. Your marks are saved and locked.`
                  : !progress.evaluationOpen
                    ? (progress.evaluationMessage ?? "Evaluation has not opened yet.")
                    : canSubmit
                      ? "All photographs are marked. Submit to save your marks permanently; until then they stay temporary."
                      : progress.totalPhotos === 0
                        ? "No photographs have been forwarded to the jury yet."
                        : "Your marks are kept as temporary drafts. Mark every photograph, then submit."}
              </span>
            </>
          ) : progressError ? (
            <Alert
              type="error"
              showIcon
              title="Your evaluation status could not be loaded."
              description={progressError}
              action={<Button size="small" onClick={loadProgress}>Retry</Button>}
            />
          ) : (
            <span className="jury-submit-text">Loading your evaluation status…</span>
          )}
        </div>
        {readOnly ? (
          <Button icon={<LockOutlined />} disabled>
            Final evaluation submitted
          </Button>
        ) : (
          <Tooltip
            title={
              !progress
                ? "Waiting for your evaluation status"
                : !progress.evaluationOpen
                  ? (progress.evaluationMessage ?? "Evaluation has not opened yet")
                  : remaining > 0
                    ? `${remaining} photograph${remaining === 1 ? "" : "s"} still to mark`
                    : undefined
            }
          >
            <Button type="primary" size="large" icon={<CheckCircleOutlined />} disabled={!canSubmit} loading={saving} onClick={confirmSubmit}>
              Submit Final Evaluation
            </Button>
          </Tooltip>
        )}
      </section>

      {progress && !progress.evaluationOpen && (
        <Alert
          className="section-tight"
          type="info"
          showIcon
          icon={<LockOutlined />}
          title={progress.evaluationMessage ?? "Evaluation has not opened yet."}
        />
      )}

      <div className="toolbar">
        <Segmented<ScoredView>
          value={view}
          onChange={changeView}
          options={[
            { label: "Pending", value: "unscored" },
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
                  onOpen={() => openFromGrid(p)}
                  badge={
                    p.myScore != null ? (
                      <span className="score-badge">
                        {formatScore(p.myScore)}
                        <small>/10</small>
                      </span>
                    ) : (
                      <Pill color="#c9a24b" variant="glass">Pending</Pill>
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
        readOnly={readOnly}
        hasNext={hasNext}
        hasPrevious={hasPrevious}
        navigating={navigating}
        canSubmit={canSubmit}
        onClose={closePopup}
        onSaved={goToNext}
        onPrevious={goToPrevious}
        onSubmit={confirmSubmit}
      />
    </>
  );
};

export default JuryEvaluatePage;
