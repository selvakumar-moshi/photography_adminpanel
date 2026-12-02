import { Col, Divider, Form, Input, InputNumber, Row, Select } from "antd";
import { GENDER_OPTIONS, ISD_CODES, VALIDATION } from "../../constants/app";

/**
 * Personal + contact fields shared by Registration and Edit Profile.
 * Email is rendered by the parent (editable on register, read-only on profile).
 */
const ProfileFormFields = () => (
  <>
    <Divider titlePlacement="start">Personal Information</Divider>
    <Row gutter={16}>
      <Col xs={24} md={12}>
        <Form.Item name="fullName" label="Full Name" rules={[{ required: true, whitespace: true, min: 2, max: 100 }]}>
          <Input maxLength={100} autoComplete="name" />
        </Form.Item>
      </Col>
      <Col xs={12} md={6}>
        <Form.Item name="age" label="Age" rules={[{ required: true, type: "number", min: 5, max: 120 }]}>
          <InputNumber min={5} max={120} precision={0} style={{ width: "100%" }} />
        </Form.Item>
      </Col>
      <Col xs={12} md={6}>
        <Form.Item name="gender" label="Gender" rules={[{ required: true, message: "Select gender" }]}>
          <Select options={GENDER_OPTIONS} placeholder="Select" />
        </Form.Item>
      </Col>
      <Col span={24}>
        <Form.Item name="address" label="Address" rules={[{ required: true, whitespace: true, max: 300 }]}>
          <Input.TextArea rows={2} maxLength={300} autoComplete="street-address" />
        </Form.Item>
      </Col>
      <Col xs={24} md={8}>
        <Form.Item name="country" label="Country" rules={[{ required: true, whitespace: true, max: 100 }]}>
          <Input maxLength={100} autoComplete="country-name" />
        </Form.Item>
      </Col>
      <Col xs={24} md={8}>
        <Form.Item name="state" label="State" rules={[{ required: true, whitespace: true, max: 100 }]}>
          <Input maxLength={100} autoComplete="address-level1" />
        </Form.Item>
      </Col>
      <Col xs={24} md={8}>
        <Form.Item
          name="pincode"
          label="Pincode"
          rules={[{ required: true }, { pattern: VALIDATION.pincode, message: "Invalid pincode" }]}
        >
          <Input maxLength={10} autoComplete="postal-code" />
        </Form.Item>
      </Col>
      <Col span={24}>
        <Form.Item name="photographyClub" label="Photography Club (Optional)" rules={[{ max: 150 }]}>
          <Input maxLength={150} />
        </Form.Item>
      </Col>
    </Row>

    <Divider titlePlacement="start">Contact Information</Divider>
    <Row gutter={16}>
      <Col xs={8} md={6}>
        <Form.Item name="isdCode" label="ISD Code" rules={[{ required: true, message: "Select code" }]}>
          <Select showSearch options={ISD_CODES.map((c) => ({ label: c, value: c }))} />
        </Form.Item>
      </Col>
      <Col xs={16} md={18}>
        <Form.Item
          name="mobileNumber"
          label="Mobile Number"
          rules={[{ required: true }, { pattern: VALIDATION.mobile, message: "Enter 6-15 digits" }]}
        >
          <Input maxLength={15} inputMode="numeric" autoComplete="tel-national" />
        </Form.Item>
      </Col>
    </Row>
  </>
);

export default ProfileFormFields;
