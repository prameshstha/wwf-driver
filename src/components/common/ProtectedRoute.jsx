// Renders the child route only when authenticated, otherwise redirects to /login
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export function ProtectedRoute() {
  const { token } = useSelector((s) => s.authStore || {});
  const location = useLocation();
  if (!token) {
    // preserve where the user was trying to go
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}
export function PublicRoute() {
  const { token } = useSelector((s) => s.authStore || {});
  if (token) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
