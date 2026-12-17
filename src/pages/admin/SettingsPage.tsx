import { useEffect } from "react";
import { App, Button, Card, Col, DatePicker, Divider, Form, Row, Switch } from "antd";
import type { FormRule } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import PageHeader from "../../components/common/PageHeader";
import FullPageLoader from "../../components/common/FullPageLoader";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchSettings, updateSettings } from "../../app/slices/adminSlice";
import type { PhaseWindowStatus, RegistrationWindowStatus } from "../../services/types";
import { showApiError } from "../../utils/apiError";

const DATE_VALUE = "YYYY-MM-DD";
const DATE_DISPLAY = "DD MMM YYYY";
// Today's effective status: the Open / Closed control first, then the dates.
const STATUS_LABELS: Record<RegistrationWindowStatus | PhaseWindowStatus, string> = {
  Disabled: "closed by Admin",
  NotStarted: "not started yet (before the start date)",
  Open: "open",
  Closed: "closed (after the closing date)",
};

/** Admin's manual Open / Closed control of one process: green when Open, red when Closed. */
const OpenClosedSwitch = ({ name, label }: { name: "registrationOpen" | "selectionOpen" | "jurySubmissionOpen"; label: string }) => (
  <Form.Item name={name} label={label} valuePropName="checked" extra="Closed blocks this process whatever the dates. Click Save Settings to apply.">
    <Switch className="open-closed-switch" checkedChildren="Open" unCheckedChildren="Closed" />
  </Form.Item>
);

const StatusToday = ({ status }: { status?: RegistrationWindowStatus | PhaseWindowStatus }) => {
  const s = status ?? "Open";
  return <strong className={s === "Open" ? "status-text-open" : "status-text-closed"}>{STATUS_LABELS[s]}</strong>;
};

type DateField =
  | "registrationStartDate"
  | "registrationClosingDate"
  | "selectionStartDate"
  | "selectionClosingDate"
  | "jurySubmissionStartDate"
  | "jurySubmissionClosingDate";

interface SettingsForm extends Partial<Record<DateField, Dayjs | null>> {
  registrationOpen: boolean;
  selectionOpen: boolean;
  jurySubmissionOpen: boolean;
}

const toDay = (v?: string | null) => (v ? dayjs(v) : null);
// Calendar dates only (no time, no time-zone shift)
const toValue = (v?: Dayjs | null) => (v ? v.format(DATE_VALUE) : null);

/** Closing date must not be earlier than the start date (both inclusive). */
const closingRule =
  (startField: DateField, phase: string): FormRule =>
  ({ getFieldValue }) => ({
    validator: (_, value: Dayjs | null | undefined) => {
      const start: Dayjs | null | undefined = getFieldValue(startField);
      return value && start && value.isBefore(start, "day")
        ? Promise.reject(new Error(`The ${phase} closing date cannot be earlier than the start date.`))
        : Promise.resolve();
    },
  });

