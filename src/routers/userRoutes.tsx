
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
        { label: "Quản lý người dùng", to: "/settings/users" },
      ],
    },
    children: [
      // Quan ly vai tro
      {
        index: true,
        element: <RoleManagement />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Quản lý vai trò", to: "/settings/users" },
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
            { label: "Quản lý vai trò", to: "/settings/users" },
            { label: "Thêm mới" },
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
            { label: "Quản lý vai trò", to: "/settings/users" },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "roles/:id/edit",
        element: <RoleForm />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            { label: "Quản lý vai trò", to: "/settings/users" },
            { label: "Chỉnh sửa" },
          ],
        },
      },

      // Tai khoan quan tri
      {
        path: "accounts",
        element: <AdminAccount />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            {
              label: "Tài khoản quản trị",
              to: "/settings/users/accounts",
            },
          ],
        },
      },
      {
        path: "accounts/create",
        element: <AdminForm />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings" },
            { label: "Quản lý người dùng", to: "/settings/users" },
            {
              label: "Tài khoản quản trị",
              to: "/settings/users/accounts",
            },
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
            {
              label: "Tài khoản quản trị",
              to: "/settings/users/accounts",
            },
            { label: "Chi tiết" },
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
            {
              label: "Tài khoản quản trị",
              to: "/settings/users/accounts",
            },
            { label: "Chỉnh sửa" },
          ],
        },
      },
    ],
  },
];
