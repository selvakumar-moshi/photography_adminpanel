import { useEffect, useState } from "react";
import { App, Button, Card, Col, Descriptions, Empty, Flex, Row } from "antd";
import UserAvatar from "../../components/common/UserAvatar";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import FullPageLoader from "../../components/common/FullPageLoader";
import { Pill, StatusTag } from "../../components/common/Tags";
import PhotoCard from "../../components/photo/PhotoCard";
import PhotoReviewDrawer from "../../components/photo/PhotoReviewDrawer";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { clearUserDetail, fetchSettings, fetchUserDetail } from "../../app/slices/adminSlice";
import { ROUTES } from "../../constants/routes";
import { formatDate, formatDateTime } from "../../utils/format";
import type { AdminPhoto } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const UserDetailPage = () => {
  const { id = "" } = useParams();
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const detail = useAppSelector((s) => s.admin.userDetail);
  const loading = useAppSelector((s) => s.admin.loading.userDetail);
  const [selected, setSelected] = useState<AdminPhoto | null>(null);

  useEffect(() => {
    dispatch(fetchUserDetail(id)).unwrap().catch(showApiError(message));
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
      <Button type="text" className="back-link" icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.adminUsers)}>
        All people
      </Button>

      <Card variant="borderless" className="section profile-card">
        <Flex gap={20} align="center" wrap className="profile-card-head">
          <UserAvatar name={u.fullName} size={72} />
          <div>
            <h2 className="profile-card-name">{u.fullName}</h2>
            <div className="cell-sub">{u.email}</div>
          </div>
          <Flex gap={8} wrap style={{ marginLeft: "auto" }}>
            <Pill color="#2f6690">{u.role === "Jury" ? `Jury ${u.juryNumber}` : u.role === "User" ? "Participant" : u.role}</Pill>
            {u.isActive ? <Pill color="#2f7d5b">Active</Pill> : <Pill color="#b42318">Inactive</Pill>}
          </Flex>
        </Flex>
        <Descriptions
          className="profile-card-meta"
          column={{ xs: 1, md: 2, xl: 3 }}
          size="small"
          items={[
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

      <div className="section-heading">
        <h3>Entries</h3>
        <span>{detail.photos.length} photograph{detail.photos.length === 1 ? "" : "s"} · click one to review</span>
      </div>
      {detail.photos.length === 0 ? (
        <Empty className="empty-block" description="No photographs submitted" />
      ) : (
        <Row gutter={[20, 20]}>
          {detail.photos.map((p) => (
            <Col key={p.id} xs={24} sm={12} lg={8} xxl={6}>
              <PhotoCard photo={p} onOpen={() => setSelected(p)} badge={<StatusTag status={p.status} variant="glass" />} />
            </Col>
          ))}
        </Row>
      )}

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
