import { useRef, useState } from "react";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { App, Button, Checkbox, Col, DatePicker, Form, Input, Radio, Row, Select, Space, Typography } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import CountrySelect from "../../components/common/CountrySelect";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { register } from "../../app/slices/authSlice";
import { ROUTES } from "../../constants/routes";
import { REGISTRATION } from "../../constants/app";
import { authService } from "../../services/authService";
import type { RegisterRequest, RegistrationGender, Salutation } from "../../services/types";
import { toFormFieldName, type ApiFailure } from "../../utils/apiError";
import { countryCodeOf } from "../../utils/countries";
import {
  CALLING_CODE_OPTIONS,
  EMAIL_PATTERN,
  callingCodeOf,
  isValidMobileNumber,
  isValidZipcode,
  latestEligibleBirthDate,
  normalizeEmail,
  passwordProblems,
} from "../../utils/registration";

/** Form state (dates as Dayjs; the calling code is derived from mobileCountryCode on submit). */
interface RegisterFormValues {
  salutation: Salutation;
  firstName: string;
  middleName?: string;
  lastName: string;
  gender: RegistrationGender;
  dateOfBirth: Dayjs;
  photographicHonours: string[];
  photographyClub?: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  email: string;
  mobileCountryCode: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

const FORM_FIELDS = new Set<string>([
  "salutation", "firstName", "middleName", "lastName", "gender", "dateOfBirth", "photographicHonours",
  "photographyClub", "address", "city", "state", "zipcode", "country", "email", "mobileCountryCode",
  "mobileNumber", "password", "confirmPassword", "acceptTerms",
]);

/** Backend field names that belong to a different form control. */
const FIELD_ALIASES: Record<string, keyof RegisterFormValues> = { isdCode: "mobileCountryCode" };

const { max } = REGISTRATION;
const trimmed = (v?: string) => v?.trim() || undefined;

/** Search the calling-code list by country name, "+91" or "91". */
const filterCallingCode = (input: string, option?: { label?: unknown }) => {
  const q = input.trim().toLowerCase();
  const label = String(option?.label ?? "").toLowerCase();
  return label.includes(q) || (/^\d+$/.test(q) && label.includes(`(+${q}`));
};

const RegisterPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const loading = useAppSelector((s) => s.auth.loading);
  const [form] = Form.useForm<RegisterFormValues>();

  const country = Form.useWatch("country", form);
  const countryCode = countryCodeOf(country);
  const honours = Form.useWatch("photographicHonours", form) ?? [];
  const mobileCountryCode = Form.useWatch("mobileCountryCode", form);

