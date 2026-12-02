import { useEffect } from "react";
import { App, Button, Card, Form, Input } from "antd";
import { MailOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import FullPageLoader from "../../components/common/FullPageLoader";
import ProfileFormFields from "../../components/profile/ProfileFormFields";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchProfile, updateProfile } from "../../app/slices/profileSlice";
import type { UpdateProfileRequest } from "../../services/types";

const ProfilePage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<UpdateProfileRequest & { email: string }>();
  const { profile, loading, saving } = useAppSelector((s) => s.profile);

  useEffect(() => {
    dispatch(fetchProfile()).unwrap().catch((e) => message.error(String(e)));
  }, [dispatch, message]);

  useEffect(() => {
    if (profile) form.setFieldsValue({ ...profile, photographyClub: profile.photographyClub ?? undefined } as never);
  }, [profile, form]);

  const onFinish = async ({ email: _email, ...values }: UpdateProfileRequest & { email: string }) => {
    void _email; // email is read-only
    try {
      await dispatch(updateProfile({ ...values, photographyClub: values.photographyClub?.trim() || undefined })).unwrap();
      message.success("Profile updated");
    } catch (err) {
      message.error(String(err));
    }
  };

  if (!profile && loading) return <FullPageLoader />;

  return (
    <>
      <PageHeader title="My Profile" subtitle="Profile can be edited while the submission period is open" />
      <Card style={{ maxWidth: 900 }}>
        <Form form={form} layout="vertical" onFinish={onFinish} scrollToFirstError>
          <ProfileFormFields />
          <Form.Item name="email" label="Email Address">
            <Input prefix={<MailOutlined />} disabled />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={saving}>
            Save Profile
          </Button>
        </Form>
      </Card>
    </>
  );
};

export default ProfilePage;
