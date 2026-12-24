import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { FullSpinner } from './ui/Spinner';

interface GuardProps {
  children: React.ReactNode;
  roles?: UserRole[];
}

export function RequireAuth({ children, roles }: GuardProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullSpinner label="Authenticating…" />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
  }
  return <>{children}</>;
}
