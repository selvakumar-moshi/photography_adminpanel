import { Form, Input } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { VALIDATION } from "../../constants/app";

interface PasswordFieldsProps {
  /** Form field names — default to register-style names. */
  name?: string;
  confirmName?: string;
  label?: string;
  confirmLabel?: string;
}

/** Password + confirm password with the same rules the backend enforces. */
const PasswordFields = ({
  name = "password",
  confirmName = "confirmPassword",
  label = "Password",
  confirmLabel = "Confirm Password",
}: PasswordFieldsProps) => (
  <>
    <Form.Item
      name={name}
      label={label}
      hasFeedback
      rules={[
        { required: true, message: "Please enter a password" },
        { pattern: VALIDATION.password, message: VALIDATION.passwordMessage },
      ]}
    >
      <Input.Password prefix={<LockOutlined />} autoComplete="new-password" maxLength={64} />
    </Form.Item>
    <Form.Item
      name={confirmName}
      label={confirmLabel}
      dependencies={[name]}
      hasFeedback
      rules={[
        { required: true, message: "Please confirm the password" },
        ({ getFieldValue }) => ({
          validator(_, value) {
            return !value || getFieldValue(name) === value
              ? Promise.resolve()
              : Promise.reject(new Error("Passwords do not match"));
          },
        }),
      ]}
    >
      <Input.Password prefix={<LockOutlined />} autoComplete="new-password" maxLength={64} />
    </Form.Item>
  </>
);

export default PasswordFields;
