import { App, Button, Divider, Flex, Form, Input } from "antd";
import { LockOutlined, LoginOutlined, MailOutlined } from "@ant-design/icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { login } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";
import { homePathFor } from "../../utils/navigation";
import type { LoginRequest } from "../../services/types";

const LoginPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useAppSelector((s) => s.auth.loading);

  const onFinish = async (values: LoginRequest) => {
    try {
      const res = await dispatch(login({ email: values.email.trim(), password: values.password })).unwrap();
      message.success(`Welcome, ${res.user.fullName}`);
      const from = (location.state as { from?: string } | null)?.from;
      // Only honour in-app relative paths to avoid open redirects
      const target = from && from.startsWith("/") && !from.startsWith("//") && !res.requiresInitialPhotoUpload
        ? from
        : homePathFor(res.user, res.requiresInitialPhotoUpload);
      navigate(target, { replace: true });
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <Form<LoginRequest> layout="vertical" onFinish={onFinish} requiredMark={false}>
      <Form.Item name="email" label="Email Address" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
        <Input prefix={<MailOutlined />} autoComplete="username" maxLength={254} />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: true, message: "Enter your password" }]}>
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" maxLength={64} />
      </Form.Item>

      <Flex justify="flex-end" style={{ marginTop: -8, marginBottom: 16 }}>
        <Link to={ROUTES.forgotPassword}>Forgot Password?</Link>
      </Flex>

      <Button type="primary" htmlType="submit" block size="large" icon={<LoginOutlined />} loading={loading}>
        Login
      </Button>

      <Divider plain>New here?</Divider>
      <Button block size="large" onClick={() => navigate(ROUTES.register)}>
        Register
      </Button>
    </Form>
  );
};

export default LoginPage;
