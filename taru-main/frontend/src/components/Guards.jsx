import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { PageLoader } from './ui';

/** Blocks anonymous visitors; redirects to /login keeping the intended destination. */
export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="page">
        <PageLoader label="Checking your session…" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

/** Keeps signed-in users out of /login & /register. */
export function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <PageLoader label="Checking your session…" />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

/** Role-restricted route (moderation queue, admin panel). */
export function RoleGuard({ roles, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <PageLoader label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
