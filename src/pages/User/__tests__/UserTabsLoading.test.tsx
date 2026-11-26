import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import AdminAccount from "../AdminAccount/AdminAccount";
import RoleManagement from "../RoleManagement/RoleManagement";
import * as apiAdminAccount from "../../../services/apiAdminAccount";
import * as apiRole from "../../../services/apiRole";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => {
  const react = require("react");
  return {
    useNavigate: () => mockNavigate,
    useSearchParams: () => {
      const [params, setParams] = react.useState(new URLSearchParams());
      const updateParams = react.useCallback((updater: any) => {
        setParams((prev: URLSearchParams) =>
          typeof updater === "function" ? updater(prev) : new URLSearchParams(updater),
        );
      }, []);
      return [params, updateParams];
    },
  };
});

jest.mock("../../../hooks/usePermission", () => ({
  usePermission: () => ({ hasPermission: () => true }),
}));

jest.mock("../../../services/apiAdminAccount");
jest.mock("../../../services/apiRole");

const createAbortablePendingPromise = (signal?: AbortSignal) =>
  new Promise<never>((_resolve, reject) => {
    signal?.addEventListener(
      "abort",
      () => {
        const err = new Error("The user aborted a request.");
        err.name = "AbortError";
        reject(err);
      },
      { once: true },
    );
  });

describe("Quản lý người dùng - trạng thái Đang tải dữ liệu trong StrictMode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("AdminAccount hiển thị 'Đang tải dữ liệu...' thay vì 'Không có dữ liệu phù hợp' khi mới vào trang", async () => {
    (apiAdminAccount.getListAdminAccount as jest.Mock).mockImplementation(
      ({ signal }: { signal?: AbortSignal }) =>
        createAbortablePendingPromise(signal),
    );
    (apiRole.getRole as jest.Mock).mockImplementation((signal?: AbortSignal) =>
      createAbortablePendingPromise(signal),
    );

    render(
      <React.StrictMode>
        <AdminAccount />
      </React.StrictMode>,
    );

    await waitFor(() => {
      expect(apiAdminAccount.getListAdminAccount).toHaveBeenCalledTimes(2);
    });

    expect(screen.getAllByText("Đang tải dữ liệu...").length).toBeGreaterThan(0);
    expect(screen.queryByText("Không có dữ liệu phù hợp")).not.toBeInTheDocument();
  });

  test("RoleManagement hiển thị 'Đang tải dữ liệu...' thay vì 'Không có dữ liệu phù hợp' khi mới vào trang", async () => {
    (apiRole.getRole as jest.Mock).mockImplementation((signal?: AbortSignal) =>
      createAbortablePendingPromise(signal),
    );

    render(
      <React.StrictMode>
        <RoleManagement />
      </React.StrictMode>,
    );

    await waitFor(() => {
      expect(apiRole.getRole).toHaveBeenCalledTimes(2);
    });

    expect(screen.getAllByText("Đang tải dữ liệu...").length).toBeGreaterThan(0);
    expect(screen.queryByText("Không có dữ liệu phù hợp")).not.toBeInTheDocument();
  });
});

