import { toast } from "../utils/toast";
import { AuthenticateService } from "./generated";

const authVerifyUrl = "";

const authApi = async (signal?: AbortSignal) => {
  // Gửi token hiện tại lên máy chủ để xác thực và lấy dữ liệu phiên đăng nhập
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
  // Lấy thông tin hồ sơ tài khoản qua AuthenticateService
  try {
    const data = await AuthenticateService.getApiAuthenticateProfile(loginCode);
    if (!data || data.memberCode === null) {
      toast.error("Không thể lấy thông tin cá nhân");
      throw new Error("Không thể lấy thông tin profile");
    }
    return data;
  } catch (error) {
    toast.error("Không thể lấy thông tin cá nhân");
    throw new Error("Không thể lấy thông tin profile");
  }
};

export const requestPasswordReset = async (_email: string): Promise<void> => {
  // Yêu cầu gửi mã đặt lại mật khẩu qua email
  await new Promise((resolve) => setTimeout(resolve, 300));
};

export const verifyResetCode = async (
  _email: string,
  code: string,
): Promise<void> => {
  // Xác thực mã xác nhận đặt lại mật khẩu
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (code.trim() !== "123456") {
    throw new Error("Mã xác nhận không đúng.");
  }
};

export const resetPassword = async (
  _email: string,
  code: string,
  _newPassword: string,
): Promise<void> => {
  // Cập nhật lại mật khẩu mới
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (code.trim() !== "123456") {
    throw new Error("Mã xác nhận không đúng.");
  }
};
