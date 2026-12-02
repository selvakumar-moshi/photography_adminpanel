import { useState } from "react";
import { App, Button, Card, Form, Input } from "antd";
import { LockOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import PasswordFields from "../../components/common/PasswordFields";
import { useAppDispatch } from "../../app/hooks";
import { changePassword } from "../../app/slices/authSlice";
import type { ChangePasswordRequest } from "../../services/types";

/** Available to every signed-in role. */
const ChangePasswordPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<ChangePasswordRequest>();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: ChangePasswordRequest) => {
    setLoading(true);
    try {
      message.success(await dispatch(changePassword(values)).unwrap());
      form.resetFields();
    } catch (err) {
      message.error(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="Change password" subtitle="Use at least 8 characters with a letter and a digit." />
      <Card variant="borderless" className="form-card" style={{ maxWidth: 520 }}>
        <Form<ChangePasswordRequest> form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true }]}>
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
