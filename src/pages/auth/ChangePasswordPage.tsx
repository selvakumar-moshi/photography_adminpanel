import { useState } from "react";
import { App, Button, Card, Form, Input } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import PasswordFields from "../../components/common/PasswordFields";
import { useAppDispatch } from "../../app/hooks";
import { changePassword, logout } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";
import type { ChangePasswordRequest } from "../../services/types";

const PASSWORD_CHANGED_MESSAGE = "Password updated successfully. Please log in with your new password.";
const SAME_PASSWORD_MESSAGE = "The new password must be different from the current password.";

/**
 * Available to every signed-in role. On success the server ends every session of the account
 * (the old token no longer works), so the user is signed out here and sent to the login page.
 * On failure nothing changes: the user stays signed in and sees the error.
 */
const ChangePasswordPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm<ChangePasswordRequest>();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: ChangePasswordRequest) => {
    if (values.newPassword === values.currentPassword) {
      form.setFields([{ name: "newPassword", errors: [SAME_PASSWORD_MESSAGE] }]);
      return;
    }
    setLoading(true);
    try {
      await dispatch(changePassword(values)).unwrap();
    } catch (err) {
      message.error(String(err));
      setLoading(false);
      return;
    }
    // Clear the token and all signed-in data, then go to login (no "return to" page).
    await dispatch(logout({ localOnly: true }));
    message.success(PASSWORD_CHANGED_MESSAGE);
    navigate(ROUTES.login, { replace: true, state: { passwordChanged: true } });
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="Change password" subtitle="Use at least 8 characters with a letter and a digit." />
      <Card variant="borderless" className="form-card" style={{ maxWidth: 520 }}>
        <Form<ChangePasswordRequest> form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true, message: "Enter your current password" }]}>
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" maxLength={64} />
          </Form.Item>
          <PasswordFields name="newPassword" confirmName="confirmNewPassword" label="New Password" confirmLabel="Confirm New Password" />
          <Button type="primary" htmlType="submit" loading={loading}>
            Update Password
          </Button>
        </Form>
      </Card>
    </>
  );
};

export default ChangePasswordPage;
