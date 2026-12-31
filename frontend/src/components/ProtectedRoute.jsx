import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProtectedRoute({ children, role }) {
  const { user, authLoading } = useApp();
  const loc = useLocation();
  if (authLoading) return <div style={{ minHeight: '100vh' }} aria-busy="true" />;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/app" replace />;
  return children;
}
