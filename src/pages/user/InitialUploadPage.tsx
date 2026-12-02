import { Alert, App, Button, Card, Flex, Layout, Typography } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { Navigate, useNavigate } from "react-router-dom";
import PhotoForm from "../../components/photo/PhotoForm";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { logout } from "../../app/slices/authSlice";
import { uploadPhoto } from "../../app/slices/photoSlice";
import { ROUTES } from "../../constants/routes";
import type { PhotoFormValues } from "../../services/types";

/** Mandatory first upload — the dashboard stays locked until this succeeds. */
const InitialUploadPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, requiresInitialPhotoUpload } = useAppSelector((s) => s.auth);
  const saving = useAppSelector((s) => s.photos.saving);

  if (!requiresInitialPhotoUpload) return <Navigate to={ROUTES.dashboard} replace />;

  const onSubmit = async (values: PhotoFormValues) => {
    try {
      await dispatch(uploadPhoto(values)).unwrap();
      message.success("Photo uploaded! Welcome to your dashboard.");
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <Layout className="initial-upload-layout">
      <Flex justify="center" style={{ padding: "32px 16px" }}>
        <Card style={{ width: "100%", maxWidth: 760 }}>
          <Flex justify="space-between" align="center" wrap gap={8}>
            <Typography.Title level={3} style={{ margin: 0 }}>
              Upload your first photograph
            </Typography.Title>
            <Button
              icon={<LogoutOutlined />}
              onClick={async () => {
                await dispatch(logout());
                navigate(ROUTES.login, { replace: true });
              }}
            >
              Logout
            </Button>
          </Flex>
          <Alert
            type="info"
            showIcon
            style={{ margin: "16px 0" }}
            title={`Hi ${user?.fullName ?? ""}, at least one photograph is required before you can access the dashboard.`}
          />
          <PhotoForm mode="create" submitting={saving} onSubmit={onSubmit} />
        </Card>
      </Flex>
    </Layout>
  );
};

export default InitialUploadPage;
