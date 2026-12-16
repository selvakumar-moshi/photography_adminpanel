import { Col, Form, Input, InputNumber, Row, Select, Space } from "antd";
import CountrySelect from "../common/CountrySelect";
import { GENDER_OPTIONS } from "../../constants/app";
import { countryCodeOf, dialCodeOf, isValidMobileFor, isValidPostalCode, postalInfoOf } from "../../utils/countries";

/**
 * Personal + contact fields shared by Registration and Edit Profile.
 * Choosing a country sets the dialling code automatically and switches the postal code rule
 * (label, example and validation) to that country. Email is rendered by the parent.
 */
const ProfileFormFields = () => {
  const form = Form.useFormInstance();
  const country = Form.useWatch("country", form) as string | undefined;
  const code = countryCodeOf(country);
  const postal = postalInfoOf(code);
  const dial = dialCodeOf(code);

  const onCountryChange = (name: string) => {
    const c = countryCodeOf(name);
    form.setFieldsValue({ isdCode: dialCodeOf(c) });
    // Re-check fields whose rules depend on the country, but only if the user already filled them.
    const touched = ["pincode", "mobileNumber"].filter((f) => form.getFieldValue(f));
    if (touched.length) void form.validateFields(touched).catch(() => undefined);
  };

  return (
    <>
      <div className="form-section">
        <div className="form-section-title">Personal details</div>
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="fullName" label="Full name" rules={[{ required: true, whitespace: true, message: "Enter your full name" }, { min: 2, max: 100 }]}>
              <Input maxLength={100} autoComplete="name" placeholder="As it should appear in results" />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item name="age" label="Age" rules={[{ required: true, message: "Enter your age" }, { type: "number", min: 5, max: 120, message: "5 – 120" }]}>
              <InputNumber min={5} max={120} precision={0} style={{ width: "100%" }} placeholder="Age" />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item name="gender" label="Gender" rules={[{ required: true, message: "Select gender" }]}>
              <Select options={GENDER_OPTIONS} placeholder="Select" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="photographyClub" label="Photography club" extra="Optional" rules={[{ max: 150 }]}>
              <Input maxLength={150} placeholder="e.g. Madras Photographic Society" />
            </Form.Item>
          </Col>
        </Row>
      </div>

      <div className="form-section">
        <div className="form-section-title">Address</div>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="address" label="Street address" rules={[{ required: true, whitespace: true, message: "Enter your address" }, { max: 300 }]}>
              <Input.TextArea rows={2} maxLength={300} autoComplete="street-address" placeholder="House, street, area" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="country" label="Country" rules={[{ required: true, message: "Select your country" }]}>
              <CountrySelect onChange={onCountryChange} />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="state" label="State / region" rules={[{ required: true, whitespace: true, message: "Enter your state or region" }, { max: 100 }]}>
              <Input maxLength={100} autoComplete="address-level1" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item
              name="pincode"
              label={postal.label}
              dependencies={["country"]}
              extra={postal.example ? `e.g. ${postal.example}` : undefined}
              normalize={(v?: string) => v?.toUpperCase()}
              rules={[
                { required: true, whitespace: true, message: `Enter your ${postal.label.toLowerCase()}` },
                {
                  validator: (_, v?: string) =>
                    !v || isValidPostalCode(code, v)
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(country ? `Not a valid ${postal.label.toLowerCase()} for ${country}` : "Invalid postal code")
                        ),
                },
              ]}
            >
              <Input maxLength={10} autoComplete="postal-code" placeholder={postal.example ?? "Postal code"} />
            </Form.Item>
          </Col>
        </Row>
      </div>

      <div className="form-section">
        <div className="form-section-title">Contact</div>
        <Form.Item label="Mobile number" required extra={dial ? undefined : "Select your country to set the dialling code"}>
          <Space.Compact block>
            <Form.Item name="isdCode" noStyle rules={[{ required: true, message: "Select your country to set the dialling code" }]}>
              <Input className="dial-code" readOnly tabIndex={-1} placeholder="+ —" aria-label="Dialling code" style={{ width: 92 }} />
            </Form.Item>
            <Form.Item
              name="mobileNumber"
              noStyle
              dependencies={["country"]}
              normalize={(v?: string) => v?.replace(/[^\d]/g, "")}
              rules={[
                { required: true, message: "Enter your mobile number" },
                {
                  validator: (_, v?: string) =>
                    !v || isValidMobileFor(code, v)
                      ? Promise.resolve()
                      : Promise.reject(new Error(country ? `Not a valid mobile number for ${country}` : "Enter 6–15 digits")),
                },
              ]}
            >
              <Input maxLength={15} inputMode="numeric" autoComplete="tel-national" placeholder="Mobile number without the country code" />
            </Form.Item>
          </Space.Compact>
        </Form.Item>
      </div>
    </>
  );
};

export default ProfileFormFields;
