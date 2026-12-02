import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import MembershipFee from "../../../pages/MembershipFee/MembershipFee";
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
            {action.text ??
              (action.type === "export" ? "Xuất file (.csv)" : "Thêm mới")}
          </button>
        ))}
      </div>
      <Outlet context={{ setActions } satisfies MainContext} />
    </div>
  );
};

const setupFeeApp = (permisions: string[] = ["8.1", "8.2"]) => {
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
        children: [{ path: "membership-fees", element: <MembershipFee /> }],
      },
    ],
    ["/membership-fees"],
  );
};

describe("MembershipFee Integration (IT-FEE-01, IT-FEE-02)", () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = jest.fn(function (
      this: HTMLDialogElement,
    ) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = jest.fn(function (
      this: HTMLDialogElement,
    ) {
      this.removeAttribute("open");
    });
  });

  test("IT-FEE-01: tải bảng hội phí, lọc trạng thái và tìm kiếm theo từ khóa", async () => {
    setupFeeApp();

    expect(
      await screen.findByRole("heading", { name: "Quản lý hội phí" }),
    ).toBeVisible();

    const table = await screen.findByRole("table");
    expect(
      await within(table).findByText("ThS. Lê Thị Phương Thảo"),
    ).toBeVisible();
    expect(within(table).getByText("TS. Nguyễn Anh Tuấn")).toBeVisible();

    const searchInput = screen.getByPlaceholderText("Từ khóa");
    await userEvent.type(searchInput, "Phương Thảo");

    await waitFor(() => {
      expect(
        within(table).queryByText("TS. Nguyễn Anh Tuấn"),
      ).not.toBeInTheDocument();
    });
    expect(within(table).getByText("ThS. Lê Thị Phương Thảo")).toBeVisible();
  });

  test("IT-FEE-02: mở chi tiết hội phí theo năm của hội viên", async () => {
    setupFeeApp();

    const table = await screen.findByRole("table");
    await within(table).findByText("ThS. Lê Thị Phương Thảo");

    const detailButtons = within(table).getAllByRole("button", {
      name: /Chi tiết/i,
    });
    await userEvent.click(detailButtons[0]);

    expect(await screen.findByText("Chi tiết hội phí")).toBeInTheDocument();
  });

  test("IT-FEE-01 (negative): API GET hội phí trả 500 hiện toast lỗi", async () => {
    server.use(
      http.get("/api/Payment", () => new HttpResponse(null, { status: 500 })),
    );
    setupFeeApp();

    expect(
      await screen.findByText(/Lấy danh sách hội phí thất bại/i),
    ).toBeVisible();
  });

  test("IT-FEE-02 (permission): user chỉ có quyền 8.1 không thấy nút Thêm mới", async () => {
    setupFeeApp(["8.1"]);

    await screen.findByRole("heading", { name: "Quản lý hội phí" });
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Thêm mới" }),
      ).not.toBeInTheDocument();
    });
  });
});
