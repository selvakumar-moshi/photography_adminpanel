import { useState } from "react";
import { App, Button, Col, Popconfirm, Progress, Row, Tooltip } from "antd";
import { CameraOutlined, DeleteOutlined, EditOutlined, LockOutlined, PlusOutlined } from "@ant-design/icons";
import PhotoCard from "./PhotoCard";
import PhotoFormModal from "./PhotoFormModal";
import { Pill } from "../common/Tags";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { deletePhoto, updatePhoto, uploadPhoto } from "../../app/slices/photoSlice";
import { UPLOAD_RULES } from "../../constants/app";
import type { Photo, PhotoFormValues } from "../../services/types";

interface MyPhotoGalleryProps {
  photos: Photo[];
  maxPhotos: number;
  /** New photographs can be uploaded (registration period open). Edit/delete follow each photo's isEditable. */
  uploadOpen: boolean;
  /** Called after upload / edit / delete so the parent can refresh counts. */
  onChanged?: () => void;
}

/** Participant's portfolio grid: capacity bar, "add photograph" tile, edit / delete per photo. */
const MyPhotoGallery = ({ photos, maxPhotos, uploadOpen, onChanged }: MyPhotoGalleryProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.photos.saving);
  const [modal, setModal] = useState<{ open: boolean; photo: Photo | null }>({ open: false, photo: null });

  // Recomputed from the store after every upload/delete: photos.length is updated by the photo slice.
  const canUpload = uploadOpen && photos.length < maxPhotos;
  const blockedReason = !uploadOpen
    ? "The registration period is closed, so new photographs can no longer be uploaded"
    : `You have reached the maximum of ${maxPhotos} photographs`;

  const handleSubmit = async (values: PhotoFormValues) => {
    try {
      if (modal.photo) {
        await dispatch(updatePhoto({ id: modal.photo.id, values })).unwrap();
        message.success("Photograph updated");
      } else {
        await dispatch(uploadPhoto(values)).unwrap();
        message.success("Photograph uploaded");
      }
      setModal({ open: false, photo: null });
      onChanged?.();
    } catch (err) {
      message.error(String(err));
    }
  };

  const handleDelete = async (photo: Photo) => {
    try {
      await dispatch(deletePhoto(photo.id)).unwrap();
      message.success("Photograph deleted");
      onChanged?.();
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <div className="capacity-bar">
        <div>
          <div className="capacity-label">Portfolio</div>
          <div className="capacity-value">
            {photos.length} <span>of {maxPhotos} photographs</span>
          </div>
        </div>
        <Progress
          percent={Math.round((photos.length / maxPhotos) * 100)}
          showInfo={false}
          size="small"
          className="capacity-progress"
        />
        <Tooltip title={canUpload ? undefined : blockedReason}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            disabled={!canUpload}
            loading={saving && modal.open && !modal.photo}
            onClick={() => setModal({ open: true, photo: null })}
          >
            Upload photograph
          </Button>
        </Tooltip>
      </div>

      <Row gutter={[20, 20]}>
        {photos.map((photo) => (
          <Col key={photo.id} xs={24} sm={12} lg={8} xxl={6}>
            <PhotoCard
              // The contestant sees their own title only; the generated image name (entry code) stays internal.
              photo={{ ...photo, entryCode: null }}
              badge={!photo.isEditable ? <Pill color="#0e0e10" variant="glass" icon={<LockOutlined />}>Locked</Pill> : undefined}
              actions={[
                <Button
                  key="edit"
                  type="text"
                  icon={<EditOutlined />}
                  disabled={!photo.isEditable}
                  onClick={() => setModal({ open: true, photo })}
                >
                  Edit
                </Button>,
                <Popconfirm
                  key="delete"
                  title="Delete this photograph?"
                  description="This removes the image from your entry."
                  okText="Delete"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => handleDelete(photo)}
                  disabled={!photo.isEditable || photos.length <= 1}
                >
                  <Tooltip title={photos.length <= 1 ? "At least one photograph is required" : undefined}>
                    <Button type="text" danger icon={<DeleteOutlined />} disabled={!photo.isEditable || photos.length <= 1}>
                      Delete
                    </Button>
                  </Tooltip>
                </Popconfirm>,
              ]}
            />
          </Col>
        ))}

        {canUpload && (
          <Col xs={24} sm={12} lg={8} xxl={6}>
            <button type="button" className="upload-tile" onClick={() => setModal({ open: true, photo: null })}>
              <span className="upload-tile-icon">
                <CameraOutlined />
              </span>
              <span className="upload-tile-title">Add a photograph</span>
              <span className="upload-tile-hint">
                {maxPhotos - photos.length} slot{maxPhotos - photos.length === 1 ? "" : "s"} left · JPG / JPEG ·{UPLOAD_RULES.minFileSizeMB}–
                {UPLOAD_RULES.maxFileSizeMB} MB
              </span>
            </button>
          </Col>
        )}
      </Row>

      <PhotoFormModal
        open={modal.open}
        photo={modal.photo}
        submitting={saving}
        onSubmit={handleSubmit}
        onClose={() => setModal({ open: false, photo: null })}
      />
    </>
  );
};

export default MyPhotoGallery;
