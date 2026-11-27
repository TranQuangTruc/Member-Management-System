import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  AuthContextType,
  CurrentUser,
  LoginApiResponse,
} from "../types/auth";
import authApi, { getStoredToken } from "../services/apiAuth";
import { clearCategoryCache } from "../services/categoryCache";

const getActiveStorage = (): Storage =>
  localStorage.getItem("accessToken") ? localStorage : sessionStorage;

// Đọc thông tin người dùng đã lưu trong localStorage hoặc sessionStorage.
const getSavedUser = (): CurrentUser | null => {
  const savedUser =
    localStorage.getItem("currentUser") ||
    sessionStorage.getItem("currentUser");
  if (!savedUser) {
    return null;
  }
  try {
    return JSON.parse(savedUser) as CurrentUser;
  } catch {
    localStorage.removeItem("currentUser");
    sessionStorage.removeItem("currentUser");
    return null;
  }
};

// Xóa toàn bộ dữ liệu phiên đăng nhập khỏi cả localStorage và sessionStorage.
const clearAuthStorage = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("currentUser");
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("currentUser");
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider quản lý phiên đăng nhập và chờ xác thực token xong trước khi vào trang.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  );

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    // Xác thực lại token với máy chủ trước khi cấp quyền hiển thị giao diện.
    const verifyToken = async () => {
      const token = getStoredToken();
      if (!token) {
        clearAuthStorage();
        if (isMounted) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }
      try {
        const authData = await authApi(controller.signal);
        if (getStoredToken() !== token) {
          return;
        }
        if (!authData) {
          clearAuthStorage();
          if (isMounted) {
            setUser(null);
          }
          return;
        }
        if (Array.isArray(authData.permisions)) {
          const savedUser = getSavedUser();
          const updatedUser: CurrentUser = {
            fullName:
              authData.fullName || savedUser?.fullName || "Người dùng",
            username: authData.username || savedUser?.username,
            roleName: authData.roleName || savedUser?.roleName,
            avatar:
              authData.avatar !== undefined
                ? authData.avatar
                : savedUser?.avatar,
            permisions: authData.permisions,
          };
          getActiveStorage().setItem(
            "currentUser",
            JSON.stringify(updatedUser),
          );
          if (isMounted) {
            setUser(updatedUser);
          }
          return;
        }
        const savedUser = getSavedUser();
        if (!savedUser) {
          clearAuthStorage();
        }
        if (isMounted) {
          setUser(savedUser);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        console.error("Không thể xác thực token:", error);
        if (getStoredToken() !== token) {
          return;
        }
        const savedUser = getSavedUser();
        if (isMounted) {
          setUser(savedUser);
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };
    verifyToken();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  // Lưu thông tin phiên đăng nhập và quyền hạn theo lựa chọn "Ghi nhớ mật khẩu".
  const login = (authData: LoginApiResponse, remember = true) => {
    const { token, fullName, username, roleName, avatar, permisions } =
      authData;
    const newUser: CurrentUser = {
      fullName: fullName || "Người dùng",
      ...(username ? { username } : {}),
      ...(roleName ? { roleName } : {}),
      ...(avatar !== undefined ? { avatar } : {}),
      permisions: permisions || [],
    };
    clearAuthStorage();
    const targetStorage = remember ? localStorage : sessionStorage;
    targetStorage.setItem("accessToken", token);
    targetStorage.setItem("currentUser", JSON.stringify(newUser));
    setUser(newUser);
    setIsLoading(false);
  };

  // Cập nhật một phần thông tin người dùng hiện tại (sau khi chỉnh sửa Profile).
  const updateUser = (partial: Partial<CurrentUser>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...partial };
      getActiveStorage().setItem("currentUser", JSON.stringify(next));
      return next;
    });
  };

  // Xóa dữ liệu phiên đăng nhập, cache danh mục và đăng xuất người dùng.
  const logout = () => {
    clearAuthStorage();
    clearCategoryCache();
    setUser(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook truy cập thông tin phiên đăng nhập.
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return context;
};
