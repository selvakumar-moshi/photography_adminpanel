import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Col, Flex, Form, Image, Input, Radio, Row, Upload, type UploadFile } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import ThemeSelect from "../common/ThemeSelect";
import CountrySelect from "../common/CountrySelect";
import { UPLOAD_RULES } from "../../constants/app";
import { validateImageFile } from "../../utils/fileValidation";
import type { PhotoFormValues } from "../../services/types";

interface PhotoFormProps {
  /** "create" requires an image; "edit" keeps the current one unless a new file is chosen. */
  mode: "create" | "edit";
  initialValues?: Partial<PhotoFormValues>;
  currentImageUrl?: string;
  submitting?: boolean;
  submitText?: string;
  onSubmit: (values: PhotoFormValues) => Promise<unknown> | void;
  onCancel?: () => void;
}

type FormFields = Omit<PhotoFormValues, "image">;

/**
 * Photo upload / update form (theme, title, description, country, location, award, image).
 * Used by the mandatory first upload page and the upload/edit modals.
 */
const PhotoForm = ({ mode, initialValues, currentImageUrl, submitting, submitText, onSubmit, onCancel }: PhotoFormProps) => {
  const [form] = Form.useForm<FormFields>();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const hasAward = Form.useWatch("hasAward", form);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    form.setFieldsValue({ hasAward: false, ...initialValues });
  }, [form, initialValues]);

  const fileList: UploadFile[] = file ? [{ uid: "selected", name: file.name, status: "done" }] : [];

  const handleFinish = async (values: FormFields) => {
    if (mode === "create" && !file) {
      setFileError("Please choose an image to upload.");
      return;
    }
    await onSubmit({ ...values, awardDetails: values.hasAward ? values.awardDetails : undefined, image: file });
  };

  return (
    <Form<FormFields> form={form} layout="vertical" onFinish={handleFinish} requiredMark="optional">
      <Form.Item
        label={mode === "create" ? "Photograph" : "Replace photograph (optional)"}
        required={mode === "create"}
        validateStatus={fileError ? "error" : undefined}
        help={fileError ?? `JPG, PNG or WEBP · ${UPLOAD_RULES.minFileSizeMB}–${UPLOAD_RULES.maxFileSizeMB} MB`}
      >
        <Upload.Dragger
          accept={UPLOAD_RULES.accept}
          maxCount={1}
          fileList={fileList}
          beforeUpload={(f) => {
            const error = validateImageFile(f);
            setFileError(error);
            if (!error) setFile(f);
            return Upload.LIST_IGNORE; // never auto-upload; the file is sent with the form
          }}
          onRemove={() => {
            setFile(null);
            setFileError(null);
          }}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Click or drag an image here</p>
        </Upload.Dragger>
      </Form.Item>

      {(previewUrl || currentImageUrl) && (
        <Flex justify="center" style={{ marginBottom: 16 }}>
          <Image src={previewUrl ?? currentImageUrl} alt="Preview" height={180} style={{ objectFit: "cover" }} />
        </Flex>
      )}

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item name="theme" label="Theme" rules={[{ required: true, message: "Select a theme" }]}>
            <ThemeSelect />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="title" label="Title" rules={[{ required: true, whitespace: true, min: 2, max: 150 }]}>
            <Input maxLength={150} showCount />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, whitespace: true, min: 5, max: 2000 }]}
          >
            <Input.TextArea rows={3} maxLength={2000} showCount />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="country" label="Country" rules={[{ required: true, message: "Select the country where it was taken" }]}>
            <CountrySelect />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="location" label="Location" rules={[{ required: true, whitespace: true, max: 200 }]}>
            <Input maxLength={200} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            name="hasAward"
            label="Has this image received any National or International Award?"
            rules={[{ required: true }]}
          >
            <Radio.Group
              options={[
                { label: "Yes", value: true },
                { label: "No", value: false },
              ]}
            />
          </Form.Item>
        </Col>
        {hasAward && (
          <Col span={24}>
            <Form.Item name="awardDetails" label="Award details" rules={[{ max: 500 }]}>
              <Input.TextArea rows={2} maxLength={500} placeholder="e.g. Gold Medal, National Salon 2025" />
            </Form.Item>
          </Col>
        )}
      </Row>

      {mode === "edit" && (
        <Alert type="info" showIcon title="Photos can only be edited while the submission period is open and before admin review." style={{ marginBottom: 16 }} />
      )}

      {/* Sticky so the actions stay visible while the modal body scrolls */}
      <Flex justify="flex-end" gap={8} className="form-actions">
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
        <Button type="primary" htmlType="submit" loading={submitting}>
          {submitText ?? (mode === "create" ? "Upload Photo" : "Save Changes")}
        </Button>
      </Flex>
    </Form>
  );
};

export default PhotoForm;
