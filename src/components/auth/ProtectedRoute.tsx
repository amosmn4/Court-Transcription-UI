// src/components/auth/ProtectedRoute.tsx
import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import type { UserRole } from '../../utils/auth.utils';   // ⬅ change source
import { hasPermission } from '../../utils/auth.utils';
import { ROUTES } from '../../constants/routes.constants';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Alert } from '../common/Alert';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  requiredPermission?: string;
  fallbackPath?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  requiredPermission,
  fallbackPath = ROUTES.LOGIN,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Verifying access..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role as UserRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert
            type="error"
            title="Access Denied"
            message={`You don't have permission to access this page. Required roles: ${allowedRoles.join(', ')}`}
          />
          <div className="mt-4 text-center">
            <button onClick={() => window.history.back()} className="text-court-blue hover:text-blue-700 text-sm font-medium">
              ← Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (requiredPermission && !hasPermission(user.role as any, requiredPermission)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert
            type="error"
            title="Insufficient Permissions"
            message={`You don't have the required permission: ${requiredPermission}`}
          />
          <div className="mt-4 text-center">
            <button onClick={() => window.history.back()} className="text-court-blue hover:text-blue-700 text-sm font-medium">
              ← Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
