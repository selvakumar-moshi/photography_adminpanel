import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Checkbox, Col, Empty, Flex, Image, Input, Pagination, Popconfirm, Row, Segmented, Select, Spin, Table, Tooltip } from "antd";
import { AppstoreOutlined, CheckOutlined, CloseOutlined, EyeInvisibleOutlined, EyeOutlined, LockOutlined, UnorderedListOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import UserAvatar from "../../components/common/UserAvatar";
import { AwardTag, EntryCodeTag, StatusTag, ThemeTag } from "../../components/common/Tags";
import PhotoCard from "../../components/photo/PhotoCard";
import PhotoReviewDrawer from "../../components/photo/PhotoReviewDrawer";
import AdminDeletePhotoButton from "../../components/photo/AdminDeletePhotoButton";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { bulkReviewPhotos, fetchAdminPhotos, fetchSettings, finalizeSelection, reviewPhoto } from "../../app/slices/adminSlice";
import { DEFAULT_PAGE_SIZE, THEME_LABELS } from "../../constants/app";
import { formatDate } from "../../utils/format";
import type { AdminPhoto, PhotoFilter, PhotoStatus } from "../../services/types";
import { showApiError } from "../../utils/apiError";

type ViewMode = "grid" | "table";
type StatusView = PhotoStatus | "All";

/** How a photograph is named in messages: its title once revealed, otherwise its entry code. */
const photoName = (p: AdminPhoto) => p.title || p.entryCode || "Photograph";

const VIEW_KEY = "photos.viewMode";
const readView = (): ViewMode => {
  try {
    return sessionStorage.getItem(VIEW_KEY) === "table" ? "table" : "grid";
  } catch {
    return "grid";
  }
};

const PhotosPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const photos = useAppSelector((s) => s.admin.photos);
  const loading = useAppSelector((s) => s.admin.loading.photos);
  const saving = useAppSelector((s) => s.admin.saving);
  const locked = useAppSelector((s) => s.admin.settings?.juryEvaluationOpen ?? false);

  const [filter, setFilter] = useState<PhotoFilter>({ page: 1, pageSize: DEFAULT_PAGE_SIZE });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewing, setViewing] = useState<AdminPhoto | null>(null);
  const [view, setView] = useState<ViewMode>(readView);

  const load = useCallback(() => {
    dispatch(fetchAdminPhotos(filter)).unwrap().catch(showApiError(message));
  }, [dispatch, filter, message]);

  useEffect(load, [load]);
  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  const changeView = (v: ViewMode) => {
    setView(v);
    try {
      sessionStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage unavailable — keep in memory only */
    }
  };

  const toggleSelected = (id: string, checked: boolean) =>
    setSelectedIds((ids) => (checked ? [...ids, id] : ids.filter((x) => x !== id)));

  const quickReview = async (photo: AdminPhoto, status: PhotoStatus) => {
    try {
      await dispatch(reviewPhoto({ id: photo.id, body: { status } })).unwrap();
      message.success(`“${photoName(photo)}” marked as ${status}`);
    } catch (err) {
      message.error(String(err));
    }
  };

  const bulkReview = async (status: PhotoStatus) => {
    try {
      const res = await dispatch(bulkReviewPhotos({ photoIds: selectedIds, status })).unwrap();
      message.success(`${res.updated} photograph(s) marked as ${status}`);
      setSelectedIds([]);
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  const finalize = async () => {
    try {
      const res = await dispatch(finalizeSelection(filter.theme)).unwrap();
      message.success(`${res.pendingMarkedRejected} pending photograph(s) marked as Rejected`);
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  const items = photos?.items ?? [];
  // Blind judging lasts until all three juries submit; the server sends identities only after that.
  const revealed = items.length > 0 && items.every((p) => p.identityRevealed);
  const pageIds = items.map((p) => p.id);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  // After a delete: close the drawer if it showed that photo, step back a page if this one is now empty, refetch.
  const afterDelete = (photoId: string) => {
    setSelectedIds((ids) => ids.filter((x) => x !== photoId));
    setViewing((v) => (v?.id === photoId ? null : v));
    const lastOnPage = items.length <= 1 && (filter.page ?? 1) > 1;
    if (lastOnPage) setFilter((f) => ({ ...f, page: (f.page ?? 2) - 1 }));
    else load();
  };

  const deleteButton = (p: AdminPhoto) => <AdminDeletePhotoButton photo={p} onDeleted={afterDelete} />;

  const quickButtons = (p: AdminPhoto) => (
    <>
      <Tooltip title="Select for jury">
        <Button
          shape="circle"
          className="quick-btn quick-select"
          icon={<CheckOutlined />}
          disabled={locked || p.status === "Selected"}
          onClick={() => quickReview(p, "Selected")}
          aria-label="Select"
        />
      </Tooltip>
      <Tooltip title="Reject">
        <Button
          shape="circle"
          className="quick-btn quick-reject"
          icon={<CloseOutlined />}
          disabled={locked || p.status === "Rejected"}
          onClick={() => quickReview(p, "Rejected")}
          aria-label="Reject"
        />
      </Tooltip>
    </>
  );

  return (
    <>
      <PageHeader
        eyebrow="Curation"
        title="Photographs"
        subtitle="Review every entry and choose what goes forward to the jury."
        extra={
          <Popconfirm
            title={`Reject all remaining Pending entries${filter.theme ? ` in ${THEME_LABELS[filter.theme]}` : " in every category"}?`}
            description="Use this once you have finished selecting."
            okText="Reject pending"
            okButtonProps={{ danger: true }}
            onConfirm={finalize}
            disabled={locked}
          >
            <Button danger disabled={locked} loading={saving}>
              Finalize selection{filter.theme ? ` · ${THEME_LABELS[filter.theme]}` : ""}
            </Button>
          </Popconfirm>
        }
      />

      {locked && (
        <Alert className="section-tight" type="warning" showIcon icon={<LockOutlined />} title="Curation is locked because jury evaluation has started." />
      )}
      {!revealed && (
        <Alert
          className="section-tight"
          type="info"
          showIcon
          icon={<EyeInvisibleOutlined />}
          title="Blind judging: entries are shown by entry code only. Photographer details, titles and captions appear once all three juries have submitted their final evaluation."
        />
      )}

      <div className="toolbar">
        <Segmented<StatusView>
          value={filter.status ?? "All"}
          onChange={(v) => setFilter((f) => ({ ...f, status: v === "All" ? undefined : v, page: 1 }))}
          options={["All", "Pending", "Selected", "Rejected"]}
        />
        <div className="toolbar-filters">
          <ThemeSelect allowClear placeholder="All categories" style={{ width: 170 }} onChange={(theme) => setFilter((f) => ({ ...f, theme, page: 1 }))} />
          <Select<string | undefined>
            allowClear
            placeholder="Any award"
            style={{ width: 140 }}
            options={[{ label: "Awarded", value: "true" }, { label: "No award", value: "false" }]}
            onChange={(v?: string) => setFilter((f) => ({ ...f, hasAward: v === undefined ? undefined : v === "true", page: 1 }))}
          />
          <Input.Search
            allowClear
            placeholder={revealed ? "Search code, title, story, location" : "Search entry code, e.g. WP-27-7K4Q9"}
            style={{ width: 280 }}
            maxLength={100}
            onSearch={(search) => setFilter((f) => ({ ...f, search, page: 1 }))}
          />
        </div>
        <Segmented<ViewMode>
          value={view}
          onChange={changeView}
          options={[
            { value: "grid", icon: <AppstoreOutlined />, title: "Gallery view" },
            { value: "table", icon: <UnorderedListOutlined />, title: "Table view" },
          ]}
        />
      </div>

      {view === "grid" ? (
        <Spin spinning={loading}>
          {!locked && items.length > 0 && (
            <Checkbox
              className="select-page"
              checked={allOnPageSelected}
              indeterminate={!allOnPageSelected && pageIds.some((id) => selectedIds.includes(id))}
              onChange={(e) =>
                setSelectedIds((ids) => (e.target.checked ? [...new Set([...ids, ...pageIds])] : ids.filter((id) => !pageIds.includes(id))))
              }
            >
              Select all on this page
            </Checkbox>
          )}
          {items.length === 0 && !loading ? (
            <Empty className="empty-block" description="No photographs match these filters" />
          ) : (
            <Row gutter={[20, 20]}>
              {items.map((p) => (
                <Col key={p.id} xs={24} sm={12} lg={8} xxl={6}>
                  <PhotoCard
                    photo={p}
                    selected={selectedIds.includes(p.id)}
                    onOpen={() => setViewing(p)}
                    badge={
                      <Flex gap={6} align="center">
                        <StatusTag status={p.status} variant="glass" />
                        {!locked && (
                          <Checkbox
                            className="card-check"
                            checked={selectedIds.includes(p.id)}
                            onChange={(e) => toggleSelected(p.id, e.target.checked)}
                            aria-label={`Select ${photoName(p)}`}
                          />
                        )}
                      </Flex>
                    }
                    overlayActions={
                      <>
                        {!locked && quickButtons(p)}
                        {deleteButton(p)}
                      </>
                    }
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
                onChange={(page, pageSize) => setFilter((f) => ({ ...f, page, pageSize }))}
              />
            </Flex>
          )}
        </Spin>
      ) : (
        <Table<AdminPhoto>
          className="data-table"
          rowKey="id"
          loading={loading}
          dataSource={items}
          scroll={{ x: 1000 }}
          rowSelection={locked ? undefined : { selectedRowKeys: selectedIds, onChange: (keys) => setSelectedIds(keys as string[]) }}
          pagination={{
            current: photos?.page ?? filter.page,
            pageSize: photos?.pageSize ?? filter.pageSize,
            total: photos?.totalCount ?? 0,
            showSizeChanger: true,
            showTotal: (t) => `${t} photographs`,
            onChange: (page, pageSize) => setFilter((f) => ({ ...f, page, pageSize })),
          }}
          columns={[
            {
              title: "Photograph",
              dataIndex: "entryCode",
              render: (_: unknown, p) => (
                <Flex gap={12} align="center">
                  <Image src={p.imageUrl || undefined} alt={photoName(p)} width={72} height={52} className="table-thumb" />
                  <div>
                    {p.title ? <div className="cell-title">{p.title}</div> : null}
                    {p.entryCode && <EntryCodeTag code={p.entryCode} />}
                    {(p.location || p.country) && <div className="cell-sub">{[p.location, p.country].filter(Boolean).join(", ")}</div>}
                  </div>
                </Flex>
              ),
            },
            { title: "Category", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
            {
              title: "Photographer",
              dataIndex: "photographerName",
              render: (n: string | null | undefined, p) =>
                p.identityRevealed && n ? (
                  <Flex gap={8} align="center">
                    <UserAvatar name={n} size={26} />
                    <span>
                      {n}
                      {p.contestantNumber && <div className="cell-sub">{p.contestantNumber}</div>}
                    </span>
                  </Flex>
                ) : (
                  <span className="muted-text">
                    <EyeInvisibleOutlined /> Hidden
                  </span>
                ),
            },
            { title: "Award", dataIndex: "hasAward", render: (v: boolean) => (v ? <AwardTag hasAward /> : <span className="muted-text">—</span>) },
            { title: "Status", dataIndex: "status", render: (s) => <StatusTag status={s} /> },
            ...(revealed ? [{ title: "Uploaded", dataIndex: "createdAt", render: formatDate }] : []),
            {
              title: "",
              key: "actions",
              fixed: "right",
              width: 180,
              render: (_, p) => (
                <Flex gap={6}>
                  <Tooltip title="Open">
                    <Button shape="circle" icon={<EyeOutlined />} onClick={() => setViewing(p)} aria-label="View" />
                  </Tooltip>
                  {quickButtons(p)}
                  {deleteButton(p)}
                </Flex>
              ),
            },
          ]}
        />
      )}

      {selectedIds.length > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <span className="bulk-count">{selectedIds.length}</span>
          <span>selected</span>
          <Button className="btn-select" type="primary" icon={<CheckOutlined />} disabled={locked} loading={saving} onClick={() => bulkReview("Selected")}>
            Select for jury
          </Button>
          <Button danger icon={<CloseOutlined />} disabled={locked} loading={saving} onClick={() => bulkReview("Rejected")}>
            Reject
          </Button>
          <Button type="text" className="bulk-clear" onClick={() => setSelectedIds([])}>
            Clear
          </Button>
        </div>
      )}

      <PhotoReviewDrawer
        open={!!viewing}
        photo={viewing}
        onClose={() => setViewing(null)}
        onReviewed={(p) => setViewing(p)}
        onDeleted={afterDelete}
      />
    </>
  );
};

export default PhotosPage;
