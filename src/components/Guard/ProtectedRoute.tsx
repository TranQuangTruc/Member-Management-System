import React from "react";
import { Navigate } from "react-router-dom";
import { usePermission } from "../../hooks/usePermission";

interface ProtectedRouteProps {
  permision?: string;
  anyPermisions?: string[];
  children: React.ReactElement;
}

// Chặn truy cập route nếu người dùng không sở hữu quyền tương ứng.
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  permision,
  anyPermisions,
  children,
}) => {
  const { hasPermission, hasAnyPermission } = usePermission();
  const isAllowed = permision
    ? hasPermission(permision)
    : anyPermisions
    ? hasAnyPermission(anyPermisions)
    : true;
  if (!isAllowed) {
    return <Navigate to="/403" replace />;
  }
  return children;
};

export default ProtectedRoute;
