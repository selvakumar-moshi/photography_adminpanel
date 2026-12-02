import { App, Button, Card, Steps } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { Navigate, useNavigate } from "react-router-dom";
import BrandMark from "../../components/common/BrandMark";
import ThemeToggle from "../../components/common/ThemeToggle";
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
      message.success("Your first photograph is in. Welcome to the contest!");
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <div className="initial-upload-layout">
      <header className="initial-upload-header">
        <BrandMark size={36} tone="light" />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <ThemeToggle onDark />
        <Button
          type="text"
          className="btn-ghost-light"
          icon={<LogoutOutlined />}
          onClick={async () => {
            await dispatch(logout());
            navigate(ROUTES.login, { replace: true });
          }}
        >
          Logout
        </Button>
        </div>
      </header>

      <div className="initial-upload-body">
        <div className="initial-upload-intro">
          <div className="eyebrow eyebrow-accent">Almost there</div>
          <h1>Submit your first photograph{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}</h1>
          <p>Every entry starts with one image. You can add more — up to the contest limit — from your dashboard afterwards.</p>
          <Steps
            className="initial-upload-steps"
            current={1}
            size="small"
            items={[{ title: "Create account" }, { title: "First photograph" }, { title: "Dashboard" }]}
          />
        </div>

        <Card variant="borderless" className="initial-upload-card">
          <PhotoForm mode="create" submitting={saving} onSubmit={onSubmit} submitText="Submit photograph" />
        </Card>
      </div>
    </div>
  );
};

export default InitialUploadPage;
