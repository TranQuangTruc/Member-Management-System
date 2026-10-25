import { useEffect, useState } from "react";
import {
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";

import TabNavigation from "../../components/TabNavigation/TabNavigation";
import { MainContext } from "../../layouts/MainScreen/MainScreen";

import { initialRoles } from "../../data/roles.mock";
import type { Role } from "../../types/typesRole";

import { initialAdminAccounts } from "../../data/adminAccount.mock";
import type { AdminAccount } from "../../types/typesAdminAccount";

export type UserPageContext = MainContext & {
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  accounts: AdminAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<AdminAccount[]>>;
};

const userTabs = [
  { label: "Quản lý vai trò", path: "/settings/users" },
  { label: "Tài khoản quản trị", path: "/settings/users/accounts" },
];

function User() {
  const context = useOutletContext<MainContext>();
  const location = useLocation();
  const navigate = useNavigate();

  const [roles, setRoles] = useState<Role[]>(() => [...initialRoles]);
  const [accounts, setAccounts] = useState<AdminAccount[]>(() => [
    ...initialAdminAccounts,
  ]);

  const currentPath = location.pathname;

  const isAdminAccount =
    currentPath === "/settings/users/accounts";

  const isAdminCreate =
    currentPath === "/settings/users/accounts/create";

  const isAdminEdit =
    /^\/settings\/users\/accounts\/\d+\/edit\/?$/.test(currentPath);

  const isAdminDetail =
    /^\/settings\/users\/accounts\/\d+\/?$/.test(currentPath);

  const isCreateRole =
    currentPath === "/settings/users/create";

  const isRoleEdit =
    /^\/settings\/users\/roles\/\d+\/edit\/?$/.test(currentPath);

  const isRoleDetail =
    /^\/settings\/users\/roles\/\d+\/?$/.test(currentPath);

  const isFormPage =
    isCreateRole ||
    isRoleDetail ||
    isRoleEdit ||
    isAdminCreate ||
    isAdminDetail ||
    isAdminEdit;

  // Cap nhat cac action tren header theo trang hien tai.
  useEffect(() => {
    if (isAdminAccount) {
      context.setActions([
        {
          type: "add",
          text: "Thêm tài khoản",
          onClick: () =>
            navigate("/settings/users/accounts/create"),
        },
      ]);
    } else if (isFormPage) {
      context.setActions([]);
    } else {
      context.setActions([
        {
          type: "add",
          text: "Thêm vai trò",
          onClick: () => navigate("/settings/users/create"),
        },
      ]);
    }

    return () => context.setActions([]);
  }, [
    context.setActions,
    isAdminAccount,
    isFormPage,
    navigate,
  ]);

  // Tra ve tieu de tuong ung voi route hien tai.
  const getTitle = () => {
    if (isAdminCreate) return "Thêm người dùng";
    if (isAdminEdit) return "Chỉnh sửa người dùng";
    if (isAdminDetail) return "Chi tiết người dùng";
    if (isAdminAccount) return "Danh sách người dùng";

    if (isCreateRole) return "Thêm vai trò";
    if (isRoleEdit) return "Chỉnh sửa vai trò";
    if (isRoleDetail) return "Chi tiết vai trò";

    return "Quản lý vai trò";
  };

  const pageContext: UserPageContext = {
    ...context,
    roles,
    setRoles,
    accounts,
    setAccounts,
  };

  return (
    <div
      className={`content ${
        isFormPage ? "content-form-page" : ""
      }`}
    >
      <h1 className="h1">{getTitle()}</h1>

      {!isFormPage && <TabNavigation tabs={userTabs} />}

      <Outlet context={pageContext} />
    </div>
  );
}

export default User;