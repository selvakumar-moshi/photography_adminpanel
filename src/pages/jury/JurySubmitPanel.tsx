import { useRef } from "react";
import { Alert, App, Button, Progress } from "antd";
import { CheckCircleOutlined, ExclamationCircleOutlined, LockOutlined } from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { submitFinalEvaluation } from "../../app/slices/jurySlice";
import { formatDateTime } from "../../utils/format";
import { showApiError } from "../../utils/apiError";
import type { JuryProgress } from "../../services/types";

interface Props {
  progress: JuryProgress | null;
  /** Why progress could not be loaded (shown with Retry, never silently hidden). */
  progressError?: string | null;
  onRetry: () => void;
  /** Called after a successful final submission (close the popup, reload the list). */
  onSubmitted?: () => void;
  /** Called when the jury member chooses to go to the photographs that still have no mark. */
  onShowUnmarked?: () => void;
}

/**
 * Final submission of a jury member's evaluation, like the Process Admin "Finalize selection" area: always shown on the
 * jury pages. Marks entered with "Save & Next" stay temporary drafts that can be changed any number of times; only this
 * button saves them permanently. The button stays available (not greyed out) while evaluation is open and the jury
 * member has not submitted yet: clicking it checks that every photograph has a mark and either says which are missing
 * or asks for confirmation. The server checks everything again (all marked, period open, not submitted before).
 */
const JurySubmitPanel = ({ progress, progressError, onRetry, onSubmitted, onShowUnmarked }: Props) => {
  const { message, modal } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.jury.saving);
  // Guards against a second submission while the first is still on its way (double click, Enter in the dialog).
  const submitting = useRef(false);

  const readOnly = !!progress?.isFinalSubmitted;
  const open = !!progress?.evaluationOpen;
  const total = progress?.totalPhotos ?? 0;
  const remaining = progress?.remaining ?? 0;
  const percent = total ? Math.round(((progress?.scoredPhotos ?? 0) / total) * 100) : 0;
  const allMarked = open && !readOnly && total > 0 && remaining === 0;
  // Available while evaluation is in progress; blocked only when it is closed, empty or already submitted.
  const available = !!progress && open && !readOnly && total > 0;

  const submitFinal = async () => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await dispatch(submitFinalEvaluation()).unwrap();
      message.success("Final evaluation submitted. All your marks are saved and locked.");
      onSubmitted?.();
    } catch (err) {
      showApiError(message)(err);
      onRetry();
    } finally {
      submitting.current = false;
    }
  };

  const onClick = () => {
    if (!progress || !available || submitting.current) return;
    if (remaining > 0) {
      modal.warning({
        title: "Not every photograph is marked yet",
        icon: <ExclamationCircleOutlined />,
        content: `${remaining} of ${total} photograph${total === 1 ? "" : "s"} still ${remaining === 1 ? "has" : "have"} no mark. Mark every photograph (1 to 10), then submit your final evaluation. Your marks so far are kept as drafts.`,
        okText: onShowUnmarked ? "Show unmarked photographs" : "OK",
        onOk: onShowUnmarked,
      });
      return;
    }
    modal.confirm({
      title: "Submit final evaluation?",
      icon: <CheckCircleOutlined />,
      content: `Your marks for all ${progress.scoredPhotos} photographs will be saved permanently and submitted together. You cannot change them afterwards.`,
      okText: "Submit",
      cancelText: "Cancel",
      onOk: submitFinal,
    });
  };

  const statusText = !progress
    ? null
    : readOnly
      ? `Submitted on ${formatDateTime(progress.finalSubmittedAt)}. Your marks are saved and locked.`
      : !open
        ? (progress.evaluationMessage ?? "Evaluation has not opened yet.")
        : total === 0
          ? "No photographs have been forwarded to the jury yet."
          : allMarked
            ? "All photographs are marked. Review them if needed, then submit to save your marks permanently."
            : "Your marks are kept as temporary drafts and can be changed until you submit. Mark every photograph, then submit.";

  return (
    <section className={`jury-submit-panel${allMarked ? " is-ready" : ""}`} aria-label="Final evaluation">
      <div className="jury-submit-status">
        {progress ? (
          <>
            <span>
              <strong>{progress.scoredPhotos}</strong> of <strong>{total}</strong> photographs marked
              {!readOnly && open && remaining > 0 && (
                <>
                  {" · "}
                  <strong>{remaining}</strong> still to mark
                </>
              )}
            </span>
            <Progress percent={percent} size="small" showInfo={false} style={{ maxWidth: 320, margin: 0 }} />
            <span className="jury-submit-text">{statusText}</span>
          </>
        ) : progressError ? (
          <Alert
            type="error"
            showIcon
            title="Your evaluation status could not be loaded."
            description={progressError}
            action={
              <Button size="small" onClick={onRetry}>
                Retry
              </Button>
            }
          />
        ) : (
          <span className="jury-submit-text">Loading your evaluation status…</span>
        )}
      </div>
      {readOnly ? (
        <Button icon={<LockOutlined />} disabled>
          Final evaluation submitted
        </Button>
      ) : (
        <Button
          type="primary"
          size="large"
          className="jury-submit-button"
          icon={<CheckCircleOutlined />}
          disabled={!available}
          title={!progress ? "Waiting for your evaluation status" : !open ? (progress.evaluationMessage ?? undefined) : undefined}
          loading={saving}
          onClick={onClick}
        >
          Submit Final Evaluation
        </Button>
      )}
    </section>
  );
};

export default JurySubmitPanel;
