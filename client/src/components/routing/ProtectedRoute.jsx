import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import RouteLoader from './RouteLoader.jsx';

/**
 * Requires an authenticated session. Works both as a layout route
 * (<Route element={<ProtectedRoute />}> … </Route>) and as a wrapper
 * (<ProtectedRoute><Account /></ProtectedRoute>).
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <RouteLoader />;
  }

  if (!isAuthenticated) {
    // Remember where the guest was heading so login can return them there.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children ?? <Outlet />;
}
