import { useEffect, useState } from "react";
import { Alert, App, Button, Form, Typography } from "antd";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PasswordFields from "../../components/common/PasswordFields";
import { useAppDispatch } from "../../app/hooks";
import { resetPassword } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";

interface ResetForm {
  newPassword: string;
  confirmNewPassword: string;
}

/** Opened from the emailed link: /reset-password?token=... */
const ResetPasswordPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [token] = useState(() => params.get("token") ?? "");
  const [loading, setLoading] = useState(false);

  // Remove the token from the address bar / history once read
  useEffect(() => {
    if (params.has("token")) setParams({}, { replace: true });
  }, [params, setParams]);

  const onFinish = async (values: ResetForm) => {
    setLoading(true);
    try {
      const msg = await dispatch(resetPassword({ token, ...values })).unwrap();
      message.success(msg);
      navigate(ROUTES.login, { replace: true });
    } catch (err) {
      message.error(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        Reset Password
      </Typography.Title>
      {!token ? (
        <Alert type="error" showIcon title="This reset link is invalid. Please request a new one." />
      ) : (
        <Form<ResetForm> layout="vertical" onFinish={onFinish}>
          <PasswordFields name="newPassword" confirmName="confirmNewPassword" label="New Password" confirmLabel="Confirm New Password" />
          <Button type="primary" htmlType="submit" block loading={loading}>
            Reset Password
          </Button>
        </Form>
      )}
      <Typography.Paragraph style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}>
        <Link to={ROUTES.login}>Back to Login</Link>
      </Typography.Paragraph>
    </>
  );
};

export default ResetPasswordPage;
