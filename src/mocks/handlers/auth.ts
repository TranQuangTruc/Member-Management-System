import { http, HttpResponse, delay } from "msw";
import { initialAdminAccounts } from "../data/adminAccount.mock";
import { initialRoles } from "../data/role.mock";

export const authHandlers = [
  // 1. Đăng nhập trang quản trị: POST /api/Authenticate
  http.post("/api/Authenticate", async ({ request }) => {
    await delay(100);
    const body = (await request.json()) as any;
    const userEmail = (body.userEmail || body.userName || body.email || "")
      .trim()
      .toLowerCase();
    const password = body.password || "";

    const foundAccount = initialAdminAccounts.find(
      (a) =>
        a.userName.toLowerCase() === userEmail &&
        (!password ||
          a.password === password ||
          password === "abc123!" ||
          password === "Password123!"),
    );

    if (!foundAccount) {
      return HttpResponse.json(
        {
          token: null,
          fullName: null,
          permisions: null,
          message: "Sai tên đăng nhập hoặc mật khẩu",
        },
        { status: 401 },
      );
    }

    const role = initialRoles.find((r) => r.id === foundAccount.roleId);
    const permisions = role ? role.permisions : ["1.1", "2.1", "3.1"];

    const mockToken = `mock-jwt-token-${foundAccount.userName}-${Date.now()}`;

    return HttpResponse.json({
      token: mockToken,
      fullName: foundAccount.fullName,
      permisions,
      roleId: foundAccount.roleId,
      username: foundAccount.userName,
    });
  }),

  // 2. Xác thực token: GET /api/Authenticate/verify hoặc kiểm tra token
  http.get("/api/Authenticate/verify", async () => {
    await delay(50);
    return HttpResponse.json({
      valid: true,
      username: "cuongnv.tg@ut.edu.vn",
      fullName: "Nguyễn Viết Cường",
      permisions: initialRoles[2].permisions,
    });
  }),

  // 3. Xem hồ sơ tài khoản: GET /api/Authenticate/profile/:loginCode
  http.get("/api/Authenticate/profile/:loginCode", async ({ params }) => {
    await delay(100);
    const code = String(params.loginCode);
    const found = initialAdminAccounts.find(
      (a) => a.userName.toLowerCase() === code.toLowerCase(),
    );
    if (!found) {
      return new HttpResponse("Không tìm thấy thông tin hồ sơ", {
        status: 404,
      });
    }
    return HttpResponse.json(found);
  }),
];
