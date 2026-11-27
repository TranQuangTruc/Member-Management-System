import {
  addAdminAccount,
  deleteAdminAccount,
  getListAdminAccount,
  updateAdminAccount,
} from "../apiAdminAccount";
import { deleteRole, getRole, postRole, putRole } from "../apiRole";
import { createMockResponse } from "../../utils/testHelpers";
import { toast } from "../../utils/toast";
import {
  validateAdminAccount,
  validateAdminAccountField,
} from "../../utils/validate/validateAdminAccount";

jest.mock("../../utils/toast", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe("Quản lý người dùng - API & Validation", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  describe("validateAdminAccount (tách riêng Tên đăng nhập loginCode & Email)", () => {
    test("cho phép username dạng loginCode và bắt buộc nhập đúng định dạng email riêng", () => {
      const emptyErrors = validateAdminAccount(
        {
          username: "",
          fullName: "Nguyễn Văn A",
          email: "",
          phone: "0901234567",
          password: "Password123!",
          confirmPassword: "Password123!",
          roleId: "1",
          status: "active",
        },
        true,
      );
      expect(emptyErrors.username).toBe("Vui lòng nhập tên đăng nhập.");
      expect(emptyErrors.email).toBe("Vui lòng nhập email người dùng.");

      const invalidEmail = validateAdminAccountField(
        "email",
        "khong-phai-email",
        {
          username: "AD001",
          fullName: "",
          email: "khong-phai-email",
          phone: "",
          password: "",
          confirmPassword: "",
          roleId: "",
          status: "",
        },
        true,
      );
      expect(invalidEmail).toBeTruthy();

      const validErrors = validateAdminAccount(
        {
          username: "AD001",
          fullName: "Nguyễn Văn A",
          email: "admin@hca.org.vn",
          phone: "0901234567",
          password: "Password123!",
          confirmPassword: "Password123!",
          roleId: "1",
          status: "active",
        },
        true,
      );
      expect(validErrors).toEqual({});
    });
  });

  describe("apiAdminAccount", () => {
    test("getListAdminAccount trả về danh sách đã chuẩn hóa", async () => {
      global.fetch = jest.fn().mockResolvedValue(
        createMockResponse({
          body: [
            {
              username: "admin@hca.org.vn",
              fullName: "Admin",
              phone: "0901234567",
              role: 1,
              isActive: true,
              lastAccess: null,
              avatar: null,
            },
          ],
          status: 200,
        }),
      );

      const list = await getListAdminAccount();
      expect(list).toHaveLength(1);
      expect(list[0].username).toBe("admin@hca.org.vn");
    });

    test("addAdminAccount gửi POST và báo lỗi trùng tài khoản 1 lần", async () => {
      global.fetch = jest.fn().mockResolvedValue(
        createMockResponse({
          body: { username: null },
          status: 200,
        }),
      );

      await expect(
        addAdminAccount({
          username: "dup@hca.org.vn",
          password: "Password123!",
          fullName: "Test",
          phone: "0901234567",
          roleId: 1,
          isActive: true,
        }),
      ).rejects.toThrow("Tài khoản đã tồn tại.");
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

    test("updateAdminAccount gọi PUT /api/AdminAccount/:username", async () => {
      let calledUrl = "";
      let calledMethod = "";
      global.fetch = jest
        .fn()
        .mockImplementation((url: string, init?: RequestInit) => {
          calledUrl = url;
          calledMethod = init?.method ?? "";
          return Promise.resolve(
            createMockResponse({
              body: {
                username: "admin@hca.org.vn",
                fullName: "Tên Mới",
                phone: "0909999999",
                role: 2,
                isActive: false,
                lastAccess: null,
                avatar: null,
              },
              status: 200,
            }),
          );
        });

      const updated = await updateAdminAccount("admin@hca.org.vn", {
        fullName: "Tên Mới",
        phone: "0909999999",
        roleId: 2,
        isActive: false,
      });

      expect(calledMethod).toBe("PUT");
      expect(calledUrl).toContain("/api/AdminAccount/admin%40hca.org.vn");
      expect(updated.fullName).toBe("Tên Mới");
      expect(toast.success).toHaveBeenCalledTimes(1);
    });

    test("deleteAdminAccount gọi DELETE /api/AdminAccount/:username", async () => {
      let calledUrl = "";
      let calledMethod = "";
      global.fetch = jest
        .fn()
        .mockImplementation((url: string, init?: RequestInit) => {
          calledUrl = url;
          calledMethod = init?.method ?? "";
          return Promise.resolve(
            createMockResponse({ body: { success: true }, status: 200 }),
          );
        });

      const ok = await deleteAdminAccount("admin@hca.org.vn");
      expect(ok).toBe(true);
      expect(calledMethod).toBe("DELETE");
      expect(calledUrl).toContain("/api/AdminAccount/admin%40hca.org.vn");
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  describe("apiRole", () => {
    test("postRole khi id === 0 chỉ hiển thị toast.error 1 lần", async () => {
      global.fetch = jest.fn().mockResolvedValue(
        createMockResponse({
          body: { id: 0 },
          status: 200,
        }),
      );

      await expect(postRole("ADMIN", "Admin", ["1.1"])).rejects.toThrow(
        "Thêm vai trò thất bại",
      );
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

    test("putRole gọi fetch tới /api/Role/:id kèm Authorization header", async () => {
      localStorage.setItem("accessToken", "jwt-token-123");
      let calledUrl = "";
      let calledInit: RequestInit | undefined;
      global.fetch = jest
        .fn()
        .mockImplementation((url: string, init?: RequestInit) => {
          calledUrl = url;
          calledInit = init;
          return Promise.resolve(
            createMockResponse({
              body: {
                id: 5,
                code: "MOD",
                name: "Điều phối",
                permisions: ["13.1"],
              },
              status: 200,
            }),
          );
        });

      const role = await putRole(5, "MOD", "Điều phối", ["13.1"]);
      expect(calledUrl).toBe("/api/Role/5");
      expect(calledInit?.method).toBe("PUT");
      expect(calledInit?.credentials).toBe("include");
      expect((calledInit?.headers as Record<string, string>)?.Authorization).toBe(
        "Bearer jwt-token-123",
      );
      expect(role.permissionIds).toEqual(["13.1"]);
    });

    test("getRole & deleteRole hoạt động đúng", async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce(
          createMockResponse({
            body: [{ id: 1, code: "ADMIN", name: "Quản trị", permisions: [] }],
            status: 200,
          }),
        )
        .mockResolvedValueOnce(
          createMockResponse({ body: true, status: 200 }),
        );

      const roles = await getRole();
      expect(roles).toHaveLength(1);
      const deleted = await deleteRole(1);
      expect(deleted).toBe(true);
    });
  });
});

