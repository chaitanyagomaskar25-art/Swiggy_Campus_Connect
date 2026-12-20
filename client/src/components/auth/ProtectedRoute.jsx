import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { SkeletonCard } from '../ui';

const ROLE_HOME = {
  STUDENT: '/',
  RUNNER: '/runner',
  ADMIN: '/admin',
};

export default function ProtectedRoute({ allowedRoles = null, children }) {
  const { user, initialized } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <SkeletonCard />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const normalizedRole = String(user.role || 'STUDENT').toUpperCase();
  if (allowedRoles && !allowedRoles.includes(normalizedRole)) {
    const target = ROLE_HOME[normalizedRole] || '/';
    if (target !== location.pathname) {
      return <Navigate to={target} replace />;
    }
  }

  return children;
}
