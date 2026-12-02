import { useEffect } from "react";
import { App, Col, Form, Input, InputNumber, Modal, Row } from "antd";
import PhotoDetails from "../../components/photo/PhotoDetails";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { saveScore } from "../../app/slices/jurySlice";
import type { JuryPhoto, SaveScoreRequest } from "../../services/types";

interface ScoreModalProps {
  photo: JuryPhoto | null;
  maxScore: number;
  readOnly: boolean;
  onClose: () => void;
  onSaved: () => void;
}

/** Shows photo details and the jury member's own score (never other juries' scores). */
const ScoreModal = ({ photo, maxScore, readOnly, onClose, onSaved }: ScoreModalProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.jury.saving);
  const [form] = Form.useForm<SaveScoreRequest>();

  useEffect(() => {
    if (photo) form.setFieldsValue({ score: photo.myScore ?? undefined, comments: photo.myComments ?? undefined });
  }, [photo, form]);

  const onFinish = async (values: SaveScoreRequest) => {
    if (!photo) return;
    try {
      await dispatch(saveScore({ photoId: photo.photoId, body: { score: values.score, comments: values.comments?.trim() || undefined } })).unwrap();
      message.success("Score saved");
      onSaved();
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <Modal
      open={!!photo}
      title={photo?.title}
      width={820}
      okText="Save Score"
      okButtonProps={{ disabled: readOnly }}
      confirmLoading={saving}
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnHidden
    >
      {photo && (
        <>
          <PhotoDetails photo={photo} />
          <Form<SaveScoreRequest> form={form} layout="vertical" onFinish={onFinish} disabled={readOnly} style={{ marginTop: 16 }}>
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item
                  name="score"
                  label={`Score (0 – ${maxScore})`}
                  rules={[{ required: true, type: "number", min: 0, max: maxScore, message: `Enter 0 – ${maxScore}` }]}
                >
                  <InputNumber min={0} max={maxScore} step={0.5} precision={2} style={{ width: "100%" }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={16}>
                <Form.Item name="comments" label="Comments (optional)" rules={[{ max: 1000 }]}>
                  <Input.TextArea rows={2} maxLength={1000} />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </>
      )}
    </Modal>
  );
};

export default ScoreModal;
