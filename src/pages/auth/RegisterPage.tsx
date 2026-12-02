import { App, Button, Checkbox, Divider, Form, Input, Typography } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import ProfileFormFields from "../../components/profile/ProfileFormFields";
import PasswordFields from "../../components/common/PasswordFields";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { register } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";
import type { RegisterRequest } from "../../services/types";

const RegisterPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const loading = useAppSelector((s) => s.auth.loading);

  const onFinish = async (values: RegisterRequest) => {
    try {
      await dispatch(
        register({
          ...values,
          email: values.email.trim(),
          photographyClub: values.photographyClub?.trim() || undefined,
        })
      ).unwrap();
      message.success("Registration successful. Please upload your first photograph.");
      navigate(ROUTES.initialUpload, { replace: true });
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <div className="register-form">
      <div className="auth-heading">
        <h2>Enter the competition</h2>
        <p>Create your photographer profile. You&rsquo;ll upload your first photograph right after.</p>
      </div>
      <Form<RegisterRequest>
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ acceptTerms: false }}
        scrollToFirstError
      >
        <ProfileFormFields />

        <Form.Item name="email" label="Email Address" rules={[{ required: true, type: "email", max: 254 }]}>
          <Input prefix={<MailOutlined />} autoComplete="email" maxLength={254} />
        </Form.Item>

        <Divider titlePlacement="start" className="form-section-divider">Account security</Divider>
        <PasswordFields />

        <Form.Item
          name="acceptTerms"
          valuePropName="checked"
          rules={[
            {
              validator: (_, v) =>
                v ? Promise.resolve() : Promise.reject(new Error("You must accept the Terms and Conditions")),
            },
          ]}
        >
          <Checkbox>I Accept Terms and Conditions</Checkbox>
        </Form.Item>

        <Button type="primary" htmlType="submit" block size="large" loading={loading}>
          Register
        </Button>
        <Typography.Paragraph style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}>
          Already registered? <Link to={ROUTES.login}>Login</Link>
        </Typography.Paragraph>
      </Form>
    </div>
  );
};

export default RegisterPage;
