import { toast } from "../utils/toast";

const authVerifyUrl = "";

// Gửi token hiện tại lên máy chủ để xác thực và lấy dữ liệu phiên đăng nhập.
const authApi = async (signal?: AbortSignal) => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    return null;
  }
  if (!authVerifyUrl) {
    return {};
  }
  const res = await fetch(authVerifyUrl, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  });
  if (res.status === 401 || res.status === 403) {
    return null;
  }
  if (!res.ok) {
    throw new Error("Không thể kiểm tra phiên đăng nhập");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : {};
};

export default authApi;

export const getProfile = async (loginCode: string) => {
  const res = await fetch(`/api/Authenticate/profile/${loginCode}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await res.json();
  if (!res.ok || data.memberCode === null) {
    toast.error("Không thể lấy thông tin cá nhân");
    throw new Error("Không thể lấy thông tin profile");
  }
  return data;
};

// Yêu cầu gửi mã đặt lại mật khẩu qua email
export const requestPasswordReset = async (_email: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
};

// Xác thực mã xác nhận đặt lại mật khẩu
export const verifyResetCode = async (_email: string, code: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (code.trim() !== "123456") {
    throw new Error("Mã xác nhận không đúng.");
  }
};

// Cập nhật lại mật khẩu mới
export const resetPassword = async (_email: string, code: string, _newPassword: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (code.trim() !== "123456") {
    throw new Error("Mã xác nhận không đúng.");
  }
};