  // ── Email availability (debounced by Form.Item; results cached per normalised address) ──
  const emailCache = useRef(new Map<string, boolean>());
  const emailRequest = useRef<AbortController | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);

  const checkEmailAvailable = async (_: unknown, value?: string) => {
    const email = normalizeEmail(value ?? "");
    if (!email || !EMAIL_PATTERN.test(email)) return; // format rules report these

    let available = emailCache.current.get(email);
    if (available === undefined) {
      emailRequest.current?.abort();
      const controller = new AbortController();
      emailRequest.current = controller;
      setCheckingEmail(true);
      try {
        available = (await authService.checkEmailAvailability({ email }, controller.signal)).available;
        emailCache.current.set(email, available);
      } catch {
        // Superseded by a newer check (aborted), or the check itself failed (offline / rate limited):
        // don't block the user here — the server enforces uniqueness on submit.
        return;
      } finally {
        if (emailRequest.current === controller) setCheckingEmail(false);
      }
    }
    if (!available) throw new Error(REGISTRATION.emailExistsMessage);
  };

  // ── Country drives the default calling code and the zipcode format ──
  const onCountryChange = (name: string) => {
    const code = countryCodeOf(name);
    if (code && callingCodeOf(code) && !form.isFieldTouched("mobileCountryCode")) {
      form.setFieldsValue({ mobileCountryCode: code });
    }
    const filled = (["zipcode", "mobileNumber"] as const).filter((f) => form.getFieldValue(f));
    if (filled.length) void form.validateFields([...filled]).catch(() => undefined);
  };

  // ── Submit (guarded against double submission) ──
  const submitting = useRef(false);

  const onFinish = async (v: RegisterFormValues) => {
    if (submitting.current) return;
    submitting.current = true;

    const body: RegisterRequest = {
      salutation: v.salutation,
      firstName: v.firstName.trim(),
      middleName: trimmed(v.middleName),
      lastName: v.lastName.trim(),
      gender: v.gender,
      dateOfBirth: v.dateOfBirth.format("YYYY-MM-DD"),
      photographicHonours: v.photographicHonours ?? [],
      photographyClub: trimmed(v.photographyClub),
      address: v.address.trim(),
      city: v.city.trim(),
      state: v.state.trim(),
      zipcode: v.zipcode.trim().toUpperCase(),
      country: v.country,
      email: normalizeEmail(v.email),
      mobileCountryCode: v.mobileCountryCode,
      isdCode: callingCodeOf(v.mobileCountryCode) ?? "",
      mobileNumber: v.mobileNumber,
      password: v.password,
      confirmPassword: v.confirmPassword,
      acceptTerms: v.acceptTerms,
    };

    try {
      await dispatch(register(body)).unwrap();
      message.success("Registration successful. Please upload your first photograph.");
      navigate(ROUTES.initialUpload, { replace: true });
    } catch (err) {
      const failure = err as Partial<ApiFailure>;

      if (failure.status === 409) {
        emailCache.current.set(body.email, false);
        form.setFields([{ name: "email", errors: [REGISTRATION.emailExistsMessage] }]);
        form.scrollToField("email");
        return;
      }

      // Show server validation errors next to their fields; anything else as a toast.
      const byField = new Map<keyof RegisterFormValues, string[]>();
      const unmatched: string[] = [];
      for (const { field, message: msg } of failure.fieldErrors ?? []) {
        const raw = toFormFieldName(field);
        const name = (FIELD_ALIASES[raw] ?? raw) as keyof RegisterFormValues;
        if (FORM_FIELDS.has(name)) byField.set(name, [...(byField.get(name) ?? []), msg]);
        else unmatched.push(msg);
      }
      if (byField.size) {
        form.setFields([...byField].map(([name, errors]) => ({ name, errors })));
        form.scrollToField([...byField.keys()][0]);
      }
      if (unmatched.length || !byField.size) {
        message.error(unmatched.join(" ") || failure.message || "Registration failed. Please try again.");
      }
    } finally {
      submitting.current = false;
    }
  };

  const today = dayjs().startOf("day");
  const latestDob = latestEligibleBirthDate(today);

  return (
    <div className="register-form">
      <div className="auth-heading">
        <h2>Create your Photographer Profile</h2>
        <p>Must upload at least 1 image in any one of the Theme to completed your registration.</p>
      </div>

      <Form<RegisterFormValues>
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ acceptTerms: false, photographicHonours: [] }}
        scrollToFirstError
        noValidate
      >
        {/* ── Group 1: Name and other details ── */}
        <div className="form-section">
          <div className="form-section-title">Name and Other Details</div>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="salutation" label="Salutation" rules={[{ required: true, message: "Select a salutation." }]}>
                <Radio.Group options={REGISTRATION.salutations.map((s) => ({ label: s, value: s }))} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="firstName"
                label="First Name"
                rules={[
                  { required: true, whitespace: true, message: "Enter your first name." },
                  { max: max.name, message: `First name cannot exceed ${max.name} characters.` },
                ]}
              >
                <Input maxLength={max.name} autoComplete="given-name" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="middleName" label="Middle Name" rules={[{ max: max.name, message: `Middle name cannot exceed ${max.name} characters.` }]}>
                <Input maxLength={max.name} autoComplete="additional-name" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="lastName"
                label="Last Name (Surname)"
                rules={[
                  { required: true, whitespace: true, message: "Enter your last name (surname)." },
                  { max: max.name, message: `Last name cannot exceed ${max.name} characters.` },
                ]}
              >
                <Input maxLength={max.name} autoComplete="family-name" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="gender" label="Gender" rules={[{ required: true, message: "Select your gender." }]}>
                <Radio.Group options={REGISTRATION.genders} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="dateOfBirth"
                label="Date of Birth"
                extra={`You must have completed ${REGISTRATION.minimumAge} years of age on the date of registration.`}
                rules={[
                  { required: true, message: "Select your date of birth." },
                  {
                    validator: (_, d?: Dayjs) => {
                      if (!d) return Promise.resolve();
                      if (d.isAfter(today, "day")) return Promise.reject(new Error("Date of birth cannot be a future date."));
                      if (d.isAfter(latestDob, "day"))
                        return Promise.reject(
                          new Error(
                            `You must have completed ${REGISTRATION.minimumAge} years of age on the date of registration (born on or before ${latestDob.format("DD MMM YYYY")}).`
                          )
                        );
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD-MM-YYYY"
                  placeholder="DD-MM-YYYY"
                  disabledDate={(d) => d.isAfter(today, "day")}
                  defaultPickerValue={latestDob}
                  autoComplete="bday"
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="photographicHonours"
                label="Photographic Honours (optional, not more than 3)"
                extra={`${honours.length} of ${REGISTRATION.maxHonours} selected`}
                rules={[
                  { type: "array", max: REGISTRATION.maxHonours, message: `Select not more than ${REGISTRATION.maxHonours} photographic honours.` },
                ]}
              >
                <Checkbox.Group
                  options={REGISTRATION.photographicHonours.map((h) => ({
                    label: h,
                    value: h,
                    // Once three are chosen, the rest are locked until one is deselected.
                    disabled: honours.length >= REGISTRATION.maxHonours && !honours.includes(h),
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="photographyClub"
                label="Photography Club"
                rules={[{ max: max.photographyClub, message: `Photography club cannot exceed ${max.photographyClub} characters.` }]}
              >
                <Input maxLength={max.photographyClub} placeholder="Optional" />
              </Form.Item>
            </Col>
          </Row>
        </div>

        {/* ── Group 2: Address ── */}
        <div className="form-section">
          <div className="form-section-title">Address</div>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="address"
                label="Address"
                rules={[
                  { required: true, whitespace: true, message: "Enter your address." },
                  { max: max.address, message: `Address cannot exceed ${max.address} characters.` },
                ]}
              >
                <Input.TextArea rows={2} maxLength={max.address} showCount autoComplete="street-address" placeholder="House, street, area" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="city"
                label="City / Town / Village"
                rules={[
                  { required: true, whitespace: true, message: "Enter your city / town / village." },
                  { max: max.city, message: `City / Town / Village cannot exceed ${max.city} characters.` },
                ]}
              >
                <Input maxLength={max.city} autoComplete="address-level2" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="state"
                label="State / Province"
                rules={[
                  { required: true, whitespace: true, message: "Enter your state / province." },
                  { max: max.state, message: `State / Province cannot exceed ${max.state} characters.` },
                ]}
              >
                <Input maxLength={max.state} autoComplete="address-level1" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="zipcode"
                label="Zipcode"
                dependencies={["country"]}
                normalize={(v?: string) => v?.toUpperCase()}
                rules={[
                  { required: true, whitespace: true, message: "Enter your zipcode." },
                  { max: max.zipcode, message: `Zipcode cannot exceed ${max.zipcode} characters.` },
                  {
                    validator: (_, v?: string) =>
                      !v?.trim() || isValidZipcode(countryCode, v)
                        ? Promise.resolve()
                        : Promise.reject(new Error(country ? `Enter a valid zipcode for ${country}.` : "Enter a valid zipcode.")),
                  },
                ]}
              >
                <Input maxLength={max.zipcode} autoComplete="postal-code" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="country" label="Country" rules={[{ required: true, message: "Select your country." }]}>
                <CountrySelect onChange={onCountryChange} />
              </Form.Item>
            </Col>
          </Row>
        </div>

        {/* ── Group 3: Contact information ── */}
        <div className="form-section">
          <div className="form-section-title">Contact Information</div>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label="Email"
                hasFeedback
                validateFirst
                validateDebounce={500}
                extra={checkingEmail ? "Checking email availability…" : undefined}
                rules={[
                  { required: true, whitespace: true, message: "Enter your email address." },
                  { max: max.email, message: `Email cannot exceed ${max.email} characters.` },
                  {
                    validator: (_, v?: string) =>
                      !v?.trim() || EMAIL_PATTERN.test(v.trim())
                        ? Promise.resolve()
                        : Promise.reject(new Error("Enter a valid email address.")),
                  },
                  { validator: checkEmailAvailable },
                ]}
              >
                <Input prefix={<MailOutlined />} autoComplete="email" maxLength={max.email} inputMode="email" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Mobile" required>
                <Space.Compact block>
                  <Form.Item
                    name="mobileCountryCode"
                    noStyle
                    rules={[{ required: true, message: "Select the country calling code." }]}
                  >
                    <Select
                      showSearch={{ optionFilterProp: "label", filterOption: filterCallingCode }}
                      options={CALLING_CODE_OPTIONS}
                      labelRender={({ value }) => callingCodeOf(String(value)) ?? String(value)}
                      popupMatchSelectWidth={280}
                      placeholder="+ code"
                      aria-label="Country calling code"
                      style={{ width: 110 }}
                      onChange={() => {
                        if (form.getFieldValue("mobileNumber")) void form.validateFields(["mobileNumber"]).catch(() => undefined);
                      }}
                    />
                  </Form.Item>
                  <Form.Item
                    name="mobileNumber"
                    noStyle
                    dependencies={["mobileCountryCode"]}
                    normalize={(v?: string) => v?.replace(/\D/g, "")}
                    rules={[
                      { required: true, message: "Enter your mobile number." },
                      {
                        validator: (_, v?: string) =>
                          !v || !mobileCountryCode || isValidMobileNumber(mobileCountryCode, v)
                            ? Promise.resolve()
                            : Promise.reject(new Error(`Enter a valid mobile number for ${callingCodeOf(mobileCountryCode)}.`)),
                      },
                    ]}
                  >
                    <Input maxLength={17} inputMode="numeric" autoComplete="tel-national" placeholder="Mobile number" />
                  </Form.Item>
                </Space.Compact>
              </Form.Item>
            </Col>
          </Row>
        </div>

        {/* ── Group 4: Create password ── */}
        <div className="form-section">
          <div className="form-section-title">Create Password</div>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="password"
                label="Password (8–15 characters)"
                hasFeedback
                extra="At least one uppercase letter (A–Z), one number (0–9) and one special character."
                rules={[
                  { required: true, message: "Enter a password." },
                  {
                    validator: (_, v?: string) => {
                      const problems = v ? passwordProblems(v) : [];
                      return problems.length
                        ? Promise.reject(new Error(`Password must ${problems.join(", ")}.`))
                        : Promise.resolve();
                    },
                  },
                ]}
              >
                {/* Input.Password: hidden by default, eye icon toggles visibility */}
                <Input.Password prefix={<LockOutlined />} autoComplete="new-password" maxLength={max.password} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
                dependencies={["password"]}
                hasFeedback
                rules={[
                  { required: true, message: "Confirm your password." },
                  ({ getFieldValue }) => ({
                    validator: (_, v?: string) =>
                      !v || getFieldValue("password") === v
                        ? Promise.resolve()
                        : Promise.reject(new Error(REGISTRATION.passwordMismatchMessage)),
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined />} autoComplete="new-password" maxLength={max.password} />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <Form.Item
          name="acceptTerms"
          valuePropName="checked"
          rules={[
            {
              validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error(REGISTRATION.termsMessage))),
            },
          ]}
        >
          <Checkbox>{REGISTRATION.termsLabel}</Checkbox>
        </Form.Item>

        <Button type="primary" htmlType="submit" block size="large" loading={loading} disabled={loading}>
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
