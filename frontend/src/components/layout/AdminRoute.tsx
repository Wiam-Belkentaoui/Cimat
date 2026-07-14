import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';

interface AdminRouteProps {
  children: React.ReactNode;
}

const ADMIN_ROLES = ['ADMIN', 'SECURITY_GUARD', 'LOGISTICS_SUPERVISOR', 'MAINTENANCE_ENGINEER'];

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" replace />;
  }
  
  if (!ADMIN_ROLES.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

export default AdminRoute;
