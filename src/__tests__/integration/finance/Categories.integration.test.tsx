import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { categoryRoutes } from "../../../routers/categoryRoutes";
import type {
  MainContext,
  PageAction,
} from "../../../layouts/MainScreen/MainScreen";
import { server } from "../../../mocks/server";
import {
  mountIntegrationRoutes,
  seedAuthenticatedUser,
  setupMswServer,
} from "../../../utils/testIntegration";

setupMswServer();

const ALL_CATEGORY_PERMS = [
  "15.1",
  "15.2",
  "15.3",
  "15.4",
  "16.1",
  "16.2",
  "16.3",
  "16.4",
  "17.1",
  "17.2",
  "17.3",
  "17.4",
  "18.1",
  "18.2",
  "18.3",
  "18.4",
  "19.1",
  "19.2",
  "19.3",
  "19.4",
];

const TestLayout = () => {
  const [actions, setActions] = useState<PageAction[]>([]);
  return (
    <div>
      <div>
        {actions.map((action, index) => (
          <button
            key={index}
            type="button"
            onClick={() => action.onClick?.()}
          >
            {action.text ?? "Thêm mới"}
          </button>
        ))}
      </div>
      <Outlet context={{ setActions } satisfies MainContext} />
    </div>
  );
};

const setupCategoryApp = (
  initialPath = "/settings/categories",
  permisions: string[] = ALL_CATEGORY_PERMS,
) => {
  seedAuthenticatedUser({
    fullName: "Hoàng Huy",
    username: "hoanghuy",
    permisions,
  });
  server.use(
    http.get("/api/Authenticate/verify", () =>
      HttpResponse.json({
        valid: true,
        fullName: "Hoàng Huy",
        username: "hoanghuy",
        permisions,
      }),
    ),
  );
  return mountIntegrationRoutes(
    [
      {
        path: "/",
        element: <TestLayout />,
        children: [
          ...categoryRoutes,
          { path: "403", element: <div>Không có quyền truy cập</div> },
        ],
      },
    ],
    [initialPath],
  );
};

describe("Categories Integration (IT-CAT-01, IT-CAT-02, IT-CAT-03)", () => {
  test("IT-CAT-01: chuyển qua 5 tab Ngành, Lĩnh vực, Thị trường, KH mục tiêu, Chứng chỉ", async () => {
    const { router } = setupCategoryApp("/settings/categories");

    expect(
      await screen.findByRole("heading", { name: /Danh sách ngành/i }),
    ).toBeVisible();

    await userEvent.click(screen.getByRole("link", { name: "Lĩnh vực" }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        "/settings/categories/fields",
      );
    });

    await userEvent.click(screen.getByRole("link", { name: "Thị trường" }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        "/settings/categories/markets",
      );
    });

    await userEvent.click(
      screen.getByRole("link", { name: "Khách hàng mục tiêu" }),
    );
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        "/settings/categories/target-customers",
      );
    });

    await userEvent.click(screen.getByRole("link", { name: "Chứng chỉ" }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        "/settings/categories/certificates",
      );
    });
    const table = await screen.findByRole("table");
    expect(await within(table).findByText("ISO9001")).toBeVisible();
  });

  test("IT-CAT-02: tạo mới Ngành và kiểm tra payload gửi lên server", async () => {
    let createdPayload: Record<string, unknown> | null = null;
    server.use(
      http.post("/api/Industry", async ({ request }) => {
        createdPayload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(createdPayload, { status: 200 });
      }),
    );

    setupCategoryApp("/settings/categories/new");

    const nameInput = await screen.findByPlaceholderText(/Nhập tên/i);
    const codeInput = screen.getByPlaceholderText(/Nhập mã/i);
    await userEvent.type(nameInput, "Ngành Kiểm Thử Tích Hợp");
    await userEvent.type(codeInput, "NGANH_TEST");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => {
      expect(createdPayload).toMatchObject({
        code: "NGANH_TEST",
        name: "Ngành Kiểm Thử Tích Hợp",
      });
    });
  });

  test("IT-CAT-03 (negative): tạo Chứng chỉ trùng mã báo lỗi từ server", async () => {
    server.use(
      http.post(
        "/api/Certificate",
        () => new HttpResponse("Mã chứng chỉ đã tồn tại", { status: 400 }),
      ),
    );

    setupCategoryApp("/settings/categories/certificates/create");

    const nameInput = await screen.findByPlaceholderText(/Nhập tên/i);
    const codeInput = screen.getByPlaceholderText(/Nhập mã/i);
    await userEvent.type(nameInput, "Chứng chỉ trùng mã");
    await userEvent.type(codeInput, "ISO9001");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));

    expect(
      await screen.findByText(/Mã chứng chỉ đã tồn tại|thất bại/i),
    ).toBeVisible();
  });

  test("IT-CAT-01 (permission): user chỉ có quyền xem 15.1 không thấy nút Thêm mới", async () => {
    setupCategoryApp("/settings/categories", ["15.1"]);

    await screen.findByRole("heading", { name: /Danh sách ngành/i });
    expect(
      screen.queryByRole("button", { name: /Thêm mới/i }),
    ).not.toBeInTheDocument();
  });
});
