import { useEffect } from "react";
import { App, Button, Card, Form, Input } from "antd";
import { MailOutlined } from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import FullPageLoader from "../../components/common/FullPageLoader";
import ProfileFormFields from "../../components/profile/ProfileFormFields";
import { normalizeCountryName } from "../../utils/countries";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchProfile, updateProfile } from "../../app/slices/profileSlice";
import type { UpdateProfileRequest } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const ProfilePage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<UpdateProfileRequest & { email: string }>();
  const { profile, loading, saving } = useAppSelector((s) => s.profile);

  useEffect(() => {
    dispatch(fetchProfile()).unwrap().catch(showApiError(message));
  }, [dispatch, message]);

  useEffect(() => {
    if (profile)
      form.setFieldsValue({
        ...profile,
        country: normalizeCountryName(profile.country),
        photographyClub: profile.photographyClub ?? undefined,
      } as never);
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
      <PageHeader eyebrow="My Entry" title="Photographer profile" subtitle="The organisers will contact you about the results through your registered email address and mobile number. Editable while submissions are open." />
      <Card variant="borderless" className="form-card" style={{ maxWidth: 920 }}>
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
