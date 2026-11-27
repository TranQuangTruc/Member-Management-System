import authApi, {
  getMyProfile,
  getProfile,
  requestPasswordReset,
  resetPassword,
  updateMyProfile,
  verifyResetCode,
} from "../apiAuth";
import loginApi from "../apiLogin";
import { ApiStatusError } from "../apiHelper";
import { createMockResponse } from "../../utils/testHelpers";
import { toast } from "../../utils/toast";

jest.mock("../../utils/toast", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe("Authenticate APIs (apiLogin & apiAuth)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  describe("loginApi", () => {
    test("trả về token và thông tin user khi đăng nhập thành công", async () => {
      global.fetch = jest.fn().mockResolvedValue(
        createMockResponse({
          body: {
            token: "jwt-123",
            fullName: "Admin",
            username: "admin@hca.org.vn",
            permisions: ["1.1"],
          },
          status: 200,
        }),
      );

      const res = await loginApi("admin@hca.org.vn", "abc123!");
      expect(res?.token).toBe("jwt-123");
      expect(localStorage.getItem("accessToken")).toBeNull();
    });

    test("ném ApiStatusError 401 khi sai thông tin đăng nhập", async () => {
      global.fetch = jest.fn().mockResolvedValue(
        createMockResponse({
          body: { message: "Sai mật khẩu" },
          status: 401,
        }),
      );

      await expect(loginApi("admin@hca.org.vn", "wrong")).rejects.toMatchObject({
        status: 401,
      });
    });

    test("ném ApiStatusError 500 khi máy chủ lỗi (không nuốt thành sai mật khẩu)", async () => {
      global.fetch = jest.fn().mockResolvedValue(
        createMockResponse({
          body: { message: "Internal Server Error" },
          status: 500,
        }),
      );

      await expect(loginApi("admin@hca.org.vn", "abc123!")).rejects.toBeInstanceOf(
        ApiStatusError,
      );
    });
  });

  describe("authApi (verify token)", () => {
    test("trả về null khi chưa có token trong storage", async () => {
      global.fetch = jest.fn();
      const res = await authApi();
      expect(res).toBeNull();
      expect(global.fetch).not.toHaveBeenCalled();
    });

    test("gọi GET /api/Authenticate/verify khi có token ở sessionStorage", async () => {
      sessionStorage.setItem("accessToken", "session-jwt");
      let calledUrl = "";
      global.fetch = jest.fn().mockImplementation((url: string) => {
        calledUrl = url;
        return Promise.resolve(
          createMockResponse({
            body: { valid: true, fullName: "Nguyễn A", permisions: ["1.1"] },
            status: 200,
          }),
        );
      });

      const res = await authApi();
      expect(calledUrl).toBe("/api/Authenticate/verify");
      expect(res?.fullName).toBe("Nguyễn A");
    });

    test("trả về null khi verify trả 401", async () => {
      localStorage.setItem("accessToken", "expired-jwt");
      global.fetch = jest
        .fn()
        .mockResolvedValue(createMockResponse({ body: {}, status: 401 }));

      const res = await authApi();
      expect(res).toBeNull();
    });
  });

  describe("getProfile, getMyProfile & updateMyProfile", () => {
    test("getProfile hỗ trợ AbortSignal và không toast lỗi khi bị hủy", async () => {
      const controller = new AbortController();
      global.fetch = jest.fn().mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(
              () =>
                resolve(
                  createMockResponse({
                    body: { memberCode: "DN01" },
                    status: 200,
                  }),
                ),
              50,
            );
          }),
      );

      const promise = getProfile("DN01", controller.signal);
      controller.abort();

      await expect(promise).rejects.toMatchObject({ name: "AbortError" });
      expect(toast.error).not.toHaveBeenCalled();
    });

    test("getMyProfile và updateMyProfile gọi đúng endpoint /api/Authenticate/me", async () => {
      localStorage.setItem("accessToken", "valid-jwt");
      const calls: Array<{ url: string; method: string }> = [];
      global.fetch = jest
        .fn()
        .mockImplementation((url: string, init?: RequestInit) => {
          calls.push({ url, method: init?.method ?? "GET" });
          return Promise.resolve(
            createMockResponse({
              body: {
                username: "admin@hca.org.vn",
                fullName: "Nguyễn Văn Mới",
                email: "admin@hca.org.vn",
                phone: "0901234567",
                roleName: "Admin",
                avatar: null,
              },
              status: 200,
            }),
          );
        });

      const loaded = await getMyProfile();
      expect(loaded.username).toBe("admin@hca.org.vn");

      const updated = await updateMyProfile({
        fullName: "Nguyễn Văn Mới",
        phone: "0901234567",
      });
      expect(updated.fullName).toBe("Nguyễn Văn Mới");
      expect(calls).toEqual([
        { url: "/api/Authenticate/me", method: "GET" },
        { url: "/api/Authenticate/me", method: "PUT" },
      ]);
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  describe("Forgot password flow", () => {
    test("gọi đủ 3 endpoint forgot-password, verify-reset-code, reset-password", async () => {
      const calls: string[] = [];
      global.fetch = jest.fn().mockImplementation((url: string) => {
        calls.push(url);
        return Promise.resolve(
          createMockResponse({ body: { success: true }, status: 200 }),
        );
      });

      await requestPasswordReset("admin@hca.org.vn");
      await verifyResetCode("admin@hca.org.vn", "123456");
      await resetPassword("admin@hca.org.vn", "123456", "NewPass123!");

      expect(calls).toEqual([
        "/api/Authenticate/forgot-password",
        "/api/Authenticate/verify-reset-code",
        "/api/Authenticate/reset-password",
      ]);
    });

    test("báo lỗi rõ khi email không tồn tại (404) hoặc OTP sai (400)", async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce(
          createMockResponse({ body: { message: "Not found" }, status: 404 }),
        )
        .mockResolvedValueOnce(
          createMockResponse({ body: { message: "Bad code" }, status: 400 }),
        );

      await expect(requestPasswordReset("missing@hca.org.vn")).rejects.toThrow(
        "Email không tồn tại trong hệ thống.",
      );
      await expect(verifyResetCode("admin@hca.org.vn", "000000")).rejects.toThrow(
        "Mã xác nhận không đúng.",
      );
    });
  });
});

