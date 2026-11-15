import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Table from "../../../components/Table/Table";
import type { TableColumn } from "../../../components/Table/Table";
import Pagination from "../../../components/Pagination/Pagination";
import ConfirmModal from "../../../components/ConfirmModal/ConfirmModal";
import Search from "../../../components/Search/Search";

import { searchItems } from "../../../utils/search";
import type { Role } from "../../../types/typesRole";
import { usePermission } from "../../../hooks/usePermission";
import { deleteRole, getRole } from "../../../services/apiRole";

import styles from "./RoleManagement.module.css";

import infoIcon from "../../../assets/icons/fi_info.svg";
import deleteIcon from "../../../assets/icons/ant-design_delete-outlined.svg";

const PAGE_SIZE = 6;

// Man hinh quan ly danh sach vai tro va phan quyen.
function RoleManagement() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState<Role[]>([]);
  const { hasPermission } = usePermission();

  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Tai danh sach vai tro tu he thong qua API.
  const fetchRoles = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const data = await getRole(signal);
        setRoles(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi lấy danh sách vai trò:", err);
      } finally {
        setLoading(false);
      }
    },
    [setRoles]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchRoles(controller.signal);
    return () => controller.abort();
  }, [fetchRoles]);

  // Tim theo ma va ten vai tro, khong phan biet dau tieng Viet.
  const filteredRoles = useMemo(
    () => searchItems(roles, keyword, (role) => [role.code, role.name]),
    [roles, keyword]
  );

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  // Lay toi da 6 dong cho trang hien tai.
  const paginatedRoles = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredRoles.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredRoles, safePage]);

  // Cap nhat tu khoa tim kiem va reset ve trang 1.
  const handleSearch = (value: string) => {
    setKeyword(value);
    setCurrentPage(1);
  };

  // Mo modal xac nhan xoa vai tro.
  const handleDeleteClick = (role: Role) => {
    setSelectedRole(role);
    setShowDeleteModal(true);
  };

  // Xac nhan xoa vai tro qua API va cap nhat lai danh sach.
  const handleDeleteConfirm = async () => {
    if (!selectedRole) return;

    try {
      await deleteRole(selectedRole.id);
      setRoles((currentRoles) =>
        currentRoles.filter((role) => role.id !== selectedRole.id)
      );

      setShowDeleteModal(false);
      setSelectedRole(null);

      setCurrentPage((page) =>
        Math.min(
          page,
          Math.max(
            1,
            Math.ceil(
              (filteredRoles.length -
                (filteredRoles.some((role) => role.id === selectedRole.id)
                  ? 1
                  : 0)) /
              PAGE_SIZE
            )
          )
        )
      );
    } catch (err) {
      console.error("Lỗi xóa vai trò:", err);
    }
  };

  const columns: TableColumn<Role>[] = [
    {
      key: "index",
      title: "STT",
      width: "7%",
      align: "center",
      render: (_value, role) =>
        filteredRoles.findIndex((item) => item.id === role.id) + 1,
    },
    {
      key: "code",
      title: "Mã vai trò",
      dataIndex: "code",
      width: "39%",
    },
    {
      key: "name",
      title: "Tên vai trò",
      dataIndex: "name",
      width: "39%",
    },
    {
      key: "actions",
      title: "Hành động",
      width: "15%",
      align: "center",
      render: (_value, role) => (
        <div className={styles.actions}>
          {hasPermission("13.1") && (
            <button
              type="button"
              className={styles["icon-button"]}
              aria-label={`Xem vai trò ${role.name}`}
              title="Chi tiết"
              onClick={() => navigate(`/settings/users/roles/${role.id}`)}
            >
              <img src={infoIcon} alt="" />
            </button>
          )}

          {hasPermission("13.2") && (
            <button
              type="button"
              className={styles["icon-button"]}
              aria-label={`Xóa vai trò ${role.name}`}
              title="Xóa"
              onClick={() => handleDeleteClick(role)}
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
          <div className={styles.searchWrapper}>
            <label className={styles.searchLabel}>Tìm kiếm</label>

            <Search
              value={keyword}
              onChange={handleSearch}
              placeholder="Từ khóa"
            />
          </div>
        </div>

        {/* Bang danh sach vai tro */}
        <div>
          <Table<Role>
            columns={columns}
            data={paginatedRoles}
            rowKey="id"
            className={styles.table}
            loading={loading}
          />
        </div>
      </div>

      {/* Phan trang */}
      <Pagination
        total={filteredRoles.length}
        currentPage={safePage}
        pageSize={PAGE_SIZE}
        onChange={setCurrentPage}
      />

      {/* Modal xac nhan xoa */}
      <ConfirmModal
        open={showDeleteModal}
        type="warning"
        message={`Bạn có chắc chắn muốn xóa vai trò "${selectedRole?.name ?? ""
          }" không?`}
        onCancel={() => {
          setShowDeleteModal(false);
          setSelectedRole(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}

export default RoleManagement;
