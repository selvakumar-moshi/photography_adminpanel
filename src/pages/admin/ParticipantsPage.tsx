import { useCallback, useEffect, useState } from "react";
import { App, Button, DatePicker, Select, Table, Tooltip } from "antd";
import { ClearOutlined, DownloadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import dayjs, { type Dayjs } from "dayjs";
import PageHeader from "../../components/common/PageHeader";
import { Pill } from "../../components/common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { exportParticipants, fetchParticipantOptions, fetchParticipants } from "../../app/slices/adminSlice";
import { DEFAULT_PAGE_SIZE, GENDER_OPTIONS, genderLabel } from "../../constants/app";
import { adminUserDetailPath } from "../../constants/routes";
import { countryDisplayName } from "../../utils/countries";
import { downloadBlob } from "../../utils/download";
import { formatDate } from "../../utils/format";
import { showApiError } from "../../utils/apiError";
import type { Gender, Participant, ParticipantFilter, RegistrationGender } from "../../services/types";

const dash = (v?: string | null) => (v && v.trim() ? v : <span className="muted-text">—</span>);
const DAY = "YYYY-MM-DD";
const firstPage = { page: 1, pageSize: DEFAULT_PAGE_SIZE };

/**
 * Admin Participants page: every registered contestant with their registration details, filtered on the server
 * (registration date, country, state, gender, contest age; combinable) and exported to CSV with the same filters.
 */
const ParticipantsPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const list = useAppSelector((s) => s.admin.participants);
  const options = useAppSelector((s) => s.admin.participantOptions);
  const loading = useAppSelector((s) => s.admin.loading.participants);
  const [filter, setFilter] = useState<ParticipantFilter>(firstPage);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(() => {
    dispatch(fetchParticipants(filter)).unwrap().catch(showApiError(message));
  }, [dispatch, filter, message]);
  useEffect(load, [load]);

  useEffect(() => {
    dispatch(fetchParticipantOptions(filter.country)).unwrap().catch(showApiError(message));
  }, [dispatch, filter.country, message]);

  const change = (patch: Partial<ParticipantFilter>) => setFilter((f) => ({ ...f, ...patch, page: 1 }));

  const filtersApplied = !!(
    filter.registeredFrom ||
    filter.registeredTo ||
    filter.country ||
    filter.state ||
    filter.gender ||
    filter.age !== undefined
  );

  const clearFilters = () => {
    setFilter((f) => ({ ...firstPage, pageSize: f.pageSize }));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const { blob, fileName } = await dispatch(exportParticipants(filter)).unwrap();
      downloadBlob(blob, fileName);
      message.success(
        filtersApplied ? `Exported ${list?.totalCount ?? ""} filtered participant record(s)` : "Exported all participant records"
      );
    } catch (err) {
      showApiError(message)(err);
    } finally {
      setExporting(false);
    }
  };

  const ageDate = list?.ageReferenceDate ?? options?.ageReferenceDate;
  const summary = [
    filter.registeredFrom || filter.registeredTo
      ? `registered ${filter.registeredFrom ? formatDate(filter.registeredFrom) : "…"} – ${filter.registeredTo ? formatDate(filter.registeredTo) : "…"}`
      : null,
    filter.country ? countryDisplayName(filter.country) : null,
    filter.state ?? null,
    filter.gender ? genderLabel(filter.gender) : null,
    filter.age !== undefined ? `age ${filter.age}` : null,
  ].filter(Boolean);

  const range: [Dayjs | null, Dayjs | null] | null =
    filter.registeredFrom || filter.registeredTo
      ? [filter.registeredFrom ? dayjs(filter.registeredFrom) : null, filter.registeredTo ? dayjs(filter.registeredTo) : null]
      : null;

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Participants"
        subtitle="Registration details of every contestant. Filter the list and export it to CSV (opens in Microsoft Excel)."
        extra={
          <Tooltip title={filtersApplied ? "Exports the participants matching the current filters" : "Exports all participants"}>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} loading={exporting}>
              {filtersApplied ? "Export filtered to CSV" : "Export to CSV"}
            </Button>
          </Tooltip>
        }
      />

      <div className="toolbar participants-toolbar">
        <div className="toolbar-filters">
          <DatePicker.RangePicker
            aria-label="Filter by registration date"
            placeholder={["Registered from", "Registered to"]}
            format="DD MMM YYYY"
            allowEmpty={[true, true]}
            value={range}
            onChange={(v) =>
              change({ registeredFrom: v?.[0]?.format(DAY) ?? undefined, registeredTo: v?.[1]?.format(DAY) ?? undefined })
            }
          />
          <Select<string>
            allowClear
            showSearch={{ optionFilterProp: "label" }}
            placeholder="Any country"
            aria-label="Filter by country"
            style={{ width: 190 }}
            value={filter.country}
            options={(options?.countries ?? []).map((c) => ({ value: c, label: countryDisplayName(c) }))}
            onChange={(v) => change({ country: v, state: undefined })}
          />
          <Select<string>
            allowClear
            showSearch={{ optionFilterProp: "label" }}
            placeholder="Any state"
            aria-label="Filter by state"
            style={{ width: 170 }}
            value={filter.state}
            options={(options?.states ?? []).map((s) => ({ value: s, label: s }))}
            onChange={(v) => change({ state: v })}
          />
          <Select<RegistrationGender>
            allowClear
            placeholder="Any gender"
            aria-label="Filter by gender"
            style={{ width: 150 }}
            value={filter.gender}
            options={GENDER_OPTIONS}
            onChange={(v) => change({ gender: v })}
          />
          <Select<number>
            allowClear
            showSearch={{ optionFilterProp: "label" }}
            placeholder="Any age"
            aria-label="Filter by age"
            style={{ width: 120 }}
            value={filter.age}
            options={(options?.ages ?? []).map((a) => ({ value: a, label: String(a) }))}
            onChange={(v) => change({ age: v })}
          />
          <Button icon={<ClearOutlined />} onClick={clearFilters} disabled={!filtersApplied}>
            Clear filters
          </Button>
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        <strong>{list?.totalCount ?? 0}</strong> participant{list?.totalCount === 1 ? "" : "s"}
        {summary.length ? ` · ${summary.join(" · ")}` : " · all registered contestants"}
        {ageDate && <span className="muted-text"> · ages as on {formatDate(ageDate)}</span>}
      </p>

      <Table<Participant>
        className="data-table"
        rowKey="id"
        loading={loading}
        dataSource={list?.items ?? []}
        scroll={{ x: 1700 }}
        onRow={(p) => ({ onDoubleClick: () => navigate(adminUserDetailPath(p.id)) })}
        pagination={{
          current: list?.page ?? filter.page,
          pageSize: list?.pageSize ?? filter.pageSize,
          total: list?.totalCount ?? 0,
          showSizeChanger: true,
          showTotal: (t) => `${t} participants`,
          onChange: (page, pageSize) => setFilter((f) => ({ ...f, page, pageSize })),
        }}
        columns={[
          {
            title: "Full Name",
            dataIndex: "fullName",
            fixed: "left",
            width: 200,
            render: (n: string, p) => (
              <div>
                <div className="cell-title">{n}</div>
                {!p.isActive && <Pill color="#8a8577">Inactive</Pill>}
              </div>
            ),
          },
          { title: "Country", dataIndex: "country", width: 150, render: (v?: string | null) => dash(v ? countryDisplayName(v) : v) },
          { title: "State", dataIndex: "state", width: 140, render: dash },
          { title: "Address", dataIndex: "address", width: 240, render: dash },
          { title: "Pin Code", dataIndex: "pincode", width: 100, render: dash },
          { title: "Email", dataIndex: "email", width: 230 },
          {
            title: "Mobile",
            width: 160,
            render: (_, p) => (p.mobileNumber ? `${p.isdCode ?? ""} ${p.mobileNumber}`.trim() : <span className="muted-text">—</span>),
          },
          { title: "Photography Club", dataIndex: "photographyClub", width: 180, render: dash },
          { title: "Gender", dataIndex: "gender", width: 110, render: (g?: Gender | null) => genderLabel(g) },
          {
            title: <Tooltip title={ageDate ? `Completed years on ${formatDate(ageDate)}` : undefined}>Age</Tooltip>,
            dataIndex: "age",
            width: 70,
            align: "center",
            render: (a?: number | null) => a ?? <span className="muted-text">—</span>,
          },
          { title: "Date of Birth", dataIndex: "dateOfBirth", width: 130, render: (d?: string | null) => formatDate(d) },
          { title: "Registered", dataIndex: "registeredAt", width: 130, render: (d: string) => formatDate(d) },
        ]}
      />
    </>
  );
};

export default ParticipantsPage;
