import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { selectIsAdmin, selectIsAuthenticated, useAuthStore } from '@/stores/authStore';

/**
 * Wraps routes that need a signed-in user. Visitors are sent to the login
 * page, which brings them back to where they were going afterwards.
 */
export function RequireAuth() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/**
 * Wraps the admin routes (inside RequireAuth). A customer who opens an admin
 * URL is redirected to the store. The API enforces the same rule on its side:
 * this guard is only about showing the right screens.
 */
export function RequireAdmin() {
  const isAdmin = useAuthStore(selectIsAdmin);

  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

/** Wraps login and register: someone already signed in has no business there. */
export function GuestOnly() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (isAuthenticated) return <Navigate to={location.state?.from ?? '/'} replace />;
  return <Outlet />;
}
