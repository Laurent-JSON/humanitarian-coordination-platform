import { useLocation, Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const RequireAuth = ({ allowedRoles }: { allowedRoles: number[] }) => {
  const { auth } = useAuth();
  const location = useLocation();

  const userRole = typeof auth === "object" && "role" in auth ? auth.role : null;
  const isAuthenticated = typeof auth === "object" && "accessToken" in auth;

  const isRoleAllowed = userRole !== null && allowedRoles.includes(userRole);

  return isRoleAllowed ? (
    <Outlet />
  ) : isAuthenticated ? (
    <Navigate to="/auth/unauthorized" state={{ from: location }} replace />
  ) : (
    <Navigate to="/auth/signin" state={{ from: location }} replace />
  );
};

export default RequireAuth;
