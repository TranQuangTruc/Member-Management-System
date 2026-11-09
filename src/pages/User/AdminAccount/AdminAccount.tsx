import { useCallback, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import type { UserPageContext } from "../User";
import type { AdminAccount as AdminAccountModel } from "../../../types/typesAdminAccount";

import Table from "../../../components/Table/Table";
import type { TableColumn } from "../../../components/Table/Table";
import Pagination from "../../../components/Pagination/Pagination";
import ConfirmModal from "../../../components/ConfirmModal/ConfirmModal";
import Filter from "../../../components/Filter/Filter";
import Status from "../../../components/Status/Status";

import { searchItems } from "../../../utils/search";

import styles from "./AdminAccount.module.css";

import infoIcon from "../../../assets/icons/fi_info.svg";
import deleteIcon from "../../../assets/icons/ant-design_delete-outlined.svg";
import searchIcon from "../../../assets/icons/fi_search.svg";

const PAGE_SIZE = 6;

const STATUS_OPTIONS = ["Tất cả", "Đang hoạt động", "Ngưng hoạt động"];

// Them truong role de hien thi ten vai tro tren bang.
type AdminAccountRow = AdminAccountModel & {
  role?: string;
};

function AdminAccount() {
  const navigate = useNavigate();

  const { roles, accounts, setAccounts } = useOutletContext<UserPageContext>();

  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [roleFilter, setRoleFilter] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedAccount, setSelectedAccount] =
    useState<AdminAccountModel | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Tao danh sach ten vai tro de loc tai khoan.
  const roleOptions = useMemo(
    () => ["Tất cả", ...Array.from(new Set(roles.map((role) => role.name)))],
    [roles],
  );

  // Tim ten vai tro theo ID cua tai khoan.
  const getRoleName = useCallback(
    (roleId: number | null) => roles.find((role) => role.id === roleId)?.name,
    [roles],
  );

  // Loc tai khoan theo tu khoa, trang thai va vai tro.
  const filteredAccounts = useMemo(() => {
    const searchedAccounts = searchItems(accounts, keyword, (account) => [
      account.username,
      account.fullName,
      account.phone,
      getRoleName(account.roleId),
    ]);

    return searchedAccounts.filter((account) => {
      const matchesStatus =
        statusFilter === "Tất cả" ||
        (statusFilter === "Đang hoạt động" && account.isActive) ||
        (statusFilter === "Ngưng hoạt động" && !account.isActive);

      const matchesRole =
        roleFilter === "Tất cả" || getRoleName(account.roleId) === roleFilter;

      return matchesStatus && matchesRole;
    });
  }, [accounts, keyword, statusFilter, roleFilter, getRoleName]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAccounts.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  // Lay danh sach tai khoan theo trang hien tai.
  const paginatedAccounts = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;

    return filteredAccounts.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAccounts, safePage]);

  // Tao du lieu hien thi ten vai tro tren bang.
  const tableAccounts = useMemo<AdminAccountRow[]>(
    () =>
      paginatedAccounts.map((account) => ({
        ...account,
        role: getRoleName(account.roleId),
      })),
    [paginatedAccounts, getRoleName],
  );

  // Xu ly tim kiem va quay ve trang dau tien.
  const handleSearch = (value: string) => {
    setKeyword(value);
    setCurrentPage(1);
  };

  // Xu ly loc trang thai va quay ve trang dau tien.
  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Xu ly loc vai tro va quay ve trang dau tien.
  const handleRoleChange = (value: string) => {
    setRoleFilter(value);
    setCurrentPage(1);
  };

  // Mo hop thoai xac nhan xoa tai khoan.
  const handleDeleteClick = (account: AdminAccountModel) => {
    setSelectedAccount(account);
    setShowDeleteModal(true);
  };

  // Dong hop thoai va bo tai khoan dang chon.
  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setSelectedAccount(null);
  };

  // Xoa tai khoan va cap nhat trang hien tai.
  const handleDeleteConfirm = () => {
    if (!selectedAccount) return;

    const deletedId = selectedAccount.id;

    setAccounts((currentAccounts) =>
      currentAccounts.filter((account) => account.id !== deletedId),
    );

    setShowDeleteModal(false);
    setSelectedAccount(null);

    const remainingCount = filteredAccounts.filter(
      (account) => account.id !== deletedId,
    ).length;

    const nextTotalPages = Math.max(1, Math.ceil(remainingCount / PAGE_SIZE));

    setCurrentPage((page) => Math.min(page, nextTotalPages));
  };

  const columns: TableColumn<AdminAccountRow>[] = [
    {
      key: "index",
      title: "STT",
      width: "6%",
      align: "center",
      render: (_value, _account, index) =>
        (safePage - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "username",
      title: "Tên đăng nhập",
      dataIndex: "username",
      width: "15%",
    },
    {
      key: "fullName",
      title: "Tên người dùng",
      dataIndex: "fullName",
      width: "14%",
    },
    {
      key: "phone",
      title: "Số điện thoại",
      dataIndex: "phone",
      width: "13%",
    },
    {
      key: "role",
      title: "Vai trò",
      dataIndex: "role",
      width: "15%",
    },
    {
      key: "status",
      title: "Tình trạng hoạt động",
      width: "17%",
      render: (_value, account) => (
        <Status
          text={account.isActive ? "Đang hoạt động" : "Ngưng hoạt động"}
          status={account.isActive ? "success" : "error"}
        />
      ),
    },
    {
      key: "lastAccess",
      title: "Truy cập lần cuối",
      dataIndex: "lastAccess",
      width: "15%",
    },
    {
      key: "actions",
      title: "Hành động",
      width: "8%",
      align: "center",
      render: (_value, account) => (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Xem tài khoản ${account.username}`}
            title="Chi tiết"
            onClick={() => navigate(`/settings/users/accounts/${account.id}`)}
          >
            <img src={infoIcon} alt="" />
          </button>

          {account.isActive ? (
            <span className={styles.iconPlaceholder} aria-hidden="true" />
          ) : (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={`Xóa tài khoản ${account.username}`}
              title="Xóa"
              onClick={() => handleDeleteClick(account)}
            >
              <img src={deleteIcon} alt="" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="frame">
        <div className={styles.toolbarArea}>
          <div className={styles.filters}>
            <Filter
              label="Trạng thái hoạt động"
              filters={STATUS_OPTIONS}
              value={statusFilter}
              onChange={handleStatusChange}
              className={styles.filterItem}
            />

            <Filter
              label="Vai trò"
              filters={roleOptions}
              value={roleFilter}
              onChange={handleRoleChange}
              className={styles.filterItem}
            />
          </div>

          <div className={styles.searchWrapper}>
            <label className={styles.searchLabel}>Từ khóa</label>

            <div className={styles.searchField}>
              <input
                type="text"
                value={keyword}
                onChange={(e) => handleSearch(e.target.        value)}
                placeholder="Từ khóa"
                className={styles.searchInput}
              />

              <img src={searchIcon} alt="" className={styles.searchIcon} />
            </div>
          </div>
        </div>

        <Table<AdminAccountRow>
          columns={columns}
          data={tableAccounts}
          rowKey="id"
          className={styles.table}
        />
      </div>

      <Pagination
        total={filteredAccounts.length}
        currentPage={safePage}
        pageSize={PAGE_SIZE}
        onChange={setCurrentPage}
      />

      <ConfirmModal
        open={showDeleteModal}
        type="warning"
        message={`Bạn có chắc chắn muốn xóa tài khoản "${
          selectedAccount?.username ?? ""
        }" không?`}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}

export default AdminAccount;
