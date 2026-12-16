import { useEffect } from "react";
import { Alert, App, Button, Form, Input, Modal, Spin, Tooltip } from "antd";
import { ArrowLeftOutlined, ArrowRightOutlined, CheckCircleOutlined, LockOutlined } from "@ant-design/icons";
import PhotoDetails from "../../components/photo/PhotoDetails";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { saveScore } from "../../app/slices/jurySlice";
import type { JuryPhoto, SaveScoreRequest } from "../../services/types";

interface ScoreModalProps {
  photo: JuryPhoto | null;
  readOnly: boolean;
  /** Whether another photograph follows (on this page, or any still unmarked); otherwise "Save & Next" closes the popup. */
  hasNext: boolean;
  /** Whether there is a photograph to go back to (the one opened before this, or the previous one on the page). */
  hasPrevious: boolean;
  /** Moving to another photograph (shows a loader; the buttons wait). */
  navigating: boolean;
  /** Every photograph has a mark from this jury member: the popup offers Submit Final Evaluation too. */
  canSubmit: boolean;
  onClose: () => void;
  /** Called after the mark is kept as a draft (or, read-only, straight away); the page moves on to the next photograph. */
  onSaved: () => void;
  /** Go back to the previous photograph (any changed mark is kept as a draft first). */
  onPrevious: () => void;
  /** Opens the Submit Final Evaluation confirmation (the page's own). */
  onSubmit: () => void;
}

/** Score scale: whole numbers 1–10 (no zero, no decimals); the API applies the same rule. */
const MIN_SCORE = 1;
const MAX_SCORE = 10;
const SCORES = Array.from({ length: MAX_SCORE - MIN_SCORE + 1 }, (_, i) => MIN_SCORE + i);

/** Split view: photograph on a dark mat, caption and the juror's own score (never other juries' scores). */
const ScoreModal = ({ photo, readOnly, hasNext, hasPrevious, navigating, canSubmit, onClose, onSaved, onPrevious, onSubmit }: ScoreModalProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.jury.saving);
  const [form] = Form.useForm<SaveScoreRequest>();
  const score = Form.useWatch("score", form);

  useEffect(() => {
    if (photo) {
      form.resetFields();
      form.setFieldsValue({ score: photo.myScore ?? undefined });
    }
  }, [photo, form]);

  /**
   * Save & Next: keeps the mark as a temporary draft on the server (this jury member only; survives a page refresh).
   * Nothing is final until Submit Final Evaluation.
   */
  const saveAndNext = async () => {
    if (!photo || saving || navigating) return;
    if (readOnly) {
      onSaved(); // submitted: browse only, nothing to save
      return;
    }
    try {
      const values = await form.validateFields();
      // Score only: notes are no longer asked for (any notes already on record are kept by the server).
      await dispatch(saveScore({ photoId: photo.photoId, body: { score: values.score } })).unwrap();
      message.success(`Marks kept: ${values.score} / ${MAX_SCORE} (not submitted yet)`);
      onSaved();
    } catch (err) {
      if (err && typeof err === "object" && "errorFields" in err) return; // validation message is shown inline
      message.error(String(err));
    }
  };

  /**
   * Previous: a mark chosen here and not kept yet is kept as a draft first (so nothing typed is lost), then the
   * popup goes back. Without a new mark it just goes back.
   */
  const goPrevious = async () => {
    if (!photo || saving || navigating || !hasPrevious) return;
    const chosen = form.getFieldValue("score") as number | undefined;
    if (!readOnly && chosen != null && chosen !== photo.myScore) {
      try {
        await dispatch(saveScore({ photoId: photo.photoId, body: { score: chosen } })).unwrap();
        message.success(`Marks kept: ${chosen} / ${MAX_SCORE} (not submitted yet)`);
      } catch (err) {
        message.error(String(err));
        return;
      }
    }
    onPrevious();
  };

  return (
    <Modal
      open={!!photo}
      width="min(1480px, 96vw)"
      centered
      footer={null}
      onCancel={onClose}
      destroyOnHidden
      className="score-modal"
      title={null}
    >
      {photo && (
        <Spin spinning={navigating} delay={150}>
        <PhotoDetails photo={photo} layout="split">
          <div className="score-panel">
            <div className="score-panel-head">
              <span className="eyebrow">Your score</span>
              <span className="score-display">
                {score ?? "–"}
                <span> / {MAX_SCORE}</span>
              </span>
            </div>

            <Form<SaveScoreRequest> form={form} layout="vertical" disabled={readOnly} requiredMark={false}>
              <div className="score-chips" role="radiogroup" aria-label="Score">
                {SCORES.map((n) => (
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
              {/* The value is set only by the score buttons above; this field just shows it (read-only text, no spinner). */}
              <Form.Item
                name="score"
                label="Selected score"
                rules={[
                  {
                    required: true,
                    validator: (_, v?: number) =>
                      v != null && Number.isInteger(v) && v >= MIN_SCORE && v <= MAX_SCORE
                        ? Promise.resolve()
                        : Promise.reject(new Error(`Choose a score from ${MIN_SCORE} to ${MAX_SCORE}`)),
                  },
                ]}
                getValueProps={(v?: number) => ({ value: v == null ? "" : String(v) })}
              >
                <Input readOnly className="score-readonly" placeholder="Choose a score above" style={{ width: 160 }} aria-readonly="true" tabIndex={-1} />
              </Form.Item>
            </Form>

            {readOnly && (
              <div className="score-locked">
                <LockOutlined /> Final evaluation submitted — scores are locked.
              </div>
            )}

            <div className="score-nav">
              <Tooltip title={hasPrevious ? "Keeps a changed mark, then goes back" : "This is the first photograph"}>
                <Button icon={<ArrowLeftOutlined />} disabled={!hasPrevious || navigating || saving} onClick={goPrevious}>
                  Previous
                </Button>
              </Tooltip>
              <div className="score-nav-right">
                <Button onClick={onClose}>{readOnly ? "Close" : "Cancel"}</Button>
                {readOnly ? (
                  <Button type="primary" disabled={!hasNext || navigating} onClick={saveAndNext}>
                    Next <ArrowRightOutlined />
                  </Button>
                ) : (
                  <Tooltip title={hasNext ? undefined : "No other photograph left to mark: keeps the mark and closes"}>
                    <Button type="primary" loading={saving} disabled={navigating} onClick={saveAndNext}>
                      Save &amp; Next <ArrowRightOutlined />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </div>

            {canSubmit && !readOnly && (
              <Alert
                className="score-submit-hint"
                type="success"
                showIcon
                icon={<CheckCircleOutlined />}
                title="All photographs are marked."
                description="Review any mark with Previous / Next, then submit. Until then your marks stay temporary."
                action={
                  <Button type="primary" size="small" onClick={onSubmit}>
                    Submit Final Evaluation
                  </Button>
                }
              />
            )}
          </div>
        </PhotoDetails>
        </Spin>
      )}
    </Modal>
  );
};

export default ScoreModal;
