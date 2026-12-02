import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { contactRoutes } from "../../../routers/contactRoutes";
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
            {action.text ?? "Chỉnh sửa"}
          </button>
        ))}
      </div>
      <Outlet context={{ setActions } satisfies MainContext} />
    </div>
  );
};

const setupContactApp = (
  initialPath = "/settings/contact",
  permisions: string[] = ["22.1", "22.2"],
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
          ...contactRoutes,
          { path: "403", element: <div>Không có quyền truy cập</div> },
        ],
      },
    ],
    [initialPath],
  );
};

describe("Contact Integration (IT-CONTACT-01)", () => {
  test("IT-CONTACT-01: xem Liên hệ, mở Chỉnh sửa, báo lỗi khi sai email, sửa đúng và lưu thành công", async () => {
    let putPayload: Record<string, unknown> | null = null;
    const putSpy = jest.fn();
    server.use(
      http.put("/api/Contact", async ({ request }) => {
        putSpy();
        putPayload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(putPayload);
      }),
    );

    const { router } = setupContactApp("/settings/contact");

    const editBtn = await screen.findByRole("button", { name: "Chỉnh sửa" });
    await userEvent.click(editBtn);
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/settings/contact/edit");
    });

    const emailInput = await screen.findByDisplayValue(/@/);
    await userEvent.clear(emailInput);
    await userEvent.type(emailInput, "email-khong-hop-le");
    await userEvent.click(screen.getByRole("button", { name: "Cập nhật" }));

    expect(putSpy).not.toHaveBeenCalled();

    await userEvent.clear(emailInput);
    await userEvent.type(emailInput, "lienhe-moi@hca.org.vn");
    await userEvent.click(screen.getByRole("button", { name: "Cập nhật" }));

    await waitFor(() => {
      expect(putSpy).toHaveBeenCalledTimes(1);
    });
    expect(putPayload).toMatchObject({ email: "lienhe-moi@hca.org.vn" });
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/settings/contact");
    });
  });

  test("IT-CONTACT-01 (negative): API PUT /api/Contact trả 500 giữ nguyên trang sửa và báo lỗi", async () => {
    server.use(
      http.put("/api/Contact", () => new HttpResponse(null, { status: 500 })),
    );

    const { router } = setupContactApp("/settings/contact/edit");
    await screen.findByDisplayValue(/@/);
    await userEvent.click(screen.getByRole("button", { name: "Cập nhật" }));

    expect(
      await screen.findByText(/Không thể cập nhật thông tin liên hệ|thất bại/i),
    ).toBeVisible();
    expect(router.state.location.pathname).toBe("/settings/contact/edit");
  });

  test("IT-CONTACT-01 (permission): user chỉ có quyền 22.1 không thấy nút Chỉnh sửa", async () => {
    setupContactApp("/settings/contact", ["22.1"]);

    await screen.findByRole("heading", { name: /Thông tin liên hệ|Liên hệ/i });
    expect(
      screen.queryByRole("button", { name: "Chỉnh sửa" }),
    ).not.toBeInTheDocument();
  });
});
