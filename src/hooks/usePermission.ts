import { useAuth } from "../context/AuthContext";

// Cung cấp các hàm kiểm tra quyền theo mảng permisions.
export const usePermission = () => {
  const { user, isLoading } = useAuth();
  const permisions = user && Array.isArray(user.permisions) ? user.permisions : [];

  const bypassPermission =
    process.env.NODE_ENV === "development" &&
    process.env.REACT_APP_BYPASS_PERMISSION === "true";

  // Kiểm tra người dùng có một quyền cụ thể hay không.
  const hasPermission = (permId: string): boolean => {
    if (bypassPermission) return true;
    return permisions.includes(permId);
  };

  // Kiểm tra người dùng có ít nhất một trong các quyền được truyền vào.
  const hasAnyPermission = (targetIds: string[]): boolean => {
    if (bypassPermission) return true;
    return targetIds.some((id) => permisions.includes(id));
  };

  // Kiểm tra người dùng có toàn bộ các quyền được truyền vào.
  const hasAllPermissions = (targetIds: string[]): boolean => {
    if (bypassPermission) return true;
    return targetIds.every((id) => permisions.includes(id));
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    permisions,
    isLoading,
  };
};
