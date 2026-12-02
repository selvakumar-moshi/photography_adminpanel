import { useState } from "react";
import { Alert, App, Button, Form, Input, Typography } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useAppDispatch } from "../../app/hooks";
import { forgotPassword } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";

const ForgotPasswordPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const onFinish = async ({ email }: { email: string }) => {
    setLoading(true);
    try {
      setSentMessage(await dispatch(forgotPassword({ email: email.trim() })).unwrap());
    } catch (err) {
      message.error(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        Forgot Password
      </Typography.Title>
      {sentMessage ? (
        <Alert type="success" showIcon title={sentMessage} />
      ) : (
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email Address" rules={[{ required: true, type: "email" }]}>
            <Input prefix={<MailOutlined />} autoComplete="email" maxLength={254} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Send reset link
          </Button>
        </Form>
      )}
      <Typography.Paragraph style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}>
        <Link to={ROUTES.login}>Back to Login</Link>
      </Typography.Paragraph>
    </>
  );
};

export default ForgotPasswordPage;
