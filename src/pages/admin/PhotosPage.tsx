import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Col, Empty, Flex, Input, Pagination, Row, Segmented, Select, Spin, Table, Tooltip } from "antd";
import { AppstoreOutlined, EyeInvisibleOutlined, EyeOutlined, UnorderedListOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import UserAvatar from "../../components/common/UserAvatar";
import { AwardTag, EntryCodeTag, ThemeTag } from "../../components/common/Tags";
import PhotoCard from "../../components/photo/PhotoCard";
import TableThumb from "../../components/photo/TableThumb";
import PhotoReviewDrawer from "../../components/photo/PhotoReviewDrawer";
import AdminDeletePhotoButton from "../../components/photo/AdminDeletePhotoButton";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchAdminPhotos, fetchSettings } from "../../app/slices/adminSlice";
import { AWARD_FILTER_OPTIONS, DEFAULT_PAGE_SIZE, THEME_LABELS } from "../../constants/app";
import { formatDate } from "../../utils/format";
import type { AdminPhoto, PhotoFilter } from "../../services/types";
import { showApiError } from "../../utils/apiError";

type ViewMode = "grid" | "table";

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

/** "Wild Portraits · Awarded" — the active Theme / Award filters, for the count line. */
const filterSummary = (f: PhotoFilter) =>
  [f.theme && THEME_LABELS[f.theme], f.hasAward === undefined ? null : f.hasAward ? "With award" : "Without award"]
    .filter(Boolean)
    .join(" · ");

/**
 * Admin photograph management: view, filter (theme-wise, award-wise or both) and delete unwanted photographs.
 * Selecting / rejecting / finalizing is the Process Admin's job; Admin sees no screening status here.
 */
const PhotosPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const photos = useAppSelector((s) => s.admin.photos);
  const loading = useAppSelector((s) => s.admin.loading.photos);

  const [filter, setFilter] = useState<PhotoFilter>({ page: 1, pageSize: DEFAULT_PAGE_SIZE });
  const [viewing, setViewing] = useState<AdminPhoto | null>(null);
  const [view, setView] = useState<ViewMode>(readView);

  const load = useCallback(() => {
    dispatch(fetchAdminPhotos(filter)).unwrap().catch(showApiError(message));
  }, [dispatch, filter, message]);

  useEffect(load, [load]);
  useEffect(() => {
    dispatch(fetchSettings()); // results-published flag disables Delete
  }, [dispatch]);

  const changeView = (v: ViewMode) => {
    setView(v);
    try {
      sessionStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage unavailable — keep in memory only */
    }
  };

  const items = photos?.items ?? [];
  // Blind judging lasts until all three juries submit; the server sends identities only after that.
  const revealed = items.length > 0 && items.every((p) => p.identityRevealed);
  const summary = filterSummary(filter);

  // After a delete: close the drawer if it showed that photo, step back a page if this one is now empty, refetch.
  const afterDelete = (photoId: string) => {
    setViewing((v) => (v?.id === photoId ? null : v));
    const lastOnPage = items.length <= 1 && (filter.page ?? 1) > 1;
    if (lastOnPage) setFilter((f) => ({ ...f, page: (f.page ?? 2) - 1 }));
    else load();
  };

  const deleteButton = (p: AdminPhoto) => <AdminDeletePhotoButton photo={p} onDeleted={afterDelete} />;

  return (
    <>
      <PageHeader eyebrow="Curation" title="Photographs" subtitle="Browse every entry by category and award, and remove unwanted photographs." />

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

      {/* Filtered total from the server (TotalCount), refreshed with every filter change. */}
      <div className="result-count" aria-live="polite">
        <strong>{photos ? photos.totalCount.toLocaleString() : "—"}</strong> photograph{photos?.totalCount === 1 ? "" : "s"}
        <span className="result-count-scope">{summary ? ` · ${summary}` : " · all themes and awards"}</span>
        {filter.search && <span className="result-count-scope">{` · matching “${filter.search}”`}</span>}
      </div>

      {view === "grid" ? (
        <Spin spinning={loading}>
          {items.length === 0 && !loading ? (
            <Empty className="empty-block" description="No photographs match these filters" />
          ) : (
            <Row gutter={[20, 20]}>
              {items.map((p) => (
                <Col key={p.id} xs={24} sm={12} lg={8} xxl={6}>
                  <PhotoCard photo={p} onOpen={() => setViewing(p)} overlayActions={deleteButton(p)}>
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
          scroll={{ x: 900 }}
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
                  <TableThumb photo={p} alt={photoName(p)} />
                  <div>
                    {p.title ? <div className="cell-title">{p.title}</div> : null}
                    {p.entryCode && <EntryCodeTag code={p.entryCode} />}
                    {(p.location || p.country) && <div className="cell-sub">{[p.location, p.country].filter(Boolean).join(", ")}</div>}
                  </div>
                </Flex>
              ),
            },
            { title: "Theme", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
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
            ...(revealed ? [{ title: "Uploaded", dataIndex: "createdAt", render: formatDate }] : []),
            {
              title: "",
              key: "actions",
              fixed: "right",
              width: 110,
              render: (_, p) => (
                <Flex gap={6}>
                  <Tooltip title="Open">
                    <Button shape="circle" icon={<EyeOutlined />} onClick={() => setViewing(p)} aria-label="View" />
                  </Tooltip>
                  {deleteButton(p)}
                </Flex>
              ),
            },
          ]}
        />
      )}

      <PhotoReviewDrawer open={!!viewing} photo={viewing} onClose={() => setViewing(null)} onDeleted={afterDelete} />
    </>
  );
};

export default PhotosPage;
