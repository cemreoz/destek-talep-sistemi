import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="route-loading">Yükleniyor…</div>;
  if (!user) return <Navigate to="/giris" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'Admin' ? '/admin/panel' : '/panel'} replace />;
  }
  return children;
}
