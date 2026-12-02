import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Outlet } from "react-router-dom";
import { useState } from "react";
import Home from "../../../pages/Home/Home";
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
        {actions.map((action, index) =>
          action.type === "upload" ? (
            <label key={index}>
              {action.text ?? "Tải file lên"}
              <input
                type="file"
                aria-label={action.text ?? "Tải file lên"}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) action.onFileSelect?.(file);
                }}
              />
            </label>
          ) : null,
        )}
      </div>
      <Outlet context={{ setActions } satisfies MainContext} />
    </div>
  );
};

const setupHomeApp = (permisions: string[] = ["1.1", "1.2", "1.3", "1.5"]) => {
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
        children: [{ index: true, element: <Home /> }],
      },
    ],
    ["/"],
  );
};

describe("FileArchive Integration (IT-HOME-01)", () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    URL.createObjectURL = jest.fn(() => "blob:mock-url");
    URL.revokeObjectURL = jest.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  test("IT-HOME-01: tải danh sách, upload file mới, tải xuống Blob và xóa tài liệu", async () => {
    let docs = [
      {
        fileName: "DieuLeHCA",
        filePath: "/app/Documents/DieuLeHCA.pdf",
        fileUpload: null,
        fileExtension: ".pdf",
      },
    ];
    let postCalled = false;

    server.use(
      http.get("/api/Document", () => HttpResponse.json(docs)),
      http.post("/api/Document", () => {
        postCalled = true;
        docs = [
          {
            fileName: "tai-lieu-test",
            filePath: "/app/Documents/tai-lieu-test.pdf",
            fileUpload: null,
            fileExtension: ".pdf",
          },
          ...docs,
        ];
        return new HttpResponse("Uploaded", { status: 200 });
      }),
      http.get("/api/Document/download", () =>
        new HttpResponse(new Blob(["hello hca"]), {
          status: 200,
          headers: { "Content-Type": "application/pdf" },
        }),
      ),
      http.delete("/api/Document", ({ request }) => {
        const name = new URL(request.url).searchParams.get("fileName") ?? "";
        docs = docs.filter((d) => `${d.fileName}${d.fileExtension}` !== name);
        return new HttpResponse("true", { status: 200 });
      }),
    );

    setupHomeApp();

    expect(
      await screen.findByRole("heading", { name: "Tài liệu lưu trữ" }),
    ).toBeVisible();

    const fileInput = await screen.findByLabelText("Thêm file mới");
    const uploadedFile = new File(["hello hca"], "tai-lieu-test.pdf", {
      type: "application/pdf",
    });

    await userEvent.upload(fileInput, uploadedFile);

    expect(await screen.findByText("Đã thêm tài liệu.")).toBeVisible();
    expect(postCalled).toBe(true);
    const table = await screen.findByRole("table");
    expect(await within(table).findByText("tai-lieu-test")).toBeVisible();

    await userEvent.click(
      within(table).getByRole("button", { name: "Tải tai-lieu-test" }),
    );
    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    });

    await userEvent.click(
      within(table).getByRole("button", { name: "Xóa tai-lieu-test" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý" }));

    expect(await screen.findByText("Đã xóa tài liệu.")).toBeVisible();
    await waitFor(() => {
      expect(within(table).queryByText("tai-lieu-test")).not.toBeInTheDocument();
    });
  });

  test("IT-HOME-01 (negative): BE trả HTTP 200 nhưng nội dung khác 'Uploaded' phải báo lỗi", async () => {
    setupHomeApp();
    await screen.findByRole("heading", { name: "Tài liệu lưu trữ" });

    server.use(
      http.post(
        "/api/Document",
        () => new HttpResponse("File vượt quá dung lượng", { status: 200 }),
      ),
    );

    const fileInput = await screen.findByLabelText("Thêm file mới");
    const badFile = new File(["x"], "qua-nang.pdf", {
      type: "application/pdf",
    });
    await userEvent.upload(fileInput, badFile);

    expect(await screen.findByText("File vượt quá dung lượng")).toBeVisible();
    expect(screen.queryByText("Đã thêm tài liệu.")).not.toBeInTheDocument();
  });

  test("IT-HOME-01 (negative): API GET /api/Document trả 500 hiện toast lỗi", async () => {
    server.use(
      http.get("/api/Document", () => new HttpResponse(null, { status: 500 })),
    );
    setupHomeApp();

    expect(
      await screen.findByText(/Lấy danh sách tài liệu thất bại/i),
    ).toBeVisible();
  });

  test("IT-HOME-01 (permission): user chỉ có quyền 1.1 không thấy nút thêm, tải, xóa", async () => {
    setupHomeApp(["1.1"]);

    await screen.findByRole("heading", { name: "Tài liệu lưu trữ" });
    await waitFor(() => {
      expect(screen.queryByLabelText("Thêm file mới")).not.toBeInTheDocument();
    });
    expect(
      screen.queryByRole("button", { name: /^Tải / }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^Xóa / }),
    ).not.toBeInTheDocument();
  });
});
