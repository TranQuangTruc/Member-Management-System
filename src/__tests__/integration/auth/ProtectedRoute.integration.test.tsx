import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import ProtectedRoute from "../../../components/Guard/ProtectedRoute";

jest.mock("react-router-dom", () => jest.requireActual("react-router"));
const mockUseAuth = jest.fn();
jest.mock("../../../context/AuthContext", () => ({ useAuth: () => mockUseAuth() }));

function grant(permisions: string[], isAuthenticated = true, isLoading = false) {
  mockUseAuth.mockReturnValue({ user: isAuthenticated ? { fullName: "Tester", permisions } : null, isAuthenticated, isLoading });
}
function showRoute(requirements: { permision?: string; anyPermisions?: string[]; allPermisions?: string[] } = {}) {
  const router = createMemoryRouter([
    { path: "/guarded", element: <ProtectedRoute {...requirements}><p>Nội dung bảo vệ</p></ProtectedRoute> },
    { path: "/login", element: <p>Trang đăng nhập</p> },
    { path: "/403", element: <p>Trang không có quyền</p> },
  ], { initialEntries: ["/guarded"] });
  render(<RouterProvider router={router} />);
  return router;
}

describe("ProtectedRoute with real router and permission checks", () => {
  beforeEach(() => { grant([]); });

  test("waits for authentication without revealing protected content or redirecting", () => {
    grant([], false, true);
    const router = showRoute({ permision: "9.1" });
    expect(screen.getByLabelText("Đang xác thực phiên đăng nhập")).toBeVisible();
    expect(screen.queryByText("Nội dung bảo vệ")).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/guarded");
  });

  test("redirects unauthenticated visitors to login using replace", async () => {
    grant([], false);
    const router = showRoute();
    expect(await screen.findByText("Trang đăng nhập")).toBeVisible();
    expect(router.state.historyAction).toBe("REPLACE");
    expect(screen.queryByText("Nội dung bảo vệ")).not.toBeInTheDocument();
  });

  test("allows authenticated content without a specific permission requirement", () => {
    showRoute();
    expect(screen.getByText("Nội dung bảo vệ")).toBeVisible();
  });

  test("accepts the exact single permission", () => {
    grant(["9.1"]);
    showRoute({ permision: "9.1" });
    expect(screen.getByText("Nội dung bảo vệ")).toBeVisible();
  });

  test("rejects a different single permission", async () => {
    grant(["9.3"]);
    showRoute({ permision: "9.1" });
    expect(await screen.findByText("Trang không có quyền")).toBeVisible();
  });

  test("accepts one of the allowed alternatives", () => {
    grant(["4.1"]);
    showRoute({ anyPermisions: ["3.1", "4.1"] });
    expect(screen.getByText("Nội dung bảo vệ")).toBeVisible();
  });

  test("rejects unrelated permissions for the any group", async () => {
    grant(["9.1"]);
    showRoute({ anyPermisions: ["3.1", "4.1"] });
    expect(await screen.findByText("Trang không có quyền")).toBeVisible();
  });

  test("requires all requested permissions", async () => {
    grant(["2.4"]);
    showRoute({ allPermisions: ["2.1", "2.4"] });
    expect(await screen.findByText("Trang không có quyền")).toBeVisible();
  });

  test("accepts all requested permissions", () => {
    grant(["2.1", "2.4"]);
    showRoute({ allPermisions: ["2.1", "2.4"] });
    expect(screen.getByText("Nội dung bảo vệ")).toBeVisible();
  });
});

