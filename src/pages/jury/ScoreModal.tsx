import { useEffect } from "react";
import { App, Button, Flex, Form, Input, InputNumber, Modal } from "antd";
import { ArrowRightOutlined, LockOutlined } from "@ant-design/icons";
import PhotoDetails from "../../components/photo/PhotoDetails";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { saveScore } from "../../app/slices/jurySlice";
import type { JuryPhoto, SaveScoreRequest } from "../../services/types";

interface ScoreModalProps {
  photo: JuryPhoto | null;
  maxScore: number;
  readOnly: boolean;
  /** Whether there is another photograph after this one (enables "Save & next"). */
  hasNext: boolean;
  onClose: () => void;
  /** `next` = the juror asked to continue straight to the following photograph. */
  onSaved: (next: boolean) => void;
}

/** Split view: photograph on a dark mat, caption and the juror's own score (never other juries' scores). */
const ScoreModal = ({ photo, maxScore, readOnly, hasNext, onClose, onSaved }: ScoreModalProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.jury.saving);
  const [form] = Form.useForm<SaveScoreRequest>();
  const score = Form.useWatch("score", form);

  useEffect(() => {
    if (photo) {
      form.resetFields();
      form.setFieldsValue({ score: photo.myScore ?? undefined, comments: photo.myComments ?? undefined });
    }
  }, [photo, form]);

  const save = async (next: boolean) => {
    if (!photo) return;
    try {
      const values = await form.validateFields();
      await dispatch(
        saveScore({ photoId: photo.photoId, body: { score: values.score, comments: values.comments?.trim() || undefined } })
      ).unwrap();
      message.success(`Scored ${values.score} / ${maxScore}`);
      onSaved(next);
    } catch (err) {
      if (err && typeof err === "object" && "errorFields" in err) return; // validation message is shown inline
      message.error(String(err));
    }
  };

  // Whole-number quick picks; decimals can still be typed in the box.
  const chips = Array.from({ length: Math.floor(maxScore) + 1 }, (_, i) => i);

  return (
    <Modal
      open={!!photo}
      width={1080}
      centered
      footer={null}
      onCancel={onClose}
      destroyOnHidden
      className="score-modal"
      title={null}
    >
      {photo && (
        <PhotoDetails photo={photo} layout="split">
          <div className="score-panel">
            <div className="score-panel-head">
              <span className="eyebrow">Your score</span>
              <span className="score-display">
                {score ?? "–"}
                <span> / {maxScore}</span>
              </span>
            </div>

            <Form<SaveScoreRequest> form={form} layout="vertical" disabled={readOnly} requiredMark={false}>
              <div className="score-chips" role="radiogroup" aria-label="Quick score">
                {chips.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={score === n}
                    className={`score-chip${score === n ? " is-active" : ""}`}
                    disabled={readOnly}
                    onClick={() => form.setFieldsValue({ score: n })}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <Form.Item
                name="score"
                label="Exact score"
                rules={[{ required: true, type: "number", min: 0, max: maxScore, message: `Choose a score from 0 to ${maxScore}` }]}
              >
                <InputNumber min={0} max={maxScore} step={0.5} precision={2} style={{ width: 160 }} />
              </Form.Item>
              <Form.Item name="comments" label="Notes for the record (optional)" rules={[{ max: 1000 }]}>
                <Input.TextArea rows={3} maxLength={1000} showCount placeholder="Composition, light, story, technique…" />
              </Form.Item>
            </Form>

            {readOnly ? (
              <div className="score-locked">
                <LockOutlined /> Final evaluation submitted — scores are locked.
              </div>
            ) : (
              <Flex gap={8} justify="flex-end" wrap>
                <Button onClick={onClose}>Cancel</Button>
                <Button loading={saving} onClick={() => save(false)}>
                  Save
                </Button>
                {hasNext && (
                  <Button type="primary" loading={saving} onClick={() => save(true)}>
                    Save &amp; next <ArrowRightOutlined />
                  </Button>
                )}
              </Flex>
            )}
          </div>
        </PhotoDetails>
      )}
    </Modal>
  );
};

export default ScoreModal;