/** Start / closing date pickers of one contest phase. */
const PhaseDates = ({
  start,
  closing,
  startLabel,
  closingLabel,
  phase,
}: {
  start: DateField;
  closing: DateField;
  startLabel: string;
  closingLabel: string;
  phase: string;
}) => (
  <>
    <Col xs={24} md={12}>
      <Form.Item name={start} label={startLabel}>
        <DatePicker style={{ width: "100%" }} format={DATE_DISPLAY} placeholder="No start limit" />
      </Form.Item>
    </Col>
    <Col xs={24} md={12}>
      <Form.Item name={closing} label={closingLabel} dependencies={[start]} rules={[closingRule(start, phase)]}>
        <DatePicker style={{ width: "100%" }} format={DATE_DISPLAY} placeholder="No closing limit" />
      </Form.Item>
    </Col>
  </>
);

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
      registrationStartDate: toDay(settings.registrationStartDate),
      registrationClosingDate: toDay(settings.registrationClosingDate),
      registrationOpen: settings.registrationOpen ?? true,
      selectionOpen: settings.selectionOpen,
      selectionStartDate: toDay(settings.selectionStartDate),
      selectionClosingDate: toDay(settings.selectionClosingDate),
      jurySubmissionOpen: settings.jurySubmissionOpen ?? true,
      jurySubmissionStartDate: toDay(settings.jurySubmissionStartDate),
      jurySubmissionClosingDate: toDay(settings.jurySubmissionClosingDate),
    });
  }, [settings, form]);

  const onFinish = async (values: SettingsForm) => {
    try {
      await dispatch(
        updateSettings({
          registrationStartDate: toValue(values.registrationStartDate),
          registrationClosingDate: toValue(values.registrationClosingDate),
          registrationOpen: values.registrationOpen,
          selectionOpen: values.selectionOpen,
          selectionStartDate: toValue(values.selectionStartDate),
          selectionClosingDate: toValue(values.selectionClosingDate),
          jurySubmissionOpen: values.jurySubmissionOpen,
          jurySubmissionStartDate: toValue(values.jurySubmissionStartDate),
          jurySubmissionClosingDate: toValue(values.jurySubmissionClosingDate),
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
        subtitle="Registration, photo selection and jury evaluation periods."
      />
      <Card variant="borderless" className="form-card" style={{ maxWidth: 820 }}>
        <Form<SettingsForm> form={form} layout="vertical" onFinish={onFinish}>
          {/* 1. Contestant registration (unchanged) */}
          <Divider titlePlacement="start" style={{ marginTop: 0 }}>
            Contestant registration &amp; login
          </Divider>
          <Row gutter={16}>
            <Col xs={24}>
              <OpenClosedSwitch name="registrationOpen" label="Contestant Registration & Login" />
            </Col>
            <PhaseDates
              start="registrationStartDate"
              closing="registrationClosingDate"
              startLabel="Registration Start Date"
              closingLabel="Registration Closing Date"
              phase="registration"
            />
          </Row>
          <p className="muted-text" style={{ marginTop: -8, marginBottom: 20 }}>
            While Open, contestants can register, sign in, upload, edit and delete their photographs (until the Process
            Admin reviews them) and edit their profile from the start date through the closing date (both days included,
            contest time zone). Admin, Process Admin and Jury sign-in is not affected. Status today:{" "}
            <StatusToday status={settings?.registrationStatus} />.
          </p>

          {/* 2. Process Admin photo selection */}
          <Divider titlePlacement="start">Process Admin photo selection</Divider>
          <Row gutter={16}>
            <Col xs={24}>
              <OpenClosedSwitch name="selectionOpen" label="Process Admin Photo Selection" />
            </Col>
            <PhaseDates
              start="selectionStartDate"
              closing="selectionClosingDate"
              startLabel="Selection Start Date"
              closingLabel="Selection Closing Date"
              phase="selection"
            />
          </Row>
          <p className="muted-text" style={{ marginTop: -8, marginBottom: 20 }}>
            The Process Admin can select, reject and finalize only while selection is Open and today is within these dates
            (both days included), also while jury evaluation is in progress. Status today:{" "}
            <StatusToday status={settings?.selectionStatus} />.
          </p>

          {/* 3. Jury evaluation submission */}
          <Divider titlePlacement="start">Jury evaluation submission</Divider>
          <Row gutter={16}>
            <Col xs={24}>
              <OpenClosedSwitch name="jurySubmissionOpen" label="Jury Evaluation Submission" />
            </Col>
            <PhaseDates
              start="jurySubmissionStartDate"
              closing="jurySubmissionClosingDate"
              startLabel="Jury Submission Start Date"
              closingLabel="Jury Submission Closing Date"
              phase="jury submission"
            />
          </Row>
          <p className="muted-text" style={{ marginTop: -8, marginBottom: 20 }}>
            Jury members can view, score and submit only finalized Selected photographs, and only while this is Open and
            today is within these dates (both days included). Status today:{" "}
            <StatusToday status={settings?.jurySubmissionStatus} />
            {settings && !settings.juryEvaluationOpen ? " — jury evaluation must also be opened from the Overview page." : "."}
          </p>

          <Button type="primary" htmlType="submit" loading={saving}>
            Save Settings
          </Button>
        </Form>
      </Card>
    </>
  );
};

export default SettingsPage;
