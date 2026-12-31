import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import RouteLoader from './RouteLoader.jsx';

/**
 * Requires an authenticated admin. Signed-out visitors are sent to /login
 * (with a return path); signed-in non-admins are sent home.
 */
export default function AdminRoute({ children, redirectTo = '/' }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <RouteLoader label="Checking your credentials…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  return children ?? <Outlet />;
}
