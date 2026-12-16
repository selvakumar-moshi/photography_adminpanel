import { App, Form, Input, InputNumber, Modal, Select } from "antd";
import PasswordFields from "../../components/common/PasswordFields";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { createStaff } from "../../app/slices/adminSlice";
import { ROLE_LABELS } from "../../constants/app";
import type { CreateStaffRequest } from "../../services/types";

interface CreateStaffModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

type StaffForm = CreateStaffRequest & { confirmPassword: string };

/** Admin creates Admin, Process Admin or Jury (1-3) accounts. */
const CreateStaffModal = ({ open, onClose, onCreated }: CreateStaffModalProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.admin.saving);
  const [form] = Form.useForm<StaffForm>();
  const role = Form.useWatch("role", form);

  const onFinish = async ({ confirmPassword: _c, ...values }: StaffForm) => {
    void _c;
    try {
      await dispatch(
        createStaff({ ...values, email: values.email.trim(), juryNumber: values.role === "Jury" ? values.juryNumber : undefined })
      ).unwrap();
      message.success(`${ROLE_LABELS[values.role]} account created`);
      form.resetFields();
      onCreated();
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <Modal
      open={open}
      title="Create Staff Account"
      okText="Create"
      confirmLoading={saving}
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form<StaffForm> form={form} layout="vertical" onFinish={onFinish} initialValues={{ role: "Jury" }}>
        <Form.Item name="role" label="Role" rules={[{ required: true }]}>
          <Select
            options={[
              { label: "Jury", value: "Jury" },
              { label: "Process Admin (photograph screening)", value: "ProcessAdmin" },
              { label: "Admin", value: "Admin" },
            ]}
          />
        </Form.Item>
        {role === "Jury" && (
          <Form.Item name="juryNumber" label="Jury Number" rules={[{ required: true, message: "Select 1, 2 or 3" }]}>
            <InputNumber min={1} max={3} precision={0} style={{ width: "100%" }} />
          </Form.Item>
        )}
        <Form.Item name="fullName" label="Full Name" rules={[{ required: true, whitespace: true, min: 2, max: 100 }]}>
          <Input maxLength={100} />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", max: 254 }]}>
          <Input maxLength={254} autoComplete="off" />
        </Form.Item>
        <PasswordFields />
      </Form>
    </Modal>
  );
};

export default CreateStaffModal;
