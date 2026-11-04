import type { Role, PermissionGroup } from "../types/typesRole";

// Tao danh sach 5 nhom chuc nang va quyen mac dinh.
export const createPermissionGroups = (): PermissionGroup[] => [
  {
    id: 1,
    name: "Chức năng trang chủ",
    permissions: [
      { id: "1.1", title: "Xem danh sách" },
      { id: "1.2", title: "Tải tập tin" },
      { id: "1.3", title: "Xóa hồ sơ" },
      { id: "1.4", title: "Cập nhật hồ sơ" },
      { id: "1.5", title: "Thêm hồ sơ" },
    ],
    selectedPermissions: [
      { id: "1.1", title: "Xem danh sách" },
      { id: "1.2", title: "Tải tập tin" },
      { id: "1.3", title: "Xóa hồ sơ" },
      { id: "1.4", title: "Cập nhật hồ sơ" },
      { id: "1.5", title: "Thêm hồ sơ" },
    ],
  },
  {
    id: 2,
    name: "Chức năng câu lạc bộ",
    permissions: [
      { id: "2.1", title: "Xem danh sách" },
      { id: "2.2", title: "Xóa câu lạc bộ" },
      { id: "2.3", title: "Cập nhật clb" },
      { id: "2.4", title: "Quản lý thành viên" },
      { id: "2.5", title: "Thêm câu lạc bộ" },
    ],
    selectedPermissions: [],
  },
  {
    id: 3,
    name: "Chức năng ban chấp hành",
    permissions: [
      { id: "3.1", title: "Xem danh sách" },
      { id: "3.2", title: "Xóa câu BCH" },
      { id: "3.3", title: "Cập nhật BCH" },
      { id: "3.4", title: "Thêm BCH" },
    ],
    selectedPermissions: [],
  },
  {
    id: 4,
    name: "Khách hàng doanh nghiệp",
    permissions: [
      { id: "4.1", title: "Xem danh sách" },
      { id: "4.2", title: "Xóa KH" },
      { id: "4.3", title: "Cập nhật KH" },
      { id: "4.4", title: "Thêm KHDN" },
    ],
    selectedPermissions: [],
  },
  {
    id: 5,
    name: "Khách hàng cá nhân",
    permissions: [
      { id: "5.1", title: "Xem danh sách" },
      { id: "5.2", title: "Xóa KH" },
      { id: "5.3", title: "Cập nhật KH" },
      { id: "5.4", title: "Thêm KHCN" },
    ],
    selectedPermissions: [],
  },
];

// Tao ban sao quyen duoc chon theo danh sach ID nhom.
const createRolePermissions = (
  groupIds: number[],
): PermissionGroup[] =>
  createPermissionGroups().map((group) => ({
    ...group,
    selectedPermissions: groupIds.includes(group.id)
      ? group.permissions.map((permission) => ({ ...permission }))
      : [],
  }));

// Tao ban sao chi co quyen xem danh sach theo danh sach ID nhom.
const createViewPermissions = (
  groupIds: number[],
): PermissionGroup[] =>
  createPermissionGroups().map((group) => ({
    ...group,
    selectedPermissions: groupIds.includes(group.id)
      ? group.permissions
          .filter((permission) => permission.title === "Xem danh sách")
          .map((permission) => ({ ...permission }))
      : [],
  }));

// Du lieu vai tro mau theo chuc nang du an.
export const initialRoles: Role[] = [
  {
    id: 1,
    code: "VT0001",
    name: "Quản trị viên",
    permissionGroups: createRolePermissions([1, 2, 3, 4, 5]),
  },
  {
    id: 2,
    code: "VT0002",
    name: "Quản lý hội viên",
    permissionGroups: createRolePermissions([1]),
  },
  {
    id: 3,
    code: "VT0003",
    name: "Quản lý câu lạc bộ",
    permissionGroups: createRolePermissions([2]),
  },
  {
    id: 4,
    code: "VT0004",
    name: "Quản lý ban chấp hành",
    permissionGroups: createRolePermissions([3]),
  },
  {
    id: 5,
    code: "VT0005",
    name: "Quản lý khách hàng doanh nghiệp",
    permissionGroups: createRolePermissions([4]),
  },
  {
    id: 6,
    code: "VT0006",
    name: "Quản lý khách hàng cá nhân",
    permissionGroups: createRolePermissions([5]),
  },
  {
    id: 7,
    code: "VT0007",
    name: "Nhân viên tiếp nhận hồ sơ",
    permissionGroups: createRolePermissions([1, 4, 5]),
  },
  {
    id: 8,
    code: "VT0008",
    name: "Nhân viên tra cứu",
    permissionGroups: createViewPermissions([1, 2, 3, 4, 5]),
  },
];