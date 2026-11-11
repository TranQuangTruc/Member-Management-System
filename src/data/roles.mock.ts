
import type { Role, PermissionGroup } from "../types/typesRole";

// Tao danh sach tat ca nhom chuc nang va quyen mac dinh.
export const createPermissionGroups = (): PermissionGroup[] => [
  // 1. Trang chu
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
    selectedPermissions: [],
  },

  // 2. Cau lac bo
  {
    id: 2,
    name: "Chức năng câu lạc bộ",
    permissions: [
      { id: "2.1", title: "Xem danh sách" },
      { id: "2.2", title: "Xóa câu lạc bộ" },
      { id: "2.3", title: "Cập nhật câu lạc bộ" },
      { id: "2.4", title: "Quản lý thành viên" },
      { id: "2.5", title: "Thêm câu lạc bộ" },
    ],
    selectedPermissions: [],
  },

  // 3. Ban chap hanh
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

  // 4. Khach hang doanh nghiep
  {
    id: 4,
    name: "Chức năng khách hàng doanh nghiệp",
    permissions: [
      { id: "4.1", title: "Xem danh sách" },
      { id: "4.2", title: "Xóa KH" },
      { id: "4.3", title: "Cập nhật KH" },
      { id: "4.4", title: "Thêm KHDN" },
    ],
    selectedPermissions: [],
  },

  // 5. Khach hang ca nhan
  {
    id: 5,
    name: "Chức năng khách hàng cá nhân",
    permissions: [
      { id: "5.1", title: "Xem danh sách" },
      { id: "5.2", title: "Xóa KH" },
      { id: "5.3", title: "Cập nhật KH" },
      { id: "5.4", title: "Thêm KHCN" },
    ],
    selectedPermissions: [],
  },

  // 6. Doi tac
  {
    id: 6,
    name: "Chức năng đối tác",
    permissions: [
      { id: "6.1", title: "Xem danh sách" },
      { id: "6.2", title: "Xóa đối tác" },
      { id: "6.3", title: "Cập nhật đối tác" },
      { id: "6.4", title: "Thêm đối tác" },
    ],
    selectedPermissions: [],
  },

  // 7. Hoat dong
  {
    id: 7,
    name: "Chức năng hoạt động",
    permissions: [
      { id: "7.1", title: "Xem danh sách" },
      { id: "7.2", title: "Xóa hoạt động" },
      { id: "7.3", title: "Cập nhật hoạt động" },
      { id: "7.4", title: "Thêm hoạt động" },
    ],
    selectedPermissions: [],
  },

  // 8. Hoi phi
  {
    id: 8,
    name: "Chức năng hội phí",
    permissions: [
      { id: "8.1", title: "Xem danh sách" },
      { id: "8.2", title: "Thêm hội phí" },
    ],
    selectedPermissions: [],
  },

  // 9. Tai tro
  {
    id: 9,
    name: "Chức năng tài trợ",
    permissions: [
      { id: "9.1", title: "Xem danh sách" },
      { id: "9.2", title: "Xóa tài trợ" },
      { id: "9.3", title: "Thêm tài trợ" },
    ],
    selectedPermissions: [],
  },

  // 10. Thong bao
  {
    id: 10,
    name: "Chức năng thông báo",
    permissions: [
      { id: "10.1", title: "Xem danh sách" },
      { id: "10.2", title: "Xóa thông báo" },
      { id: "10.3", title: "Cập nhật thông báo" },
      { id: "10.4", title: "Thêm thông báo" },
    ],
    selectedPermissions: [],
  },

  // 11. Lich
  {
    id: 11,
    name: "Chức năng lịch",
    permissions: [
      { id: "11.1", title: "Xem danh sách" },
      { id: "11.2", title: "Hủy lịch" },
      { id: "11.3", title: "Cập nhật lịch" },
      { id: "11.4", title: "Thêm lịch" },
    ],
    selectedPermissions: [],
  },

  // 12.1 Hang thanh vien
  {
    id: 121,
    name: "Chức năng cài đặt - Hạng thành viên",
    permissions: [
      { id: "12.1.1", title: "Xem danh sách hạng thành viên" },
    ],
    selectedPermissions: [],
  },

  // 12.2.1 Quan ly vai tro
  {
    id: 1221,
    name: "Chức năng cài đặt - Quản lý vai trò",
    permissions: [
      { id: "12.2.1.1", title: "Xem danh sách vai trò" },
      { id: "12.2.1.2", title: "Xóa vai trò" },
      { id: "12.2.1.3", title: "Cập nhật vai trò" },
      { id: "12.2.1.4", title: "Thêm vai trò" },
    ],
    selectedPermissions: [],
  },

  // 12.2.2 Tai khoan quan tri
  {
    id: 1222,
    name: "Chức năng cài đặt - Tài khoản quản trị",
    permissions: [
      { id: "12.2.2.1", title: "Xem danh sách tài khoản quản trị" },
      { id: "12.2.2.2", title: "Xóa tài khoản" },
      { id: "12.2.2.3", title: "Cập nhật tài khoản" },
      { id: "12.2.2.4", title: "Thêm tài khoản" },
    ],
    selectedPermissions: [],
  },

  // 12.3.1 Nganh
  {
    id: 1231,
    name: "Chức năng cài đặt - Danh mục ngành",
    permissions: [
      { id: "12.3.1.1", title: "Xem danh sách ngành" },
      { id: "12.3.1.2", title: "Xóa ngành" },
      { id: "12.3.1.3", title: "Cập nhật ngành" },
      { id: "12.3.1.4", title: "Thêm ngành" },
    ],
    selectedPermissions: [],
  },

  // 12.3.2 Linh vuc
  {
    id: 1232,
    name: "Chức năng cài đặt - Danh mục lĩnh vực",
    permissions: [
      { id: "12.3.2.1", title: "Xem danh sách lĩnh vực" },
      { id: "12.3.2.2", title: "Xóa lĩnh vực" },
      { id: "12.3.2.3", title: "Cập nhật lĩnh vực" },
      { id: "12.3.2.4", title: "Thêm lĩnh vực" },
    ],
    selectedPermissions: [],
  },

  // 12.3.3 Thi truong
  {
    id: 1233,
    name: "Chức năng cài đặt - Danh mục thị trường",
    permissions: [
      { id: "12.3.3.1", title: "Xem danh sách thị trường" },
      { id: "12.3.3.2", title: "Xóa thị trường" },
      { id: "12.3.3.3", title: "Cập nhật thị trường" },
      { id: "12.3.3.4", title: "Thêm thị trường" },
    ],
    selectedPermissions: [],
  },

  // 12.3.4 Khach hang muc tieu
  {
    id: 1234,
    name: "Chức năng cài đặt - Danh mục khách hàng mục tiêu",
    permissions: [
      { id: "12.3.4.1", title: "Xem danh sách khách hàng mục tiêu" },
      { id: "12.3.4.2", title: "Xóa KHMT" },
      { id: "12.3.4.3", title: "Cập nhật KHMT" },
      { id: "12.3.4.4", title: "Thêm KHMT" },
    ],
    selectedPermissions: [],
  },

  // 12.3.5 Chung chi
  {
    id: 1235,
    name: "Chức năng cài đặt - Danh mục chứng chỉ",
    permissions: [
      { id: "12.3.5.1", title: "Xem danh sách chứng chỉ" },
      { id: "12.3.5.2", title: "Xóa chứng chỉ" },
      { id: "12.3.5.3", title: "Cập nhật chứng chỉ" },
      { id: "12.3.5.4", title: "Thêm chứng chỉ" },
    ],
    selectedPermissions: [],
  },

  // 12.3.6 To chuc
  {
    id: 1236,
    name: "Chức năng cài đặt - Danh mục tổ chức",
    permissions: [
      { id: "12.3.6.1", title: "Xem danh sách tổ chức" },
      { id: "12.3.6.2", title: "Xóa tổ chức" },
      { id: "12.3.6.3", title: "Cập nhật tổ chức" },
      { id: "12.3.6.4", title: "Thêm tổ chức" },
    ],
    selectedPermissions: [],
  },

  // 12.3.7 Doanh nghiep
  {
    id: 1237,
    name: "Chức năng cài đặt - Danh mục doanh nghiệp",
    permissions: [
      { id: "12.3.7.1", title: "Xem danh sách doanh nghiệp" },
      { id: "12.3.7.2", title: "Xóa doanh nghiệp" },
      { id: "12.3.7.3", title: "Cập nhật doanh nghiệp" },
      { id: "12.3.7.4", title: "Thêm doanh nghiệp" },
    ],
    selectedPermissions: [],
  },

  // 12.4 Lien he
  {
    id: 124,
    name: "Chức năng cài đặt - Liên hệ",
    permissions: [
      { id: "12.4.1", title: "Xem thông tin liên hệ" },
      { id: "12.4.2", title: "Cập nhật thông tin liên hệ" },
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

// Tao ban sao chi co quyen xem theo danh sach ID nhom.
const createViewPermissions = (
  groupIds: number[],
): PermissionGroup[] =>
  createPermissionGroups().map((group) => ({
    ...group,
    selectedPermissions: groupIds.includes(group.id)
      ? group.permissions
          .filter((permission) => permission.title.startsWith("Xem"))
          .map((permission) => ({ ...permission }))
      : [],
  }));

// Danh sach ID noi bo cua tat ca nhom quyen.
const allGroupIds = createPermissionGroups().map((group) => group.id);

// Du lieu vai tro mau theo chuc nang du an.
export const initialRoles: Role[] = [
  {
    id: 1,
    code: "VT0001",
    name: "Quản trị viên",
    permissionGroups: createRolePermissions(allGroupIds),
  },
  {
    id: 2,
    code: "VT0002",
    name: "Quản lý hội viên",
    permissionGroups: createRolePermissions([1, 121]),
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
    permissionGroups: createViewPermissions([1, 2, 3, 4, 5, 6]),
  },
];
