import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router-dom";
import Profile from "../../../pages/Profile/Profile";

const mockLogout = jest.fn();
const mockSetActions = jest.fn();

jest.mock("../../../context/AuthContext", () => ({
  useAuth: () => ({
    logout: mockLogout,
  }),
}));

jest.mock("../../../features/ProfileForm/ProfileForm", () => () => (
  <div data-testid="profile-form">ProfileForm</div>
));

jest.mock("react-router-dom", () => jest.requireActual("react-router"));

function setupProfile() {
  let capturedActions: Array<{ type: string; onClick: () => void }> = [];
  mockSetActions.mockImplementation((actions) => {
    if (Array.isArray(actions)) {
      capturedActions = actions;
    }
  });

  const Layout = () => (
    <>
      <Outlet context={{ setActions: mockSetActions }} />
      <button
        type="button"
        onClick={() => capturedActions.find((a) => a.type === "logout")?.onClick()}
      >
        TriggerLogout
      </button>
    </>
  );

  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <Layout />,
        children: [{ path: "profile", element: <Profile /> }],
      },
      { path: "/login", element: <div>Trang đăng nhập</div> },
    ],
    { initialEntries: ["/profile"] },
  );
  render(<RouterProvider router={router} />);
  return { router };
}

describe("Profile logout flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLogout.mockResolvedValue(undefined);
  });

  test("chờ logout hoàn tất rồi mới chuyển về /login và khóa nút trong lúc chờ", async () => {
    let resolveLogout!: () => void;
    mockLogout.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        resolveLogout = resolve;
      }),
    );

    const { router } = setupProfile();
    await userEvent.click(screen.getByRole("button", { name: "TriggerLogout" }));

    expect(
      screen.getByText("Bạn có chắc chắn muốn đăng xuất khỏi tài khoản không?"),
    ).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Đồng ý" }));
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Đồng ý" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Hủy" })).toBeDisabled();
    expect(router.state.location.pathname).toBe("/profile");

    await act(async () => {
      resolveLogout();
    });
    await waitFor(() => {
      expect(screen.getByText("Trang đăng nhập")).toBeVisible();
    });
    expect(router.state.historyAction).toBe("REPLACE");
  });
});

