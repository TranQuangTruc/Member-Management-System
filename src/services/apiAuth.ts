import type { VerifyAuthResponse } from "../types/auth";
import { toast } from "../utils/toast";
import {
  ApiStatusError,
  handleApiError,
  isAbortError,
  showApiErrorToast,
  withSignal,
} from "./apiHelper";
import { ApiError, AuthenticateService, OpenAPI } from "./generated";
import { request as __request } from "./generated/core/request";

export type MyProfileData = {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  roleName: string;
  avatar: string | null;
};

export type UpdateMyProfilePayload = {
  fullName: string;
  phone: string;
  newPassword?: string;
  avatarImage?: File;
};

export const getStoredToken = (): string =>
  localStorage.getItem("accessToken") ||
  sessionStorage.getItem("accessToken") ||
  "";

const authApi = async (
  signal?: AbortSignal,
): Promise<VerifyAuthResponse | null> => {
  // Gửi token hiện tại lên máy chủ để xác thực và lấy dữ liệu phiên đăng nhập (dùng MSW khi BE chưa mở endpoint).
  const token = getStoredToken();
  if (!token) {
    return null;
  }
  try {
    const promise = __request<VerifyAuthResponse>(OpenAPI, {
      method: "GET",
      url: "/api/Authenticate/verify",
    });
    const data = await withSignal(promise, signal);
    if (!data || typeof data !== "object" || Array.isArray(data) || data.valid === false) {
      return null;
    }
    return data;
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      return null;
    }
    return handleApiError(error, "Không thể kiểm tra phiên đăng nhập");
  }
};

export default authApi;

export const getProfile = async (
  loginCode: string,
  signal?: AbortSignal,
) => {
  // Lấy thông tin hồ sơ tài khoản qua AuthenticateService với AbortSignal.
  try {
    const data = await withSignal(
      AuthenticateService.getApiAuthenticateProfile(loginCode),
      signal,
    );
    if (!data || typeof data !== "object" || Array.isArray(data) || data.memberCode === null) {
      throw new Error("Không thể lấy thông tin profile");
    }
    return data;
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    toast.error("Không thể lấy thông tin cá nhân");
    throw new Error("Không thể lấy thông tin profile");
  }
};

export const getMyProfile = async (
  signal?: AbortSignal,
): Promise<MyProfileData> => {
  // Lấy thông tin hồ sơ của tài khoản đang đăng nhập (dùng MSW khi BE chưa mở endpoint).
  try {
    const promise = __request<any>(OpenAPI, {
      method: "GET",
      url: "/api/Authenticate/me",
    });
    const data = await withSignal(promise, signal);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Phản hồi hồ sơ cá nhân không hợp lệ.");
    }
    return {
      username: data?.username ?? data?.userName ?? "",
      fullName: data?.fullName ?? data?.name ?? "",
      email: data?.email ?? data?.username ?? data?.userName ?? "",
      phone: data?.phone ?? "",
      roleName: data?.roleName ?? data?.role ?? "",
      avatar: data?.avatar ?? null,
    };
  } catch (error) {
    return handleApiError(error, "Không thể tải hồ sơ cá nhân");
  }
};

export const updateMyProfile = async (
  payload: UpdateMyProfilePayload,
): Promise<MyProfileData> => {
  // Cập nhật thông tin hồ sơ & mật khẩu mới của tài khoản đang đăng nhập (dùng MSW khi BE chưa mở endpoint).
  const formData: Record<string, unknown> = {
    FullName: payload.fullName,
    Phone: payload.phone,
  };
  if (payload.newPassword) {
    formData.NewPassword = payload.newPassword;
  }
  if (payload.avatarImage) {
    formData.AvatarImage = payload.avatarImage;
  }

  try {
    const data = await __request<any>(OpenAPI, {
      method: "PUT",
      url: "/api/Authenticate/me",
      formData,
      mediaType: "multipart/form-data",
    });
    toast.success("Cập nhật hồ sơ cá nhân thành công");
    return {
      username: data?.username ?? data?.userName ?? "",
      fullName: data?.fullName ?? payload.fullName,
      email: data?.email ?? data?.username ?? data?.userName ?? "",
      phone: data?.phone ?? payload.phone,
      roleName: data?.roleName ?? "",
      avatar: data?.avatar ?? null,
    };
  } catch (error) {
    showApiErrorToast(toast.error, error, "Cập nhật hồ sơ cá nhân thất bại");
    return handleApiError(error, "Cập nhật hồ sơ cá nhân thất bại");
  }
};

export const requestPasswordReset = async (email: string): Promise<void> => {
  // Gửi yêu cầu cấp mã xác nhận đặt lại mật khẩu qua API (dùng MSW khi BE chưa mở endpoint).
  try {
    await __request(OpenAPI, {
      method: "POST",
      url: "/api/Authenticate/forgot-password",
      body: { email: email.trim() },
      mediaType: "application/json",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw new ApiStatusError("Email không tồn tại trong hệ thống.", 404);
    }
    return handleApiError(error, "Không thể gửi mã xác nhận.");
  }
};

export const verifyResetCode = async (
  email: string,
  code: string,
): Promise<void> => {
  // Xác thực mã OTP đặt lại mật khẩu qua API (dùng MSW khi BE chưa mở endpoint).
  try {
    await __request(OpenAPI, {
      method: "POST",
      url: "/api/Authenticate/verify-reset-code",
      body: { email: email.trim(), code: code.trim() },
      mediaType: "application/json",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) {
      throw new ApiStatusError("Mã xác nhận không đúng.", 400);
    }
    return handleApiError(error, "Không thể xác thực mã xác nhận.");
  }
};

export const resetPassword = async (
  email: string,
  code: string,
  newPassword: string,
): Promise<void> => {
  // Đặt lại mật khẩu mới qua API (dùng MSW khi BE chưa mở endpoint).
  try {
    await __request(OpenAPI, {
      method: "POST",
      url: "/api/Authenticate/reset-password",
      body: {
        email: email.trim(),
        code: code.trim(),
        newPassword,
      },
      mediaType: "application/json",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) {
      throw new ApiStatusError("Mã xác nhận không đúng.", 400);
    }
    return handleApiError(error, "Đặt lại mật khẩu thất bại.");
  }
};
