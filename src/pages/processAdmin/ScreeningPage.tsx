import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  App,
  Button,
  Col,
  Empty,
  Flex,
  Input,
  Pagination,
  Row,
  Segmented,
  Select,
  Spin,
  Tooltip,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import UserAvatar from "../../components/common/UserAvatar";
import { Pill, StatusTag } from "../../components/common/Tags";
import PhotoCard from "../../components/photo/PhotoCard";
import ScreeningLightbox from "../../components/photo/ScreeningLightbox";
import { preloadImage } from "../../components/photo/photoImages";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  decidePhoto,
  fetchAdjacentPhoto,
  fetchScreeningPhotos,
  fetchScreeningSummary,
  finalizeScreening,
} from "../../app/slices/screeningSlice";
import {
  AWARD_FILTER_OPTIONS,
  DEFAULT_PAGE_SIZE,
  STATUS_COLORS,
} from "../../constants/app";
import { formatDateTime } from "../../utils/format";
import type {
  AdminPhoto,
  PhotoStatus,
  ScreeningFilter,
} from "../../services/types";
import { showApiError } from "../../utils/apiError";

type StatusView = PhotoStatus | "All";

const AUTO_ADVANCE_KEY = "screening.autoAdvance";
const readAutoAdvance = () => {
  try {
    return sessionStorage.getItem(AUTO_ADVANCE_KEY) !== "false";
  } catch {
    return true;
  }
};

/** How a photograph is named in messages: its title once revealed, otherwise its entry code. */
const photoName = (p: AdminPhoto) => p.title || p.entryCode || "Photograph";

/**
 * Process Admin dashboard: review each photograph, Select or Reject it, then Finalize Selection.
 * Only finalized Selected photographs go to the jury; Pending ones are never forwarded.
 */
