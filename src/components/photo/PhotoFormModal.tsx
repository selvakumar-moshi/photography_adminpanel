import { Modal } from "antd";
import PhotoForm from "./PhotoForm";
import { normalizeCountryName } from "../../utils/countries";
import type { Photo, PhotoFormValues } from "../../services/types";

interface PhotoFormModalProps {
  open: boolean;
  /** Pass a photo to edit it; omit to upload a new one. */
  photo?: Photo | null;
  submitting?: boolean;
  onSubmit: (values: PhotoFormValues) => Promise<unknown> | void;
  onClose: () => void;
}

const PhotoFormModal = ({ open, photo, submitting, onSubmit, onClose }: PhotoFormModalProps) => (
  <Modal
    open={open}
    title={photo ? "Edit Photograph" : "Upload Photograph"}
    footer={null}
    onCancel={onClose}
    destroyOnHidden
    centered
    width={760}
    className="form-modal"
  >
    <PhotoForm
      mode={photo ? "edit" : "create"}
      currentImageUrl={photo?.imageUrl}
      initialValues={
        photo
          ? {
              theme: photo.theme,
              title: photo.title,
              description: photo.description,
              country: normalizeCountryName(photo.country),
              location: photo.location,
              cameraModel: photo.cameraModel ?? undefined,
              hasAward: photo.hasAward,
              awardDetails: photo.awardDetails ?? undefined,
            }
          : undefined
      }
      submitting={submitting}
      onSubmit={onSubmit}
      onCancel={onClose}
    />
  </Modal>
);

export default PhotoFormModal;
