import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';

interface PrivateRouteProps {
  children: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" replace />;
  }
  
  if (user.status === 'PENDING') {
    return <Navigate to="/pending" replace />;
  }
  
  if (user.status === 'REJECTED' || user.status === 'BANNED') {
    return <Navigate to="/auth" replace />;
  }
  
  return <>{children}</>;
};

export default PrivateRoute;
