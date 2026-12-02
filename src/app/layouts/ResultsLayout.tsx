import { useAppSelector } from "../hooks";
import { ValidatePermission } from "../../utils/validatePermission";
import AppLayout from "../../components/layout/AppLayout";
import PublicLayout from "../../components/layout/PublicLayout";

/** Results are public: inside the app shell when signed in, the public shell otherwise. */
const ResultsLayout = () => {
  const auth = useAppSelector((s) => s.auth);
  return ValidatePermission.isAuthenticated(auth) ? <AppLayout /> : <PublicLayout />;
};

export default ResultsLayout;
