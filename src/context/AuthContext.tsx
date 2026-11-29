import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AuthContextType,
  CurrentUser,
  LoginApiResponse,
} from "../types/auth";
import authApi, { getStoredToken } from "../services/apiAuth";
import { isAbortError } from "../services/apiHelper";
import { clearCategoryCache } from "../services/categoryCache";

// Chọn storage chứa token đang dùng.
const getActiveStorage = (): Storage =>
  localStorage.getItem("accessToken") ? localStorage : sessionStorage;

// Chỉ chấp nhận danh sách mã quyền dạng chuỗi.
const isPermissionList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((permission) => typeof permission === "string");

// Kiểm tra dữ liệu user trước khi đưa vào Context hoặc cache.
const isCurrentUser = (value: unknown): value is CurrentUser => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.fullName === "string" && isPermissionList(record.permisions) &&
    (record.username === undefined || typeof record.username === "string") &&
    (record.roleName === undefined || typeof record.roleName === "string") &&
    (record.avatar === undefined || record.avatar === null || typeof record.avatar === "string");
};

// Chỉ đọc user từ storage chứa token đang được sử dụng.
const getSavedUser = (): CurrentUser | null => {
  const storage = getActiveStorage();
  const savedUser = storage.getItem("currentUser");
  if (!savedUser) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(savedUser);
    if (isCurrentUser(parsed)) return parsed;
  } catch {
    // JSON hỏng được xóa cùng dữ liệu không đúng cấu trúc bên dưới.
  }
  storage.removeItem("currentUser");
  return null;
};

// Xóa token, user cache và danh mục của phiên đăng nhập.
const clearAuthSession = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("currentUser");
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("currentUser");
  clearCategoryCache();
};

// Cache user không được làm mất dữ liệu đã xác thực khi storage hết quota.
const saveUser = (user: CurrentUser) => {
  const storage = getActiveStorage();
  try {
    storage.setItem("currentUser", JSON.stringify(user));
  } catch (error) {
    storage.removeItem("currentUser");
    console.error("Không thể lưu thông tin phiên đăng nhập:", error);
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider quản lý phiên đăng nhập và chờ xác thực token xong trước khi vào trang.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const sessionToken = getStoredToken();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(sessionToken),
  );
  const verifyController = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    verifyController.current = controller;
    let isMounted = true;
    // Xác thực lại token với máy chủ trước khi cấp quyền hiển thị giao diện.
    const verifyToken = async () => {
      const token = getStoredToken();
      if (!token) {
        clearAuthSession();
        if (isMounted) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }
      try {
        const authData = await authApi(controller.signal);
        if (!isMounted || controller.signal.aborted || getStoredToken() !== token) {
          return;
        }
        if (!authData) {
          clearAuthSession();
          if (isMounted) {
            setUser(null);
          }
          return;
        }
        if (authData.permisions != null && !isPermissionList(authData.permisions)) {
          clearAuthSession();
          if (isMounted) setUser(null);
          return;
        }
        if (isPermissionList(authData.permisions)) {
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
          if (!isCurrentUser(updatedUser)) {
            clearAuthSession();
            if (isMounted) setUser(null);
            return;
          }
          saveUser(updatedUser);
          if (isMounted) {
            setUser(updatedUser);
          }
          return;
        }
        const savedUser = getSavedUser();
        if (!savedUser) {
          clearAuthSession();
        }
        if (isMounted) {
          setUser(savedUser);
        }
      } catch (error) {
        if (!isMounted || controller.signal.aborted || isAbortError(error) || getStoredToken() !== token) {
          return;
        }
        console.error("Không thể xác thực token:", error);
        const savedUser = getSavedUser();
        if (!savedUser) clearAuthSession();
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
      if (verifyController.current === controller) verifyController.current = null;
    };
  }, []);

  // Lưu thông tin phiên đăng nhập và quyền hạn theo lựa chọn "Ghi nhớ mật khẩu".
  const login = (authData: LoginApiResponse, remember = true) => {
    const { token, fullName, username, roleName, avatar, permisions } =
      authData;
    if (typeof token !== "string" || !token.trim()) {
      throw new Error("Thông tin đăng nhập không hợp lệ.");
    }
    const newUser: CurrentUser = {
      fullName: fullName || "Người dùng",
      ...(username ? { username } : {}),
      ...(roleName ? { roleName } : {}),
      ...(avatar !== undefined ? { avatar } : {}),
      permisions: isPermissionList(permisions) ? permisions : [],
    };
    if (!isCurrentUser(newUser)) {
      throw new Error("Thông tin đăng nhập không hợp lệ.");
    }
    verifyController.current?.abort();
    setUser(null);
    setIsLoading(false);
    clearAuthSession();
    const targetStorage = remember ? localStorage : sessionStorage;
    targetStorage.setItem("accessToken", token);
    saveUser(newUser);
    setUser(newUser);
  };

  // Cập nhật Profile trong đúng phiên token; bỏ callback hoặc patch đã cũ.
  const updateUser = useCallback((partial: Partial<CurrentUser>) => {
    setUser((current) => {
      if (!current || !sessionToken || getStoredToken() !== sessionToken) return current;
      const next = { ...current, ...partial };
      saveUser(next);
      return next;
    });
  }, [sessionToken]);

  // Xóa dữ liệu phiên đăng nhập, cache danh mục và đăng xuất người dùng.
  const logout = () => {
    verifyController.current?.abort();
    setUser(null);
    setIsLoading(false);
    clearAuthSession();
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
