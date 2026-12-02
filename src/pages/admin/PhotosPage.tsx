import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Flex, Image, Input, Popconfirm, Select, Table, Typography } from "antd";
import { CheckOutlined, CloseOutlined, EyeOutlined, FilterOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import ThemeSelect from "../../components/common/ThemeSelect";
import { AwardTag, StatusTag, ThemeTag } from "../../components/common/Tags";
import PhotoReviewDrawer from "../../components/photo/PhotoReviewDrawer";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { bulkReviewPhotos, fetchAdminPhotos, fetchSettings, finalizeSelection, reviewPhoto } from "../../app/slices/adminSlice";
import { DEFAULT_PAGE_SIZE, THEME_LABELS } from "../../constants/app";
import { formatDate } from "../../utils/format";
import type { AdminPhoto, PhotoFilter, PhotoStatus } from "../../services/types";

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

  const load = useCallback(() => {
    dispatch(fetchAdminPhotos(filter)).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, filter, message]);

  useEffect(load, [load]);
  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  const quickReview = async (photo: AdminPhoto, status: PhotoStatus) => {
    try {
      await dispatch(reviewPhoto({ id: photo.id, body: { status } })).unwrap();
      message.success(`Marked as ${status}`);
    } catch (err) {
      message.error(String(err));
    }
  };

  const bulkReview = async (status: PhotoStatus) => {
    try {
      const res = await dispatch(bulkReviewPhotos({ photoIds: selectedIds, status })).unwrap();
      message.success(`${res.updated} photo(s) marked as ${status}`);
      setSelectedIds([]);
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  const finalize = async () => {
    try {
      const res = await dispatch(finalizeSelection(filter.theme)).unwrap();
      message.success(`${res.pendingMarkedRejected} pending photo(s) marked as Rejected`);
      load();
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Photo Management"
        subtitle="Search, filter and select photographs theme-wise"
        extra={
          <Popconfirm
            title={`Reject all remaining Pending photos${filter.theme ? ` in ${THEME_LABELS[filter.theme]}` : " in all themes"}?`}
            okButtonProps={{ danger: true }}
            onConfirm={finalize}
            disabled={locked}
          >
            <Button danger disabled={locked} loading={saving}>
              Finalize Selection{filter.theme ? ` (${THEME_LABELS[filter.theme]})` : ""}
            </Button>
          </Popconfirm>
        }
      />

      {locked && <Alert type="warning" showIcon style={{ marginBottom: 16 }} title="Selection is locked because jury evaluation has started." />}

      <Flex gap={12} wrap align="center" style={{ marginBottom: 16 }}>
        <FilterOutlined />
        <ThemeSelect allowClear placeholder="All themes" style={{ width: 160 }} onChange={(theme) => setFilter((f) => ({ ...f, theme, page: 1 }))} />
        <Select<PhotoStatus | undefined>
          allowClear
          placeholder="All statuses"
          style={{ width: 150 }}
          options={(["Pending", "Selected", "Rejected"] as PhotoStatus[]).map((s) => ({ label: s, value: s }))}
          onChange={(status) => setFilter((f) => ({ ...f, status, page: 1 }))}
        />
        <Select<string | undefined>
          allowClear
          placeholder="Award"
          style={{ width: 130 }}
          options={[{ label: "Awarded", value: "true" }, { label: "No award", value: "false" }]}
          onChange={(v?: string) =>
            setFilter((f) => ({ ...f, hasAward: v === undefined ? undefined : v === "true", page: 1 }))
          }
        />
        <Input.Search
          allowClear
          placeholder="Search title, description, location"
          style={{ width: 280 }}
          maxLength={100}
          onSearch={(search) => setFilter((f) => ({ ...f, search, page: 1 }))}
        />
      </Flex>

      {selectedIds.length > 0 && (
        <Flex gap={8} align="center" style={{ marginBottom: 12 }}>
          <Typography.Text>{selectedIds.length} selected</Typography.Text>
          <Button type="primary" icon={<CheckOutlined />} disabled={locked} loading={saving} onClick={() => bulkReview("Selected")}>Select</Button>
          <Button danger icon={<CloseOutlined />} disabled={locked} loading={saving} onClick={() => bulkReview("Rejected")}>Reject</Button>
          <Button type="link" onClick={() => setSelectedIds([])}>Clear</Button>
        </Flex>
      )}

      <Table<AdminPhoto>
        rowKey="id"
        loading={loading}
        dataSource={photos?.items ?? []}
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
            title: "Photo",
            dataIndex: "imageUrl",
            width: 100,
            render: (url: string, p) => <Image src={url} alt={p.title} width={80} height={56} style={{ objectFit: "cover", borderRadius: 4 }} />,
          },
          {
            title: "Title",
            dataIndex: "title",
            render: (t: string, p) => (
              <Flex vertical>
                <Typography.Text strong>{t}</Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>{p.location}, {p.country}</Typography.Text>
              </Flex>
            ),
          },
          { title: "Theme", dataIndex: "theme", render: (t) => <ThemeTag theme={t} /> },
          { title: "Photographer", dataIndex: "photographerName" },
          { title: "Award", dataIndex: "hasAward", render: (v: boolean) => (v ? <AwardTag hasAward /> : "—") },
          { title: "Status", dataIndex: "status", render: (s) => <StatusTag status={s} /> },
          { title: "Uploaded", dataIndex: "createdAt", render: formatDate },
          {
            title: "Actions",
            key: "actions",
            fixed: "right",
            render: (_, p) => (
              <Flex gap={4}>
                <Button size="small" icon={<EyeOutlined />} onClick={() => setViewing(p)} aria-label="View" />
                <Button size="small" type="primary" icon={<CheckOutlined />} disabled={locked || p.status === "Selected"} onClick={() => quickReview(p, "Selected")} aria-label="Select" />
                <Button size="small" danger icon={<CloseOutlined />} disabled={locked || p.status === "Rejected"} onClick={() => quickReview(p, "Rejected")} aria-label="Reject" />
              </Flex>
            ),
          },
        ]}
      />

      <PhotoReviewDrawer open={!!viewing} photo={viewing} onClose={() => setViewing(null)} onReviewed={(p) => setViewing(p)} />
    </>
  );
};

export default PhotosPage;
