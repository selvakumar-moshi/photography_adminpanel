import { useCallback, useEffect } from "react";
import { Alert, App, Card, Col, Row } from "antd";
import { CameraOutlined, CloudUploadOutlined, FieldTimeOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import FullPageLoader from "../../components/common/FullPageLoader";
import MyPhotoGallery from "../../components/photo/MyPhotoGallery";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchUserDashboard } from "../../app/slices/profileSlice";
import { fetchMyPhotos } from "../../app/slices/photoSlice";
import { formatDateTime } from "../../utils/format";

const UserDashboardPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const { dashboard, loading } = useAppSelector((s) => s.profile);
  const photos = useAppSelector((s) => s.photos.items);

  const load = useCallback(() => {
    dispatch(fetchUserDashboard()).unwrap().catch((e) => message.error(String(e)));
    dispatch(fetchMyPhotos());
  }, [dispatch, message]);

  useEffect(load, [load]);

  if (!dashboard && loading) return <FullPageLoader />;

  return (
    <>
      <PageHeader title={`Welcome, ${dashboard?.profile.fullName ?? ""}`} subtitle="Manage your contest submissions" />

      {dashboard && !dashboard.submissionOpen && (
        <Alert type="warning" showIcon style={{ marginBottom: 16 }} title="The submission period is closed. Your photographs can no longer be changed." />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <StatCard title="Photos uploaded" value={dashboard?.photoCount ?? 0} suffix={`/ ${dashboard?.maxPhotos ?? 12}`} icon={<CameraOutlined />} loading={loading && !dashboard} />
        </Col>
        <Col xs={24} sm={8}>
          <StatCard title="Uploads remaining" value={dashboard?.remainingUploads ?? 0} icon={<CloudUploadOutlined />} loading={loading && !dashboard} />
        </Col>
        <Col xs={24} sm={8}>
          <StatCard
            title="Submission deadline"
            value={dashboard?.submissionDeadline ? formatDateTime(dashboard.submissionDeadline) : "Not set"}
            icon={<FieldTimeOutlined />}
            loading={loading && !dashboard}
          />
        </Col>
      </Row>

      <Card title="My Photographs">
        <MyPhotoGallery
          photos={photos}
          maxPhotos={dashboard?.maxPhotos ?? 12}
          submissionOpen={dashboard?.submissionOpen ?? false}
          onChanged={load}
        />
      </Card>
    </>
  );
};

export default UserDashboardPage;
