import { useState } from "react";
import { Alert, App, Button, Drawer, Flex, Input } from "antd";
import { CheckOutlined, CloseOutlined, EyeInvisibleOutlined, UndoOutlined } from "@ant-design/icons";
import PhotoDetails from "./PhotoDetails";
import AdminDeletePhotoButton from "./AdminDeletePhotoButton";
import { StatusTag } from "../common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { reviewPhoto } from "../../app/slices/adminSlice";
import { formatDateTime, formatFileSize } from "../../utils/format";
import type { AdminPhoto, PhotoStatus } from "../../services/types";

interface PhotoReviewDrawerProps {
  photo: AdminPhoto | null;
  open: boolean;
  onClose: () => void;
  /** Called after a successful review so the parent can refresh lists/stats. */
  onReviewed?: (photo: AdminPhoto) => void;
  /** Called after the photograph was deleted; the parent closes the drawer and refreshes its list. */
  onDeleted?: (photoId: string) => void;
}

/** Admin photo detail + Select / Reject / Delete actions. Used on Photos and User Detail pages. */
const PhotoReviewDrawer = ({ photo, open, onClose, onReviewed, onDeleted }: PhotoReviewDrawerProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.admin.saving);
  const locked = useAppSelector((s) => s.admin.settings?.juryEvaluationOpen ?? false);
  const [notes, setNotes] = useState(photo?.reviewNotes ?? "");
  const [notesFor, setNotesFor] = useState(photo);

  // Reset the notes box when a different photo is opened (adjust-state-during-render pattern).
  if (photo !== notesFor) {
    setNotesFor(photo);
    setNotes(photo?.reviewNotes ?? "");
  }

  const review = async (status: PhotoStatus) => {
    if (!photo) return;
    try {
      const updated = await dispatch(reviewPhoto({ id: photo.id, body: { status, notes: notes.trim() || undefined } })).unwrap();
      message.success(`Photo marked as ${status}`);
      onReviewed?.(updated);
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={<span className="drawer-title">Curator review</span>}
      size={640}
      destroyOnHidden
      className="review-drawer"
      extra={photo && <StatusTag status={photo.status} />}
      footer={
        photo && (
          <Flex gap={8} justify="flex-end" wrap>
            <span className="drawer-hint">Decisions can be changed until jury evaluation opens.</span>
            <AdminDeletePhotoButton photo={photo} variant="button" onDeleted={onDeleted ?? (() => onClose())} />
            <Button icon={<UndoOutlined />} disabled={locked || photo.status === "Pending"} loading={saving} onClick={() => review("Pending")}>
              Reset to Pending
            </Button>
            <Button danger icon={<CloseOutlined />} disabled={locked || photo.status === "Rejected"} loading={saving} onClick={() => review("Rejected")}>
              Reject
            </Button>
            <Button type="primary" className="btn-select" icon={<CheckOutlined />} disabled={locked || photo.status === "Selected"} loading={saving} onClick={() => review("Selected")}>
              Select for jury
            </Button>
          </Flex>
        )
      }
    >
      {photo && (
        <Flex vertical gap={16}>
          {locked && <Alert type="warning" showIcon title="Selection is locked because jury evaluation has started." />}
          {!photo.identityRevealed && (
            <Alert
              type="info"
              showIcon
              icon={<EyeInvisibleOutlined />}
              title="Blind judging — judge the image only. Photographer details appear once all three juries have submitted."
            />
          )}
          <PhotoDetails
            photo={photo}
            extraItems={
              photo.identityRevealed
                ? [
                    {
                      key: "photographer",
                      label: "Photographer",
                      children: (
                        <>
                          {photo.photographerName}
                          {photo.contestantNumber && <> · {photo.contestantNumber}</>}
                          <br />
                          <span className="muted-text">{photo.photographerEmail}</span>
                        </>
                      ),
                    },
                    { key: "camera", label: "Camera Model", children: photo.cameraModel || "—" },
                    { key: "file", label: "File", children: `${photo.originalFileName ?? "—"} · ${formatFileSize(photo.fileSizeBytes)}` },
                    { key: "uploaded", label: "Uploaded", children: formatDateTime(photo.createdAt) },
                    { key: "reviewed", label: "Reviewed", children: formatDateTime(photo.reviewedAt) },
                  ]
                : [
                    { key: "file", label: "File size", children: formatFileSize(photo.fileSizeBytes) },
                    { key: "reviewed", label: "Reviewed", children: formatDateTime(photo.reviewedAt) },
                  ]
            }
          />
          <Input.TextArea
            rows={3}
            maxLength={500}
            showCount
            placeholder="Curator notes (optional, internal)"
            value={notes}
            disabled={locked}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Flex>
      )}
    </Drawer>
  );
};

export default PhotoReviewDrawer;
