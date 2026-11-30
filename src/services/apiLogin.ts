import { LoginApiResponse } from "../types/auth";
import { ApiError, AuthenticateService } from "./generated";
import { ApiStatusError, handleApiError } from "./apiHelper";

const loginApi = async (
  userEmail: string,
  password: string,
): Promise<LoginApiResponse | null> => {
  // Đăng nhập hệ thống qua AuthenticateService; phân biệt sai thông tin (401/400) và lỗi kết nối/5xx.
  try {
    const data: LoginApiResponse =
      await AuthenticateService.postApiAuthenticate({
        userEmail,
        password,
      });
    if (
      !data ||
      typeof data.token !== "string" ||
      !data.token.trim() ||
      (data.permisions != null &&
        (!Array.isArray(data.permisions) ||
          data.permisions.some((permission) => typeof permission !== "string")))
    ) {
      return null;
    }
    return data;
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 400)
    ) {
      throw new ApiStatusError(
        "Email hoặc mật khẩu không chính xác.",
        error.status,
      );
    }
    return handleApiError(error, "Đăng nhập thất bại.");
  }
};

export default loginApi;
