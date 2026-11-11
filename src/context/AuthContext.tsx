import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { AuthContextType, CurrentUser, LoginApiResponse } from "../types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Khôi phục thông tin người dùng từ localStorage khi tải lại trang.
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("currentUser");
      }
    }
    setIsLoading(false);
  }, []);
  // Xử lý lưu thông tin người dùng và danh sách quyền khi đăng nhập.
  const login = (authData: LoginApiResponse) => {
    const { token, fullName, permisions } = authData;
    const newUser: CurrentUser = {
      fullName: fullName || "Người dùng",
      permisions: permisions || [],
    };
    localStorage.setItem("accessToken", token);
    localStorage.setItem("currentUser", JSON.stringify(newUser));
    setUser(newUser);
  };

  // Đăng xuất và xóa dữ liệu phiên làm việc khỏi bộ nhớ.
  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
    setUser(null);
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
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
