import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import type { UserRole } from "../core/domain/user.types";
import { useAuth } from "../hooks/useAuth";

interface RoleGuardProps {
  allowedRoles?: UserRole[];
  children?: ReactNode;
  fallbackPath?: string;
  requireAuth?: boolean;
}

export const RoleGuard = ({
  allowedRoles,
  children,
  fallbackPath = "/dashboard",
  requireAuth = true,
}: RoleGuardProps) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles?.length && user) {
    const userRole = user.role.toUpperCase() as UserRole;
    const normalizedAllowedRoles = allowedRoles.map(
      (role) => role.toUpperCase() as UserRole,
    );

    if (!normalizedAllowedRoles.includes(userRole)) {
      return <Navigate to={fallbackPath} replace />;
    }
  }

  return children ? <>{children}</> : <Outlet />;
};
