import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { systemPermissionGroups, viewPerms } from "../../../constants/permissions";
import { initialRoles } from "../../../mocks/data/role.mock";
import { clubRoutes } from "../../../routers/clubRoutes";
import Club from "../Club";
import Members from "../Members/Members";

const mockSetActions = jest.fn();
const mockUseClubs = jest.fn();
let mockGranted: string[] = [];

jest.mock("react-router-dom", () => {
  const react = require("react");
  return {
    Navigate: ({ to }: { to: string }) => <div data-testid="navigate">{to}</div>,
    NavLink: ({ children, to }: { children: unknown; to: string }) =>
      react.createElement("a", { href: to }, children),
    useLocation: () => ({ pathname: "/clubs/CLB01/members/enterprise" }),
    useNavigate: () => jest.fn(),
    useParams: () => ({ clubId: "CLB01" }),
    useOutletContext: () => ({ setActions: mockSetActions }),
    useSearchParams: () => {
      const [params, setParams] = react.useState(new URLSearchParams());
      return [params, setParams];
    },
  };
});

jest.mock("../../../hooks/usePermission", () => ({
  usePermission: () => ({
    hasPermission: (id: string) => mockGranted.includes(id),
    hasAnyPermission: (ids: string[]) => ids.some((id) => mockGranted.includes(id)),
    hasAllPermissions: (ids: string[]) => ids.every((id) => mockGranted.includes(id)),
  }),
}));

jest.mock("../../../hooks/useCategoryOptions", () => ({
  useCategoryOptions: () => ({
    industries: [],
    fields: [],
    markets: [],
    loading: false,
  }),
}));

jest.mock("../useClubs", () => ({
  useClubs: (...args: unknown[]) => mockUseClubs(...args),
}));

jest.mock("../../../services/apiClub", () => ({
  deleteClub: jest.fn(),
  deleteClubMember: jest.fn(),
}));

const sampleClub = {
  id: "CLB01",
  code: "CLB01",
  nameVi: "CLB Phần mềm",
  nameEn: "",
  shortName: "",
  address: "",
  taxCode: "",
  phone: "",
  email: "",
  website: "",
  fanpage: "",
  foundedDate: "",
  decision: "",
  industry: "",
  field: "",
  market: "",
  isActive: true,
  contacts: [],
  members: [
    {
      loginCode: "DN0001",
      memberName: "Công ty A",
      email: "a@example.com",
      memberType: "Enterprise",
    },
  ],
};

describe("Club permissions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseClubs.mockImplementation((enabled: boolean) => ({
      clubs: enabled ? [sampleClub] : [],
      loading: false,
      error: "",
      notFound: false,
      reload: jest.fn(),
    }));
  });

  // Danh mục quyền nhóm 2 khớp UI mới: bỏ 2.3, giữ 2.1, 2.2, 2.4, 2.5.
  test("systemPermissionGroups group 2 matches updated UI", () => {
    const clubGroup = systemPermissionGroups.find((g) => g.id === 2);
    expect(clubGroup?.permissions.map((p) => p.id)).toEqual(["2.1", "2.2", "2.4", "2.5"]);
    expect(viewPerms([2])).toEqual(["2.1"]);
    const fullAccess = initialRoles.find((r) => r.code === "VT0003");
    expect(fullAccess?.permisions).not.toContain("2.3");
  });

  // Route guard yêu cầu 2.1 cho toàn bộ các quyền nhánh trong clubRoutes.
  test("clubRoutes enforces 2.1 alongside sub-permissions", () => {
    const byPath = new Map(clubRoutes.map((r) => [r.path, r.element as React.ReactElement<any>]));
    expect(byPath.get("clubs")?.props.permision).toBe("2.1");
    expect(byPath.get("clubs/:clubId")?.props.permision).toBe("2.1");
    expect(byPath.get("clubs/new")?.props.allPermisions).toEqual(["2.1", "2.5"]);
    expect(byPath.get("clubs/:clubId/members")?.props.allPermisions).toEqual(["2.1", "2.4"]);
    expect(byPath.get("clubs/:clubId/members/enterprise")?.props.allPermisions).toEqual(["2.1", "2.4"]);
    expect(byPath.get("clubs/:clubId/members/enterprise/new")?.props.allPermisions).toEqual(["2.1", "2.4"]);
    expect(byPath.get("clubs/:clubId/members/enterprise/:id")?.props.allPermisions).toEqual(["2.1", "2.4"]);
  });

  // Chỉ có 2.1: chỉ thấy Chi tiết câu lạc bộ và Export, ẩn Thành viên / Thêm / Xóa.
  test("Club shows only detail menu and export with permission 2.1 only", () => {
    mockGranted = ["2.1"];
    render(<Club />);

    expect(mockUseClubs).toHaveBeenCalledWith(true);
    const lastActions = mockSetActions.mock.calls.at(-1)?.[0] ?? [];
    expect(lastActions.map((a: { type: string }) => a.type)).toEqual(["export"]);

    fireEvent.click(screen.getAllByLabelText("Mở menu hành động")[0]);
    expect(screen.getByText("Chi tiết câu lạc bộ")).toBeInTheDocument();
    expect(screen.queryByText("Danh sách thành viên")).not.toBeInTheDocument();
    expect(screen.queryByText("Xóa")).not.toBeInTheDocument();
  });

  // Thiếu 2.1 dù có 2.2, 2.4, 2.5: không dùng được bất kỳ quyền nào trong Club hay Members.
  test("Club and Members block sub-permissions when 2.1 is missing", () => {
    mockGranted = ["2.2", "2.4", "2.5"];
    const { unmount } = render(<Club />);

    expect(mockUseClubs).toHaveBeenCalledWith(false);
    const clubActions = mockSetActions.mock.calls.at(-1)?.[0] ?? [];
    expect(clubActions).toEqual([]);
    expect(screen.queryByLabelText("Mở menu hành động")).not.toBeInTheDocument();
    unmount();

    mockSetActions.mockClear();
    mockUseClubs.mockClear();
    render(<Members kind="enterprise" />);

    expect(mockUseClubs).toHaveBeenCalledWith(false, "CLB01");
    const memberActions = mockSetActions.mock.calls.at(-1)?.[0] ?? [];
    expect(memberActions).toEqual([]);
    expect(screen.queryByLabelText("Mở menu hành động")).not.toBeInTheDocument();
  });

  // Đủ 2.1 + 2.4: thấy Danh sách thành viên ở Club và đủ thao tác trong Members.
  test("Club and Members enable member management when both 2.1 and 2.4 are granted", () => {
    mockGranted = ["2.1", "2.4"];
    const { unmount } = render(<Club />);

    fireEvent.click(screen.getAllByLabelText("Mở menu hành động")[0]);
    expect(screen.getByText("Chi tiết câu lạc bộ")).toBeInTheDocument();
    expect(screen.getByText("Danh sách thành viên")).toBeInTheDocument();
    expect(screen.queryByText("Xóa")).not.toBeInTheDocument();
    unmount();

    mockSetActions.mockClear();
    render(<Members kind="enterprise" />);

    const memberActions = mockSetActions.mock.calls.at(-1)?.[0] ?? [];
    expect(memberActions.map((a: { type: string }) => a.type)).toEqual(["add", "export"]);
    fireEvent.click(screen.getAllByLabelText("Mở menu hành động")[0]);
    expect(screen.getByText("Chi tiết")).toBeInTheDocument();
    expect(screen.getByText("Xóa khỏi câu lạc bộ")).toBeInTheDocument();
  });
});

