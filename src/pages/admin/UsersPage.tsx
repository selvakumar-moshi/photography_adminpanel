import { useCallback, useEffect, useState } from "react";
import { App, Button, Flex, Input, Segmented, Select, Switch, Table } from "antd";
import { EyeOutlined, UserAddOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import UserAvatar from "../../components/common/UserAvatar";
import { Pill } from "../../components/common/Tags";
import CreateStaffModal from "./CreateStaffModal";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchUsers, setUserActive } from "../../app/slices/adminSlice";
import { DEFAULT_PAGE_SIZE } from "../../constants/app";
import { adminUserDetailPath } from "../../constants/routes";
import { formatDate } from "../../utils/format";
import type { AdminUser, UserFilter, UserRole } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const ROLE_COLORS: Record<UserRole, string> = { Admin: "#b98a37", Jury: "#6b4fa0", User: "#2f6690" };

const UsersPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const users = useAppSelector((s) => s.admin.users);
  const loading = useAppSelector((s) => s.admin.loading.users);
  const currentUserId = useAppSelector((s) => s.auth.user?.id);
  const [filter, setFilter] = useState<UserFilter>({ page: 1, pageSize: DEFAULT_PAGE_SIZE, role: "User" });
  const [staffOpen, setStaffOpen] = useState(false);

  const load = useCallback(() => {
    dispatch(fetchUsers(filter)).unwrap().catch(showApiError(message));
  }, [dispatch, filter, message]);

  useEffect(load, [load]);

  const toggleActive = async (user: AdminUser, isActive: boolean) => {
    try {
      await dispatch(setUserActive({ id: user.id, isActive })).unwrap();
      message.success(isActive ? "User activated" : "User deactivated");
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Participants & staff"
        subtitle="Photographers, jury members and administrators."
        extra={<Button type="primary" icon={<UserAddOutlined />} onClick={() => setStaffOpen(true)}>Add admin or jury</Button>}
      />

      <div className="toolbar">
        <Segmented<UserRole | "All">
          value={filter.role ?? "All"}
          onChange={(v) => setFilter((f) => ({ ...f, role: v === "All" ? undefined : v, page: 1 }))}
          options={[
            { label: "Participants", value: "User" },
            { label: "Jury", value: "Jury" },
            { label: "Admins", value: "Admin" },
            { label: "Everyone", value: "All" },
          ]}
        />
        <div className="toolbar-filters">
          <Select<string | undefined>
            allowClear
            placeholder="Any status"
            style={{ width: 140 }}
            options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]}
            onChange={(v?: string) =>
              setFilter((f) => ({ ...f, isActive: v === undefined ? undefined : v === "true", page: 1 }))
            }
          />
          <Input.Search
            allowClear
            placeholder="Search name, email, mobile or contestant no."
            style={{ width: 280 }}
            maxLength={100}
            onSearch={(search) => setFilter((f) => ({ ...f, search, page: 1 }))}
          />
        </div>
      </div>

      <Table<AdminUser>
        className="data-table"
        rowKey="id"
        onRow={(u) => ({ onDoubleClick: () => navigate(adminUserDetailPath(u.id)) })}
        loading={loading}
        dataSource={users?.items ?? []}
        scroll={{ x: 900 }}
        pagination={{
          current: users?.page ?? filter.page,
          pageSize: users?.pageSize ?? filter.pageSize,
          total: users?.totalCount ?? 0,
          showSizeChanger: true,
          showTotal: (t) => `${t} users`,
          onChange: (page, pageSize) => setFilter((f) => ({ ...f, page, pageSize })),
        }}
        columns={[
          {
            title: "Name",
            dataIndex: "fullName",
            render: (n: string, u) => (
              <Flex gap={12} align="center">
                <UserAvatar name={n} size={36} />
                <div>
                  <div className="cell-title">{n}</div>
                  <div className="cell-sub">
                    {u.contestantNumber && <span className="entry-code">{u.contestantNumber} · </span>}
                    {u.email}
                  </div>
                </div>
              </Flex>
            ),
          },
          { title: "Mobile", render: (_, u) => (u.mobileNumber ? `${u.isdCode ?? ""} ${u.mobileNumber}` : <span className="muted-text">—</span>) },
          { title: "Country", dataIndex: "country", render: (v) => v ?? <span className="muted-text">—</span> },
          {
            title: "Role",
            dataIndex: "role",
            render: (r: UserRole, u) => (
              <Pill color={ROLE_COLORS[r]}>{r === "Jury" ? `Jury ${u.juryNumber}` : r === "User" ? "Participant" : r}</Pill>
            ),
          },
          { title: "Photos", dataIndex: "photoCount", align: "center" },
          { title: "Registered", dataIndex: "createdAt", render: formatDate },
          {
            title: "Active",
            dataIndex: "isActive",
            render: (v: boolean, u) => (
              <Switch size="small" checked={v} disabled={u.id === currentUserId} onChange={(checked) => toggleActive(u, checked)} />
            ),
          },
          {
            title: "",
            key: "actions",
            render: (_, u) => (
              <Button type="link" icon={<EyeOutlined />} onClick={() => navigate(adminUserDetailPath(u.id))}>
                View
              </Button>
            ),
          },
        ]}
      />

      <CreateStaffModal
        open={staffOpen}
        onClose={() => setStaffOpen(false)}
        onCreated={() => {
          setStaffOpen(false);
          load();
        }}
      />
    </>
  );
};

export default UsersPage;
