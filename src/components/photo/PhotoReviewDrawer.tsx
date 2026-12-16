import { Alert, Drawer, Flex } from "antd";
import { EyeInvisibleOutlined } from "@ant-design/icons";
import PhotoDetails from "./PhotoDetails";
import AdminDeletePhotoButton from "./AdminDeletePhotoButton";
import { formatDateTime, formatFileSize } from "../../utils/format";
import type { AdminPhoto } from "../../services/types";

interface PhotoReviewDrawerProps {
  photo: AdminPhoto | null;
  open: boolean;
  onClose: () => void;
  /** Called after the photograph was deleted; the parent closes the drawer and refreshes its list. */
  onDeleted?: (photoId: string) => void;
}

/**
 * Admin photograph details + Delete. Used on the Photographs and contestant detail pages.
 * No Select / Reject / status here: screening decisions belong to the Process Admin.
 */
const PhotoReviewDrawer = ({ photo, open, onClose, onDeleted }: PhotoReviewDrawerProps) => (
  <Drawer
    open={open}
    onClose={onClose}
    title={<span className="drawer-title">Photograph details</span>}
    size={640}
    destroyOnHidden
    className="review-drawer"
    footer={
      photo && (
        <Flex gap={8} justify="flex-end" wrap>
          <span className="drawer-hint">Delete removes the photograph permanently; the contestant's registration is kept.</span>
          <AdminDeletePhotoButton photo={photo} variant="button" onDeleted={onDeleted ?? (() => onClose())} />
        </Flex>
      )
    }
  >
    {photo && (
      <Flex vertical gap={16}>
        {!photo.identityRevealed && (
          <Alert
            type="info"
            showIcon
            icon={<EyeInvisibleOutlined />}
            title="Blind judging — photographer details appear once all three juries have submitted."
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
                ]
              : [{ key: "file", label: "File size", children: formatFileSize(photo.fileSizeBytes) }]
          }
        />
      </Flex>
    )}
  </Drawer>
);

export default PhotoReviewDrawer;
