import { useEffect, useState } from "react";
import { App, Button, Card, Col, Descriptions, Empty, Row, Tag } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import FullPageLoader from "../../components/common/FullPageLoader";
import { StatusTag } from "../../components/common/Tags";
import PhotoCard from "../../components/photo/PhotoCard";
import PhotoReviewDrawer from "../../components/photo/PhotoReviewDrawer";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { clearUserDetail, fetchSettings, fetchUserDetail } from "../../app/slices/adminSlice";
import { ROUTES } from "../../constants/routes";
import { formatDate, formatDateTime } from "../../utils/format";
import type { AdminPhoto } from "../../services/types";

const UserDetailPage = () => {
  const { id = "" } = useParams();
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const detail = useAppSelector((s) => s.admin.userDetail);
  const loading = useAppSelector((s) => s.admin.loading.userDetail);
  const [selected, setSelected] = useState<AdminPhoto | null>(null);

  useEffect(() => {
    dispatch(fetchUserDetail(id)).unwrap().catch((e) => message.error(String(e)));
    dispatch(fetchSettings());
    return () => {
      dispatch(clearUserDetail());
    };
  }, [dispatch, id, message]);

  if (!detail && loading) return <FullPageLoader />;
  if (!detail) return <Empty description="User not found" />;

  const u = detail.user;

  return (
    <>
      <PageHeader
        title={u.fullName}
        subtitle={u.email}
        extra={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.adminUsers)}>Back to Users</Button>}
      />

      <Card style={{ marginBottom: 24 }}>
        <Descriptions
          column={{ xs: 1, md: 2, xl: 3 }}
          size="small"
          items={[
            { key: "role", label: "Role", children: <Tag>{u.role === "Jury" ? `Jury ${u.juryNumber}` : u.role}</Tag> },
            { key: "status", label: "Status", children: u.isActive ? <Tag color="green">Active</Tag> : <Tag color="red">Inactive</Tag> },
            { key: "age", label: "Age / Gender", children: `${u.age ?? "—"} / ${u.gender ?? "—"}` },
            { key: "mobile", label: "Mobile", children: u.mobileNumber ? `${u.isdCode} ${u.mobileNumber}` : "—" },
            { key: "address", label: "Address", children: [u.address, u.state, u.country, u.pincode].filter(Boolean).join(", ") || "—" },
            { key: "club", label: "Photography Club", children: u.photographyClub ?? "—" },
            { key: "registered", label: "Registered", children: formatDate(u.createdAt) },
            { key: "lastLogin", label: "Last Login", children: formatDateTime(u.lastLoginAt) },
            { key: "terms", label: "Terms Accepted", children: formatDateTime(u.termsAcceptedAt) },
          ]}
        />
      </Card>

      <Card title={`Photographs (${detail.photos.length})`}>
        {detail.photos.length === 0 ? (
          <Empty />
        ) : (
          <Row gutter={[16, 16]}>
            {detail.photos.map((p) => (
              <Col key={p.id} xs={24} sm={12} lg={8} xl={6}>
                <PhotoCard
                  photo={p}
                  tags={<StatusTag status={p.status} />}
                  actions={[<Button key="review" type="link" onClick={() => setSelected(p)}>Review</Button>]}
                />
              </Col>
            ))}
          </Row>
        )}
      </Card>

      <PhotoReviewDrawer
        open={!!selected}
        photo={selected}
        onClose={() => setSelected(null)}
        onReviewed={(p) => setSelected(p)}
      />
    </>
  );
};

export default UserDetailPage;
