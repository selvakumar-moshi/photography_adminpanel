import { Button, Result } from "antd";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { homePathFor } from "../../utils/navigation";

const NotFoundPage = () => {
  const navigate = useNavigate();
  const { user, requiresInitialPhotoUpload } = useAppSelector((s) => s.auth);
  return (
    <Result
      status="404"
      title="Page not found"
      extra={<Button type="primary" onClick={() => navigate(homePathFor(user, requiresInitialPhotoUpload))}>Go Home</Button>}
    />
  );
};

export default NotFoundPage;
