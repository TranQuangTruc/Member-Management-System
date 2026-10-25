
import type { RouteObject } from "react-router-dom";

import User from "../pages/User/User";
import RoleManagement from "../pages/User/RoleManagement/RoleManagement";
import RoleForm from "../pages/User/RoleManagement/RoleForm";
import RoleDetail from "../pages/User/RoleManagement/RoleDetail";
import AdminAccount from "../pages/User/AdminAccount/AdminAccount";
import AdminForm from "../pages/User/AdminAccount/AdminForm";
import AdminDetail from "../pages/User/AdminAccount/AdminDetail";

export const userRoutes: RouteObject[] = [
  {
    path: "settings/users",
    element: <User />,
    handle: {
      breadcrumbs: [
        { label: "Cài đặt", to: "/settings" },
        { label: "Quản lý người dùng" },
      ],
    },
    children: [
      {
        index: true,
        element: <RoleManagement />,
      },
      {
        path: "accounts",
        element: <AdminAccount />,
      },
      {
        path: "accounts/create",
        element: <AdminForm />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "accounts/:id",
        element: <AdminDetail />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Chi tiết người dùng" },
          ],
        },
      },
      {
        path: "accounts/:id/edit",
        element: <AdminDetail />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Chỉnh sửa người dùng" },
          ],
        },
      },
      {
        path: "create",
        element: <RoleForm />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Thêm vai trò" },
          ],
        },
      },
      {
        path: "roles/:id",
        element: <RoleDetail />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Chi tiết vai trò" },
          ],
        },
      },
      {
      path: "roles/:id/edit",
      element: <RoleForm />,
      handle: {
        breadcrumbs: [
          { label: "Cài đặt", to: "/settings" },
          {
            label: "Quản lý người dùng",
            to: "/settings/users",
          },
          { label: "Chỉnh sửa vai trò" },
          ],
        },
      },
    ],
  },
];
