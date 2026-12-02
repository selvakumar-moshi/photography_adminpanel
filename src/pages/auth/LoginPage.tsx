import { App, Button, Divider, Flex, Form, Input } from "antd";
import { LockOutlined, LoginOutlined, MailOutlined } from "@ant-design/icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { login } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";
import { ValidatePermission } from "../../utils/validatePermission";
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
      const from = (location.state as { from?: unknown } | null)?.from;
      // Back to the page they asked for, only if it is internal and their role may open it
      navigate(ValidatePermission.getRedirectAfterLogin(from, res), { replace: true });
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <div className="auth-heading">
        <h2>Welcome back</h2>
        <p>Sign in to manage your entries, curation or jury evaluation.</p>
      </div>
      <Form<LoginRequest> layout="vertical" onFinish={onFinish} requiredMark={false} size="large">
        <Form.Item name="email" label="Email address" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
          <Input prefix={<MailOutlined />} placeholder="you@example.com" autoComplete="username" maxLength={254} />
        </Form.Item>
        <Form.Item
          name="password"
          label={
            <Flex justify="space-between" style={{ width: "100%" }}>
              <span>Password</span>
            </Flex>
          }
          rules={[{ required: true, message: "Enter your password" }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Your password" autoComplete="current-password" maxLength={64} />
        </Form.Item>

        <Flex justify="flex-end" style={{ marginTop: -12, marginBottom: 20 }}>
          <Link to={ROUTES.forgotPassword}>Forgot password?</Link>
        </Flex>

        <Button type="primary" htmlType="submit" block icon={<LoginOutlined />} loading={loading}>
          Sign in
        </Button>

        <Divider plain className="auth-divider">New to the contest?</Divider>
        <Button block onClick={() => navigate(ROUTES.register)}>
          Create a participant account
        </Button>
      </Form>
    </>
  );
};

export default LoginPage;
