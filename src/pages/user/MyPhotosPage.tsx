import { useEffect } from "react";
import { App, Skeleton } from "antd";
import PageHeader from "../../components/common/PageHeader";
import MyPhotoGallery from "../../components/photo/MyPhotoGallery";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchUserDashboard } from "../../app/slices/profileSlice";
import { THEME_LIST_TEXT, UPLOAD_RULES } from "../../constants/app";
import { showApiError } from "../../utils/apiError";

const MyPhotosPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.photos.items);
  const loaded = useAppSelector((s) => s.photos.loaded);
  const maxPhotos = useAppSelector((s) => s.profile.dashboard?.maxPhotos ?? UPLOAD_RULES.maxPhotosPerUser);
  const submissionOpen = useAppSelector((s) => s.profile.dashboard?.submissionOpen ?? false);

  // One request: /dashboard returns the photos plus limits and the submission window.
  // Cached, so coming back from Overview shows the page instantly without a new call.
  // Upload / edit / delete update the list in the store, so no refetch is needed after them.
  useEffect(() => {
    dispatch(fetchUserDashboard()).unwrap().catch(showApiError(message));
  }, [dispatch, message]);

  return (
    <>
      <PageHeader
        eyebrow="Your entry"
        title="My photographs"
        subtitle={`Up to ${maxPhotos} photographs across ${THEME_LIST_TEXT} · JPG / JPEG, ${UPLOAD_RULES.minFileSizeMB}–${UPLOAD_RULES.maxFileSizeMB} MB each`}
      />
      {loaded ? (
        <MyPhotoGallery photos={items} maxPhotos={maxPhotos} submissionOpen={submissionOpen} />
      ) : (
        <Skeleton active paragraph={{ rows: 8 }} />
      )}
    </>
  );
};

export default MyPhotosPage;
