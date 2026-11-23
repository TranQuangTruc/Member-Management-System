import { LoginApiResponse } from "../types/auth";
import { AuthenticateService } from "./generated";

const loginApi = async (userEmail: string, password: string) => {
  // Đăng nhập hệ thống qua AuthenticateService
  try {
    const data: LoginApiResponse =
      await AuthenticateService.postApiAuthenticate({
        userEmail,
        password,
      });
    if (data?.token) {
      localStorage.setItem("accessToken", data.token);
    }
    return data;
  } catch (error) {
    return null;
  }
};

export default loginApi;
