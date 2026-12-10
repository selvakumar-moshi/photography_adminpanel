import { App, Button, Popconfirm, Tooltip } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { deleteAdminPhoto } from "../../app/slices/adminSlice";
import type { AdminPhoto } from "../../services/types";

export const DELETE_PHOTO_CONFIRM = "Are you sure you want to delete this photograph? This action cannot be undone.";

interface AdminDeletePhotoButtonProps {
  photo: AdminPhoto;
  /** "circle": icon-only quick button (gallery overlay / table); "button": labelled (drawer); "text": card footer. */
  variant?: "circle" | "button" | "text";
  /** Called after a successful delete so the parent can close views and refresh its list. */
  onDeleted?: (photoId: string) => void;
}

/**
 * Admin screening: removes one unwanted / inappropriate photograph after confirmation.
 * Only that photograph is deleted; the contestant and their other photographs are kept.
 */
const AdminDeletePhotoButton = ({ photo, variant = "circle", onDeleted }: AdminDeletePhotoButtonProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.admin.saving);
  const resultsPublished = useAppSelector((s) => s.admin.settings?.resultsPublished ?? false);
  const blockedReason = resultsPublished ? "Photographs cannot be deleted after the results have been published" : undefined;

  const remove = async () => {
    try {
      await dispatch(deleteAdminPhoto(photo.id)).unwrap();
      message.success("Photograph deleted");
      onDeleted?.(photo.id);
    } catch (err) {
      message.error(String(err));
    }
  };

  const button =
    variant === "circle" ? (
      <Button shape="circle" danger className="quick-btn quick-delete" icon={<DeleteOutlined />} disabled={resultsPublished} aria-label="Delete photograph" />
    ) : (
      <Button type={variant === "text" ? "text" : "default"} danger icon={<DeleteOutlined />} disabled={resultsPublished} loading={variant === "button" && saving}>
        Delete photograph
      </Button>
    );

  return (
    <Popconfirm
      title="Delete photograph"
      description={DELETE_PHOTO_CONFIRM}
      okText="Delete"
      okButtonProps={{ danger: true }}
      cancelText="Cancel"
      onConfirm={remove}
      disabled={resultsPublished}
    >
      <Tooltip title={blockedReason ?? (variant === "circle" ? "Delete photograph" : undefined)}>{button}</Tooltip>
    </Popconfirm>
  );
};

export default AdminDeletePhotoButton;
