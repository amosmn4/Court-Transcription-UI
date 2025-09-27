// src/components/auth/PermissionBasedComponent.tsx
import React, { ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { hasPermission } from '../../utils/auth.utils';

interface PermissionBasedComponentProps {
  children: ReactNode;
  requiredPermission: string;
  fallback?: ReactNode;
}

export const PermissionBasedComponent: React.FC<PermissionBasedComponentProps> = ({
  children,
  requiredPermission,
  fallback = null,
}) => {
  const { user } = useAuth();

  if (!user || !hasPermission(user.role as any, requiredPermission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
