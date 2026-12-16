import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { ValidatePermission } from "../../utils/validatePermission";

const NotFoundPage = () => {
  const navigate = useNavigate();
  const auth = useAppSelector((s) => s.auth);
  return (
    <div className="not-found">
      <div className="not-found-code">404</div>
      <h1>Out of frame</h1>
      <p>The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.</p>
      <Button type="primary" size="large" onClick={() => navigate(ValidatePermission.getPostLoginLandingPath(auth))}>
        Back to safety
      </Button>
    </div>
  );
};

export default NotFoundPage;
