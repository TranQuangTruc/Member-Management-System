import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sponsor from "../../../pages/Sponsor/Sponsor";
import type {
  MainContext,
  PageAction,
} from "../../../layouts/MainScreen/MainScreen";
import { initialSponsors } from "../../../mocks/data/sponsor.mock";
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

const setupSponsorApp = (permisions: string[] = ["9.1", "9.2", "9.3"]) => {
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
    http.get("/api/Sponsor/admin/:memberCode/:from/:to/:page/:size", () =>
      HttpResponse.json(
        initialSponsors.slice(0, 2).map((item) => ({
          ...item,
          fileNames: item.files.map((f) => f.split("/").pop() ?? f),
        })),
      ),
    ),
    http.get("/api/Sponsor/admin/count/:memberCode/:from/:to", () =>
      HttpResponse.json(2),
    ),
  );
  return mountIntegrationRoutes(
    [
      {
        path: "/",
        element: <TestLayout />,
        children: [{ path: "sponsors", element: <Sponsor /> }],
      },
    ],
    ["/sponsors"],
  );
};

describe("Sponsor Integration (IT-SPON-01, IT-SPON-02)", () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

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

  beforeEach(() => {
    URL.createObjectURL = jest.fn(() => "blob:mock-sponsor-url");
    URL.revokeObjectURL = jest.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  test("IT-SPON-01: tải danh sách tài trợ và xóa bản ghi qua ConfirmModal", async () => {
    let deletedId = "";
    server.use(
      http.delete("/api/Sponsor/:id", ({ params }) => {
        deletedId = String(params.id);
        return new HttpResponse("true", { status: 200 });
      }),
    );

    setupSponsorApp();

    const table = await screen.findByRole("table");
    expect(
      await within(table).findByText("Công ty Cổ phần Công nghệ Alta"),
    ).toBeVisible();

    const deleteButtons = within(table).getAllByRole("button", {
      name: /Xóa/i,
    });
    await userEvent.click(deleteButtons[0]);
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý" }));

    await waitFor(() => {
      expect(deletedId).toBe("1");
    });
  });

  test("IT-SPON-02: mở chi tiết tài trợ, tải tệp đính kèm và xuất file CSV", async () => {
    setupSponsorApp();

    const table = await screen.findByRole("table");
    await within(table).findByText("Công ty Cổ phần Công nghệ Alta");

    const infoButtons = within(table).getAllByRole("button", {
      name: /Chi tiết/i,
    });
    await userEvent.click(infoButtons[0]);

    const fileLink = await screen.findByText("bien-ban-tai-tro-fpt-2026.pdf");
    await userEvent.click(fileLink);

    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalled();
    });

    await userEvent.click(screen.getByText("Đóng"));
    await userEvent.click(
      screen.getByRole("button", { name: "Xuất file (.csv)" }),
    );

    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalledTimes(2);
    });
  });

  test("IT-SPON-01 (permission): user chỉ có quyền 9.1 không thấy nút Thêm mới và Xóa", async () => {
    setupSponsorApp(["9.1"]);

    const table = await screen.findByRole("table");
    await within(table).findByText("Công ty Cổ phần Công nghệ Alta");

    expect(
      screen.queryByRole("button", { name: "Thêm mới" }),
    ).not.toBeInTheDocument();
    expect(
      within(table).queryByRole("button", { name: /Xóa/i }),
    ).not.toBeInTheDocument();
  });
});
