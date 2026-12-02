import { useEffect } from "react";
import { Alert, App, Button, Card, Col, DatePicker, Divider, Form, InputNumber, Row, Switch } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import PageHeader from "../../components/common/PageHeader";
import FullPageLoader from "../../components/common/FullPageLoader";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchSettings, updateSettings } from "../../app/slices/adminSlice";
import { THEMES, THEME_LABELS } from "../../constants/app";
import type { PhotoTheme } from "../../services/types";
import { showApiError } from "../../utils/apiError";

interface SettingsForm {
  submissionOpen: boolean;
  submissionDeadline?: Dayjs | null;
  maxScore: number;
  winnersPerTheme: number;
  selectionLimits: Partial<Record<PhotoTheme, number | null>>;
}

const SettingsPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<SettingsForm>();
  const settings = useAppSelector((s) => s.admin.settings);
  const loading = useAppSelector((s) => s.admin.loading.settings);
  const saving = useAppSelector((s) => s.admin.saving);

  useEffect(() => {
    dispatch(fetchSettings()).unwrap().catch(showApiError(message));
  }, [dispatch, message]);

  useEffect(() => {
    if (!settings) return;
    form.setFieldsValue({
      submissionOpen: settings.submissionOpen,
      submissionDeadline: settings.submissionDeadline ? dayjs(settings.submissionDeadline) : null,
      maxScore: settings.maxScore,
      winnersPerTheme: settings.winnersPerTheme,
      selectionLimits: settings.selectionLimits,
    });
  }, [settings, form]);

  const onFinish = async (values: SettingsForm) => {
    const limits = Object.fromEntries(
      Object.entries(values.selectionLimits ?? {}).filter(([, v]) => v !== null && v !== undefined)
    ) as Partial<Record<PhotoTheme, number>>;

    try {
      await dispatch(
        updateSettings({
          submissionOpen: values.submissionOpen,
          submissionDeadline: values.submissionDeadline ? values.submissionDeadline.toISOString() : null,
          maxScore: values.maxScore,
          winnersPerTheme: values.winnersPerTheme,
          selectionLimits: limits,
        })
      ).unwrap();
      message.success("Settings saved");
    } catch (err) {
      message.error(String(err));
    }
  };

  if (!settings && loading) return <FullPageLoader />;

  return (
    <>
      <PageHeader
        eyebrow="Configuration"
        title="Contest settings"
        subtitle="Submission window, scoring scale, number of winners and per-category selection limits."
      />
      <Card variant="borderless" className="form-card" style={{ maxWidth: 820 }}>
        {settings?.juryEvaluationOpen && (
          <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Jury evaluation is open; submissions stay closed and max score is locked once scoring starts." />
        )}
        <Form<SettingsForm> form={form} layout="vertical" onFinish={onFinish}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="submissionOpen" label="Submissions open" valuePropName="checked">
                <Switch disabled={settings?.juryEvaluationOpen} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="submissionDeadline" label="Submission deadline">
                <DatePicker showTime style={{ width: "100%" }} format="DD MMM YYYY hh:mm A" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="maxScore" label="Maximum score per jury" rules={[{ required: true }]}>
                <InputNumber min={1} max={1000} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="winnersPerTheme" label="Winners per theme" rules={[{ required: true }]}>
                <InputNumber min={1} max={100} precision={0} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Divider titlePlacement="start">Selection limits (optional)</Divider>
          <Row gutter={16}>
            {THEMES.map((t) => (
              <Col key={t} xs={24} md={8}>
                <Form.Item name={["selectionLimits", t]} label={`${THEME_LABELS[t]} max selected`}>
                  <InputNumber min={0} precision={0} placeholder="No limit" style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            ))}
          </Row>

          <Button type="primary" htmlType="submit" loading={saving}>
            Save Settings
          </Button>
        </Form>
      </Card>
    </>
  );
};

export default SettingsPage;