const ScreeningPage = () => {
  const { message, modal } = App.useApp();
  const dispatch = useAppDispatch();
  const summary = useAppSelector((s) => s.screening.summary);
  const photos = useAppSelector((s) => s.screening.photos);
  const loading = useAppSelector((s) => s.screening.loading.photos);
  const saving = useAppSelector((s) => s.screening.saving);

  const [filter, setFilter] = useState<ScreeningFilter>({
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    status: "Pending",
  });
  const [viewing, setViewing] = useState<AdminPhoto | null>(null);
  const [navigating, setNavigating] = useState(false);
  const [edges, setEdges] = useState({ previous: true, next: true });
  const [autoAdvance, setAutoAdvance] = useState(readAutoAdvance);

  // Locked: the selection period (Admin → Settings) is off / not started / closed. Jury evaluation plays no part.
  const locked = summary?.locked ?? false;
  const lockMessage = summary?.lockMessage ?? "Screening is locked";
  // Counts follow the theme / award / finalized / search filters, not the status tab (each tab shows its own count).
  const scope: ScreeningFilter = useMemo(
    () => ({
      theme: filter.theme,
      hasAward: filter.hasAward,
      finalized: filter.finalized,
      search: filter.search,
    }),
    [filter.theme, filter.hasAward, filter.finalized, filter.search],
  );

  const loadPhotos = useCallback(() => {
    dispatch(fetchScreeningPhotos(filter))
      .unwrap()
      .catch(showApiError(message));
  }, [dispatch, filter, message]);
  const loadSummary = useCallback(() => {
    dispatch(fetchScreeningSummary(scope))
      .unwrap()
      .catch(showApiError(message));
  }, [dispatch, scope, message]);

  useEffect(loadPhotos, [loadPhotos]);
  useEffect(loadSummary, [loadSummary]);

  const reload = () => {
    loadPhotos();
    loadSummary();
  };

  const setStatusView = (v: StatusView) =>
    setFilter((f) => ({ ...f, status: v === "All" ? undefined : v, page: 1 }));

  // ── Decisions ──
  const decide = async (photo: AdminPhoto, status: PhotoStatus) => {
    try {
      const updated = await dispatch(
        decidePhoto({ id: photo.id, body: { status } }),
      ).unwrap();
      message.success(`${photoName(photo)} marked as ${status}`);
      loadSummary();
      return updated;
    } catch (err) {
      message.error(String(err));
      return null;
    }
  };

  // ── Lightbox ──
  const openLightbox = (p: AdminPhoto) => {
    setEdges({ previous: true, next: true });
    setViewing(p);
  };

  const closeLightbox = () => {
    setViewing(null);
    // Decisions made in the lightbox may have moved photographs out of this status tab.
    loadPhotos();
  };

  const navigate = useCallback(
    async (direction: "next" | "previous", from: AdminPhoto) => {
      setNavigating(true);
      try {
        const neighbour = await dispatch(
          fetchAdjacentPhoto({ photoId: from.id, direction, filter }),
        ).unwrap();
        if (neighbour) {
          setViewing(neighbour);
          setEdges({ previous: true, next: true });
        } else {
          setEdges((e) => ({ ...e, [direction]: false }));
          message.info(
            direction === "next"
              ? "This is the last photograph in this list."
              : "This is the first photograph in this list.",
          );
        }
      } catch (err) {
        // The current photograph may have been deleted meanwhile; say so and stay put.
        message.error(String(err));
      } finally {
        setNavigating(false);
      }
    },
    [dispatch, filter, message],
  );

  const decideInLightbox = async (status: PhotoStatus) => {
    if (!viewing) return;
    const updated = await decide(viewing, status);
    if (!updated) return;
    setViewing(updated);
    if (autoAdvance && status !== "Pending") await navigate("next", updated);
  };

  const changeAutoAdvance = (v: boolean) => {
    setAutoAdvance(v);
    try {
      sessionStorage.setItem(AUTO_ADVANCE_KEY, String(v));
    } catch {
      /* storage unavailable */
    }
  };

  // ── Finalize (the whole current batch at once; refused while any of it is Pending) ──
  const batchDecided = summary ? summary.batchSize - summary.batchPending : 0;
  const finalizeBlocker = !summary
    ? undefined
    : locked
      ? lockMessage
      : summary.batchPending > 0
        ? `${summary.batchPending} photograph(s) are still Pending. Select or reject every photograph before finalizing.`
        : summary.batchSize === 0
          ? "There are no new decisions to finalize"
          : undefined;

  const confirmFinalize = () => {
    if (!summary || finalizeBlocker) return;
    modal.confirm({
      title: "Finalize selection?",
      icon: <SafetyCertificateOutlined />,
      okText: "Finalize selection",
      cancelText: "Cancel",
      width: 520,
      content: (
        <div className="finalize-summary">
          <p>
            This permanently locks all <strong>{batchDecided}</strong>{" "}
            decision(s) of the current batch (all themes). They cannot be
            changed afterwards.
          </p>
          <ul>
            <li>Selected photographs are forwarded to the jury evaluation.</li>
            <li>Rejected photographs are never shown to the jury.</li>
          </ul>
        </div>
      ),
      onOk: async () => {
        try {
          const res = await dispatch(finalizeScreening()).unwrap();
          message.success(
            `Selection finalized: ${res.selectedFinalized} selected forwarded to the jury, ${res.rejectedFinalized} rejected.`,
          );
          reload();
        } catch (err) {
          message.error(String(err));
          reload();
        }
      },
    });
  };

  const items = photos?.items ?? [];

  // While the lightbox is open, load the full-quality image of the photograph Next will most likely show
  // (the following one on this page), so it appears at once. One request per image (see preloadImage).
  const viewingId = viewing?.id;
  const pageItems = photos?.items;
  useEffect(() => {
    if (!viewingId || !pageItems) return;
    const index = pageItems.findIndex((p) => p.id === viewingId);
    if (index >= 0 && index + 1 < pageItems.length) preloadImage(pageItems[index + 1].imageUrl);
  }, [viewingId, pageItems]);

  const revealed = items.length > 0 && items.every((p) => p.identityRevealed);
  const statusView: StatusView = filter.status ?? "All";
  const count = (n?: number) => (summary ? (n ?? 0) : "…");

  const decisionButtons = (p: AdminPhoto) => {
    const disabled = locked || !!p.selectionFinalized || saving;
    const reason = locked
      ? lockMessage
      : p.selectionFinalized
        ? "Decision finalized"
        : undefined;
    return (
      <>
        <Tooltip title={reason ?? "Select"}>
          <Button
            shape="circle"
            className="quick-btn quick-select"
            icon={<CheckOutlined />}
            disabled={disabled || p.status === "Selected"}
            onClick={() => decide(p, "Selected")}
            aria-label={`Select ${photoName(p)}`}
          />
        </Tooltip>
        <Tooltip title={reason ?? "Reject"}>
          <Button
            shape="circle"
            className="quick-btn quick-reject"
            icon={<CloseOutlined />}
            disabled={disabled || p.status === "Rejected"}
            onClick={() => decide(p, "Rejected")}
            aria-label={`Reject ${photoName(p)}`}
          />
        </Tooltip>
      </>
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Process Admin"
        title="Photograph screening"
        subtitle="Review each photograph, select or reject it, then finalize the selection to forward it to the jury."
        extra={
          <>
            <Button icon={<ReloadOutlined />} onClick={reload}>
              Refresh
            </Button>
            <Tooltip title={finalizeBlocker}>
              <Button
                type="primary"
                icon={<SafetyCertificateOutlined />}
                onClick={confirmFinalize}
                loading={saving}
                disabled={!summary || !!finalizeBlocker}
              >
                Finalize selection
                {!finalizeBlocker && batchDecided > 0 ? ` (${batchDecided})` : ""}
              </Button>
            </Tooltip>
          </>
        }
      />

      {locked && (
        <Alert
          className="section-tight"
          type="warning"
          showIcon
          icon={<LockOutlined />}
          title={`${lockMessage} Photographs can be viewed, but decisions cannot be made, changed or finalized.`}
        />
      )}

      <div className="screening-stats" aria-live="polite">
        <div>
          <span>Awaiting finalization</span>
          <strong>{count(summary?.awaitingFinalization)}</strong>
        </div>
        <div>
          <span>Forwarded to jury</span>
          <strong>{count(summary?.forwardedToJury)}</strong>
        </div>
        <div>
          <span>Finalized rejected</span>
          <strong>{count(summary?.finalizedRejected)}</strong>
        </div>
        <div>
          <span>Last finalized</span>
          <strong className="small">
            {summary?.lastFinalizedAt
              ? formatDateTime(summary.lastFinalizedAt)
              : "Not yet"}
          </strong>
        </div>
      </div>

      <div className="toolbar">
        <Segmented<StatusView>
          value={statusView}
          onChange={setStatusView}
          options={[
            {
              value: "Pending",
              label: (
                <span className="seg-count">
                  Pending{" "}
                  <b style={{ color: STATUS_COLORS.Pending }}>
                    {count(summary?.pending)}
                  </b>
                </span>
              ),
            },
            {
              value: "Selected",
              label: (
                <span className="seg-count">
                  Selected{" "}
                  <b style={{ color: STATUS_COLORS.Selected }}>
                    {count(summary?.selected)}
                  </b>
                </span>
              ),
            },
            {
              value: "Rejected",
              label: (
                <span className="seg-count">
                  Rejected{" "}
                  <b style={{ color: STATUS_COLORS.Rejected }}>
                    {count(summary?.rejected)}
                  </b>
                </span>
              ),
            },
            {
              value: "All",
              label: (
                <span className="seg-count">
                  All <b>{count(summary?.total)}</b>
                </span>
              ),
            },
          ]}
        />
        <div className="toolbar-filters">
          <ThemeSelect
            allowClear
            placeholder="All themes"
            style={{ width: 170 }}
            aria-label="Filter by theme"
            onChange={(theme) => setFilter((f) => ({ ...f, theme, page: 1 }))}
          />
          <Select<string | undefined>
            allowClear
            placeholder="Any award"
            style={{ width: 160 }}
            aria-label="Filter by award"
            options={AWARD_FILTER_OPTIONS}
            onChange={(v?: string) =>
              setFilter((f) => ({
                ...f,
                hasAward: v === undefined ? undefined : v === "true",
                page: 1,
              }))
            }
          />
          <Select<string | undefined>
            allowClear
            placeholder="Finalized or not"
            style={{ width: 170 }}
            aria-label="Filter by finalization"
            options={[
              { label: "Not finalized", value: "false" },
              { label: "Finalized", value: "true" },
            ]}
            onChange={(v?: string) =>
              setFilter((f) => ({
                ...f,
                finalized: v === undefined ? undefined : v === "true",
                page: 1,
              }))
            }
          />
          <Input.Search
            allowClear
            placeholder={
              revealed ? "Search code, title, location" : "Search entry code"
            }
            style={{ width: 220 }}
            maxLength={100}
            onSearch={(search) => setFilter((f) => ({ ...f, search, page: 1 }))}
          />
        </div>
      </div>

      <div className="result-count">
        <strong>{photos ? photos.totalCount.toLocaleString() : "—"}</strong>{" "}
        photograph{photos?.totalCount === 1 ? "" : "s"} in this list
      </div>

      <Spin spinning={loading}>
        {items.length === 0 && !loading ? (
          <Empty
            className="empty-block"
            description={
              statusView === "Pending"
                ? "No pending photographs in this filter — everything here has been reviewed."
                : "No photographs match these filters"
            }
          />
        ) : (
          <Row gutter={[20, 20]}>
            {items.map((p) => (
              <Col key={p.id} xs={24} sm={12} lg={8} xxl={6}>
                <PhotoCard
                  photo={p}
                  onOpen={() => openLightbox(p)}
                  badge={
                    <Flex gap={6} align="center">
                      <StatusTag
                        status={p.status ?? "Pending"}
                        variant="glass"
                      />
                      {p.selectionFinalized && (
                        <Pill color="#5b5b5b" variant="glass">
                          <LockOutlined /> Final
                        </Pill>
                      )}
                    </Flex>
                  }
                  overlayActions={decisionButtons(p)}
                >
                  {p.identityRevealed && p.photographerName && (
                    <div className="photo-card-byline">
                      <UserAvatar name={p.photographerName} size={22} />
                      <span>{p.photographerName}</span>
                    </div>
                  )}
                </PhotoCard>
              </Col>
            ))}
          </Row>
        )}
        {photos && photos.totalCount > 0 && (
          <Flex justify="center" className="pager">
            <Pagination
              current={photos.page}
              pageSize={photos.pageSize}
              total={photos.totalCount}
              showSizeChanger
              showTotal={(t) => `${t} photographs`}
              onChange={(page, pageSize) =>
                setFilter((f) => ({ ...f, page, pageSize }))
              }
            />
          </Flex>
        )}
      </Spin>

      {viewing && (
        <ScreeningLightbox
          photo={viewing}
          locked={locked}
          lockMessage={lockMessage}
          saving={saving}
          navigating={navigating}
          hasPrevious={edges.previous}
          hasNext={edges.next}
          autoAdvance={autoAdvance}
          onAutoAdvanceChange={changeAutoAdvance}
          onNavigate={(direction) => navigate(direction, viewing)}
          onDecide={decideInLightbox}
          onClose={closeLightbox}
        />
      )}
    </>
  );
};

export default ScreeningPage;
