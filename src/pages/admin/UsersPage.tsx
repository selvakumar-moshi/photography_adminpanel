import { useCallback, useEffect, useState } from "react";
import { App, Button, Flex, Input, Select, Switch, Table, Tag } from "antd";
import { EyeOutlined, UserAddOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import CreateStaffModal from "./CreateStaffModal";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchUsers, setUserActive } from "../../app/slices/adminSlice";
import { DEFAULT_PAGE_SIZE } from "../../constants/app";
import { adminUserDetailPath } from "../../constants/routes";
import { formatDate } from "../../utils/format";
import type { AdminUser, UserFilter, UserRole } from "../../services/types";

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
    dispatch(fetchUsers(filter)).unwrap().catch((e) => message.error(String(e)));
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
        title="Registered Users"
        extra={<Button type="primary" icon={<UserAddOutlined />} onClick={() => setStaffOpen(true)}>Create Admin / Jury</Button>}
      />

      <Flex gap={12} wrap style={{ marginBottom: 16 }}>
        <Input.Search
          allowClear
          placeholder="Search name, email or mobile"
          style={{ width: 300 }}
          maxLength={100}
          onSearch={(search) => setFilter((f) => ({ ...f, search, page: 1 }))}
        />
        <Select<UserRole | undefined>
          allowClear
          placeholder="Role"
          style={{ width: 160 }}
          value={filter.role}
          options={[{ label: "Participants", value: "User" }, { label: "Jury", value: "Jury" }, { label: "Admin", value: "Admin" }]}
          onChange={(role) => setFilter((f) => ({ ...f, role, page: 1 }))}
        />
        <Select<string | undefined>
          allowClear
          placeholder="Status"
          style={{ width: 140 }}
          options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]}
          onChange={(v?: string) =>
            setFilter((f) => ({ ...f, isActive: v === undefined ? undefined : v === "true", page: 1 }))
          }
        />
      </Flex>

      <Table<AdminUser>
        rowKey="id"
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
          { title: "Name", dataIndex: "fullName" },
          { title: "Email", dataIndex: "email" },
          { title: "Mobile", render: (_, u) => (u.mobileNumber ? `${u.isdCode ?? ""} ${u.mobileNumber}` : "—") },
          { title: "Country", dataIndex: "country", render: (v) => v ?? "—" },
          {
            title: "Role",
            dataIndex: "role",
            render: (r: UserRole, u) => <Tag color={r === "Admin" ? "red" : r === "Jury" ? "purple" : "blue"}>{r === "Jury" ? `Jury ${u.juryNumber}` : r}</Tag>,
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
            key: "view",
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
