import { useCallback, useEffect } from "react";
import { App, Spin } from "antd";
import PageHeader from "../../components/common/PageHeader";
import MyPhotoGallery from "../../components/photo/MyPhotoGallery";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchMyPhotos } from "../../app/slices/photoSlice";
import { fetchUserDashboard } from "../../app/slices/profileSlice";
import { UPLOAD_RULES } from "../../constants/app";

const MyPhotosPage = () => {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((s) => s.photos);
  const dashboard = useAppSelector((s) => s.profile.dashboard);

  const load = useCallback(() => {
    dispatch(fetchMyPhotos()).unwrap().catch((e) => message.error(String(e)));
    dispatch(fetchUserDashboard()); // for submission window + limits
  }, [dispatch, message]);

  useEffect(load, [load]);

  return (
    <>
      <PageHeader
        title="My Photographs"
        subtitle={`Upload up to ${dashboard?.maxPhotos ?? UPLOAD_RULES.maxPhotosPerUser} photographs (${UPLOAD_RULES.minFileSizeMB}–${UPLOAD_RULES.maxFileSizeMB} MB each)`}
      />
      <Spin spinning={loading}>
        <MyPhotoGallery
          photos={items}
          maxPhotos={dashboard?.maxPhotos ?? UPLOAD_RULES.maxPhotosPerUser}
          submissionOpen={dashboard?.submissionOpen ?? false}
          onChanged={load}
        />
      </Spin>
    </>
  );
};

export default MyPhotosPage;
