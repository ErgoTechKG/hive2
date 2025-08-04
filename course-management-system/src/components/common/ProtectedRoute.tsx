import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import type { UserRole } from '../../types/auth';
import { checkRouteAccess } from '../../utils/auth';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  permissions?: string[];
  requireAll?: boolean;
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  permissions,
  requireAll = false,
  redirectTo = '/login',
}) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <Spin size="large" tip="验证中..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const hasAccess = checkRouteAccess(
    user?.role,
    user?.permissions,
    allowedRoles,
    permissions,
    requireAll
  );

  if (!hasAccess) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;