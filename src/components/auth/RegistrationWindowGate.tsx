import type { ReactNode } from "react";
import { Button, Result } from "antd";
import { Link } from "react-router-dom";
import FullPageLoader from "../common/FullPageLoader";
import { ROUTES } from "../../constants/routes";
import { describeRegistrationPeriod, useRegistrationWindow } from "../../hooks/useRegistrationWindow";

/**
 * Shows the Registration page only within the registration period set in Admin → Settings; otherwise
 * "Registration has not started yet." / "Registration is now closed.". The backend refuses registration
 * outside the period as well, so this is for the message only.
 */
const RegistrationWindowGate = ({ children }: { children: ReactNode }) => {
  const { period, loading, isClosed } = useRegistrationWindow();

  if (loading) return <FullPageLoader />;
  if (period && isClosed)
    return (
      <Result
        status="info"
        title={period.message}
        subTitle={describeRegistrationPeriod(period)}
        extra={
          <Link to={ROUTES.login}>
            <Button type="primary">Back to sign in</Button>
          </Link>
        }
      />
    );
  return <>{children}</>;
};

export default RegistrationWindowGate;
