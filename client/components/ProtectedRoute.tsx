import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface Props {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: Props) => {

  const { isAuthenticated } = useAuth();

  // not logged in → go to login
  if (!isAuthenticated) {

    return <Navigate to="/login" replace />;

  }

  // logged in → show page
  return <>{children}</>;

};

export default ProtectedRoute;