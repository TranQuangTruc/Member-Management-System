import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import LoginScreen from "../LoginScreen";

const mockUseAuth = jest.fn();

jest.mock("../../../context/AuthContext", () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock("react-router-dom", () => jest.requireActual("react-router"));

function renderLogin() {
  const router = createMemoryRouter(
    [
      { path: "/login", element: <LoginScreen /> },
      { path: "/", element: <div>Trang chủ</div> },
    ],
    { initialEntries: ["/login"] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

describe("LoginScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("hiển thị màn hình chờ xác thực phiên khi authLoading=true", () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      login: jest.fn(),
    });
    renderLogin();
    expect(screen.getByLabelText("Đang xác thực phiên đăng nhập")).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Đăng nhập" })).not.toBeInTheDocument();
  });

  test("chuyển thẳng về trang chủ khi đã xác thực xong và isAuthenticated=true", async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      login: jest.fn(),
    });
    renderLogin();
    expect(await screen.findByText("Trang chủ")).toBeVisible();
  });

  test("hiển thị form đăng nhập khi đã verify xong và chưa đăng nhập", () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      login: jest.fn(),
    });
    renderLogin();
    expect(screen.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  });
});

