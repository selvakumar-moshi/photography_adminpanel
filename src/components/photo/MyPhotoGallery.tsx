import { useState } from "react";
import { App, Button, Col, Empty, Popconfirm, Row, Tag, Tooltip } from "antd";
import { DeleteOutlined, EditOutlined, LockOutlined, PlusOutlined } from "@ant-design/icons";
import PhotoCard from "./PhotoCard";
import PhotoFormModal from "./PhotoFormModal";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { deletePhoto, updatePhoto, uploadPhoto } from "../../app/slices/photoSlice";
import type { Photo, PhotoFormValues } from "../../services/types";

interface MyPhotoGalleryProps {
  photos: Photo[];
  maxPhotos: number;
  submissionOpen: boolean;
  /** Called after upload / edit / delete so the parent can refresh counts. */
  onChanged?: () => void;
}

/** Participant's photo grid with upload, edit and delete (used on Dashboard and My Photographs). */
const MyPhotoGallery = ({ photos, maxPhotos, submissionOpen, onChanged }: MyPhotoGalleryProps) => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.photos.saving);
  const [modal, setModal] = useState<{ open: boolean; photo: Photo | null }>({ open: false, photo: null });

  const canUpload = submissionOpen && photos.length < maxPhotos;

  const handleSubmit = async (values: PhotoFormValues) => {
    try {
      if (modal.photo) {
        await dispatch(updatePhoto({ id: modal.photo.id, values })).unwrap();
        message.success("Photo updated");
      } else {
        await dispatch(uploadPhoto(values)).unwrap();
        message.success("Photo uploaded");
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
      message.success("Photo deleted");
      onChanged?.();
    } catch (err) {
      message.error(String(err));
    }
  };

  return (
    <>
      <Tooltip title={!submissionOpen ? "Submission period is closed" : !canUpload ? `Maximum ${maxPhotos} photographs` : undefined}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          disabled={!canUpload}
          onClick={() => setModal({ open: true, photo: null })}
          style={{ marginBottom: 16 }}
        >
          Upload Photo ({photos.length}/{maxPhotos})
        </Button>
      </Tooltip>

      {photos.length === 0 ? (
        <Empty description="No photographs uploaded yet" />
      ) : (
        <Row gutter={[16, 16]}>
          {photos.map((photo) => (
            <Col key={photo.id} xs={24} sm={12} lg={8} xl={6}>
              <PhotoCard
                photo={photo}
                tags={!photo.isEditable ? <Tag icon={<LockOutlined />}>Locked</Tag> : undefined}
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
                    description={photos.length <= 1 ? "At least one photograph is required." : undefined}
                    okButtonProps={{ danger: true, disabled: photos.length <= 1 }}
                    onConfirm={() => handleDelete(photo)}
                    disabled={!photo.isEditable}
                  >
                    <Button type="text" danger icon={<DeleteOutlined />} disabled={!photo.isEditable || photos.length <= 1}>
                      Delete
                    </Button>
                  </Popconfirm>,
                ]}
              />
            </Col>
          ))}
        </Row>
      )}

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
