import { useState } from "react";
import { Alert, App, Button, Divider, Flex, Form, Input } from "antd";
import { LockOutlined, LoginOutlined, MailOutlined } from "@ant-design/icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { login } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";
import { ValidatePermission } from "../../utils/validatePermission";
import type { LoginRequest } from "../../services/types";
import { useRegistrationWindow } from "../../hooks/useRegistrationWindow";

const LoginPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useAppSelector((s) => s.auth.loading);
  // Shown under the form: the server's "Email address is incorrect." / "Password is incorrect." message.
  const [loginError, setLoginError] = useState<string | null>(null);
  // Contestants may sign in only within the registration period set in Admin → Settings (the backend
  // enforces it); staff accounts can always sign in, so the form stays.
  const { period, isClosed } = useRegistrationWindow();

  const onFinish = async (values: LoginRequest) => {
    setLoginError(null);
    try {
      const res = await dispatch(login({ email: values.email.trim(), password: values.password })).unwrap();
      message.success(`Welcome, ${res.user.fullName}`);
      const from = (location.state as { from?: unknown } | null)?.from;
      // Back to the page they asked for, only if it is internal and their role may open it
      navigate(ValidatePermission.getRedirectAfterLogin(from, res), { replace: true });
    } catch (err) {
      setLoginError(String(err));
    }
  };

  return (
    <>
      <div className="auth-heading">
        <h2>Welcome!</h2>
        <p>Sign in to access your account.</p>
      </div>
      {period && isClosed && (
        // Only the status message; staff sign-in is not mentioned (it is unaffected).
        <Alert type="warning" showIcon title={period.message} style={{ marginBottom: 20 }} />
      )}
      {/* Arrived here right after changing the password (the old session was ended). */}
      {(location.state as { passwordChanged?: boolean } | null)?.passwordChanged && !loginError && (
        <Alert
          type="success"
          showIcon
          title="Password updated successfully. Please log in with your new password."
          style={{ marginBottom: 20 }}
        />
      )}
      <Form<LoginRequest>
        layout="vertical"
        onFinish={onFinish}
        onValuesChange={() => loginError && setLoginError(null)}
        requiredMark={false}
        size="large"
      >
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

        {loginError && (
          <Alert type="error" showIcon title={loginError} role="alert" style={{ marginBottom: 16 }} />
        )}

        <Button type="primary" htmlType="submit" block icon={<LoginOutlined />} loading={loading}>
          Sign in
        </Button>

        {!isClosed && (
          <>
            <Divider plain className="auth-divider">New to the contest?</Divider>
            <Button block onClick={() => navigate(ROUTES.register)}>
              Register Now
            </Button>
          </>
        )}
      </Form>
    </>
  );
};

export default LoginPage;
