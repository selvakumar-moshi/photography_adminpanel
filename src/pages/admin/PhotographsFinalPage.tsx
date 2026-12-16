import { useCallback, useEffect, useState } from "react";
import { App, Button, Table, Tooltip, Typography } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import { AwardTag, ThemeTag } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { exportFinalPhotographs, fetchFinalPhotographs } from "../../app/slices/adminSlice";
import { DEFAULT_PAGE_SIZE } from "../../constants/app";
import { countryDisplayName } from "../../utils/countries";
import { downloadBlob } from "../../utils/download";
import { showApiError } from "../../utils/apiError";
import type { FinalPhotograph, FinalPhotographQuery, PhotoTheme } from "../../services/types";

const dash = <span className="muted-text">—</span>;

/** Long text: two lines in the table, with "more" to read the rest in place (the row grows, the table keeps its columns). */
const LongText = ({ text, rows = 2 }: { text?: string | null; rows?: number }) =>
  text && text.trim() ? (
    <Typography.Paragraph className="table-long-text" ellipsis={{ rows, expandable: "collapsible", symbol: (open) => (open ? "less" : "more") }}>
      {text}
    </Typography.Paragraph>
  ) : (
    dash
  );

/**
 * Admin Photographs Final page, a registration-level report: every registered photograph, whatever its screening status (Pending, Selected or
 * Rejected), one row per photograph with its contestant's name and country.
 * Sorted by contestant full name A–Z (the server does it, so every page and the CSV export share one order);
 * S.No is the position in that full list.
 */
const PhotographsFinalPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const list = useAppSelector((s) => s.admin.finalPhotographs);
  const loading = useAppSelector((s) => s.admin.loading.finalPhotographs);
  const [query, setQuery] = useState<FinalPhotographQuery>({ page: 1, pageSize: DEFAULT_PAGE_SIZE });
  const [exporting, setExporting] = useState(false);

  const load = useCallback(() => {
    dispatch(fetchFinalPhotographs(query)).unwrap().catch(showApiError(message));
  }, [dispatch, query, message]);
  useEffect(load, [load]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { blob, fileName } = await dispatch(exportFinalPhotographs()).unwrap();
      downloadBlob(blob, fileName);
      message.success(`Exported ${list?.totalCount ?? ""} registered photograph record(s)`);
    } catch (err) {
      showApiError(message)(err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Photographs"
        title="Photographs Final"
        subtitle="Every photograph registered by contestants, whatever its screening status, sorted by participant name. Export to CSV opens in Microsoft Excel."
        extra={
          <Tooltip title="Exports every registered photograph, in the order shown">
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} loading={exporting} disabled={!list?.totalCount}>
              Export to CSV
            </Button>
          </Tooltip>
        }
      />

      <p className="result-count" aria-live="polite">
        <strong>{list?.totalCount ?? 0}</strong> registered photograph{list?.totalCount === 1 ? "" : "s"}
        <span className="muted-text"> · all registered photographs · sorted by participant name (A–Z)</span>
      </p>

      <Table<FinalPhotograph>
        className="data-table"
        rowKey="id"
        loading={loading}
        dataSource={list?.items ?? []}
        scroll={{ x: 1800 }}
        locale={{ emptyText: "No photographs registered yet" }}
        pagination={{
          current: list?.page ?? query.page,
          pageSize: list?.pageSize ?? query.pageSize,
          total: list?.totalCount ?? 0,
          showSizeChanger: true,
          showTotal: (t) => `${t} photographs`,
          onChange: (page, pageSize) => setQuery({ page, pageSize }),
        }}
        columns={[
          { title: "S.No", dataIndex: "serialNumber", width: 70, align: "center", fixed: "left" },
          {
            title: "Full Name",
            dataIndex: "fullName",
            width: 190,
            fixed: "left",
            render: (n: string) => (n ? <span className="cell-title">{n}</span> : <span className="muted-text">Account not found</span>),
          },
          { title: "Country", dataIndex: "country", width: 150, render: (v?: string | null) => (v ? countryDisplayName(v) : dash) },
          { title: "Theme", dataIndex: "theme", width: 140, render: (t: PhotoTheme) => <ThemeTag theme={t} /> },
          { title: "Image Name", dataIndex: "imageName", width: 190, render: (v?: string) => <LongText text={v} rows={1} /> },
          { title: "Title", dataIndex: "title", width: 190, render: (v?: string) => <LongText text={v} /> },
          { title: "Location", dataIndex: "location", width: 160, render: (v?: string) => <LongText text={v} /> },
          {
            title: "Location Country",
            dataIndex: "locationCountry",
            width: 150,
            render: (v?: string) => (v ? countryDisplayName(v) : dash),
          },
          { title: "Description", dataIndex: "description", width: 320, render: (v?: string | null) => <LongText text={v} rows={3} /> },
          {
            title: "Award",
            width: 200,
            render: (_, p) =>
              p.hasAward ? (
                <div>
                  <AwardTag hasAward />
                  <LongText text={p.awardDetails} />
                </div>
              ) : (
                <span className="muted-text">No</span>
              ),
          },
          { title: "Camera Model", dataIndex: "cameraModel", width: 160, render: (v?: string | null) => <LongText text={v} /> },
        ]}
      />
    </>
  );
};

export default PhotographsFinalPage;
