import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate, useOutletContext } from "react-router-dom";

import Search from "../../../components/Search/Search";
import Filter from "../../../components/Filter/Filter";
import Table, {
  type TableColumn,
} from "../../../components/Table/Table";
import Pagination from "../../../components/Pagination/Pagination";
import ActionMenu from "../../../components/ActionMenu/ActionMenu";
import ConfirmModal from "../../../components/ConfirmModal/ConfirmModal";
import Status from "../../../components/Status/Status";

import {
  deletePartner,
  getPartners,
  subscribePartners,
  updatePartnerStatus,
} from "../../../data/partners.mock";

import type { Partner as PartnerType } from "../../../types/typesPartner";
import type {
  MainContext,
  PageAction,
} from "../../../layouts/MainScreen/MainScreen";

import styles from "./Partner.module.css";

import "../../../components/Search/Search.css";
import "../../../components/Filter/Filter.css";
import "../../../components/Status/Status.css";
import "../../../components/ActionMenu/ActionMenu.css";

const PAGE_SIZE = 6;

type PartnerAction =
  | "detail"
  | "sponsor-history"
  | "fee-history"
  | "delete";

const Partner = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();

  const partners = useSyncExternalStore(
    subscribePartners,
    getPartners,
    getPartners,
  );

  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);
  const [openStatusId, setOpenStatusId] = useState<string | null>(null);

  // Ref riêng cho nút trạng thái của từng đối tác
  const statusTriggerRefs = useRef<
    Record<string, HTMLButtonElement | null>
  >({});

  const statusMenuRef = useRef<HTMLDivElement | null>(null);

  const [statusMenuPosition, setStatusMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  // Cập nhật vị trí menu theo nút trạng thái đang được mở
  const updateStatusMenuPosition = () => {
    if (!openStatusId) return;

    const trigger = statusTriggerRefs.current[openStatusId];

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();

    setStatusMenuPosition({
      top: rect.bottom + 4,
      left: rect.left,
    });
  };

  useEffect(() => {
    if (!openStatusId) return;

    updateStatusMenuPosition();

    const handlePositionChange = () => {
      updateStatusMenuPosition();
    };

    window.addEventListener("resize", handlePositionChange);
    window.addEventListener("scroll", handlePositionChange, true);

    return () => {
      window.removeEventListener("resize", handlePositionChange);
      window.removeEventListener("scroll", handlePositionChange, true);
    };
  }, [openStatusId]);

  const [selectedPartner, setSelectedPartner] =
    useState<PartnerType | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Tìm kiếm và lọc đối tác
  const filteredPartners = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return partners.filter((partner) => {
      const matchesKeyword =
        !normalizedKeyword ||
        partner.partnerCode.toLowerCase().includes(normalizedKeyword) ||
        partner.name.toLowerCase().includes(normalizedKeyword) ||
        partner.cardCode.toLowerCase().includes(normalizedKeyword);

      const matchesType =
        typeFilter === "Tất cả" ||
        (typeFilter === "Đối tác cá nhân" &&
          partner.partnerType === "individual") ||
        (typeFilter === "Đối tác doanh nghiệp" &&
          partner.partnerType === "company");

      const matchesCategory =
        categoryFilter === "Tất cả" ||
        (categoryFilter === "Việt Nam" && partner.category === "vn") ||
        (categoryFilter === "Quốc tế" && partner.category === "intl") ||
        (categoryFilter === "Không áp dụng" && partner.category === "");

      return matchesKeyword && matchesType && matchesCategory;
    });
  }, [partners, keyword, typeFilter, categoryFilter]);

  // Về trang đầu khi thay đổi tìm kiếm hoặc bộ lọc
  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, typeFilter, categoryFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPartners.length / PAGE_SIZE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  // Dữ liệu hiển thị theo trang
  const pagePartners = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

    return filteredPartners.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredPartners, safeCurrentPage]);

  // Xuất danh sách đối tác ra CSV
  const handleExport = () => {
    const headers = [
      "STT",
      "Mã đối tác",
      "Tên đối tác",
      "Loại đối tác",
      "Phân loại",
      "Tình trạng hoạt động",
    ];

    const escapeCsv = (value: string) =>
      `"${value.replace(/"/g, '""')}"`;

    const rows = filteredPartners.map((partner, index) => [
      String(index + 1),
      partner.partnerCode,
      partner.name,
      partner.partnerType === "individual"
        ? "Đối tác cá nhân"
        : "Đối tác doanh nghiệp",
      partner.category === "vn"
        ? "Việt Nam"
        : partner.category === "intl"
          ? "Quốc tế"
          : "–",
      partner.isActive ? "Đang hoạt động" : "Ngưng hoạt động",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "danh-sach-doi-tac.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Nhận file CSV
  const handleUpload = (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      window.alert("Vui lòng chọn file CSV.");
      return;
    }

    window.alert(
      "Đã nhận file CSV. Chức năng nhập dữ liệu sẽ được nối tiếp sau.",
    );
  };

  // Các nút hành động trên trang
  useEffect(() => {
    const actions: PageAction[] = [
      {
        type: "add",
        onClick: () => navigate("/customers/partners/create"),
      },
      {
        type: "upload",
        onFileSelect: handleUpload,
      },
      {
        type: "export",
        onClick: handleExport,
      },
    ];

    setActions(actions);

    return () => setActions([]);
  }, [setActions, navigate, filteredPartners]);

  // Xử lý menu hành động
  const handlePartnerAction = (
    action: string,
    partner: PartnerType,
  ) => {
    switch (action as PartnerAction) {
      case "detail":
        window.alert("Trang chi tiết đối tác chưa được nối route.");
        break;

      case "sponsor-history":
        navigate(`/customers/partners/${partner.id}/sponsor-history`);
        break;

      case "fee-history":
        window.alert(
          "Trang lịch sử đóng hội phí chưa được nối route.",
        );
        break;

      case "delete":
        setSelectedPartner(partner);
        setShowDeleteModal(true);
        break;
    }
  };

  // Xác nhận xóa đối tác
  const handleConfirmDelete = () => {
    if (!selectedPartner) return;

    deletePartner(selectedPartner.id);
    setShowDeleteModal(false);
    setSelectedPartner(null);
  };

  // Cấu hình các cột
  const columns: TableColumn<PartnerType>[] = [
    {
      key: "stt",
      title: "STT",
      width: "6%",
      align: "center",
      render: (_value, _record, index) =>
        (safeCurrentPage - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "partnerCode",
      title: "Mã đối tác",
      dataIndex: "partnerCode",
      width: "12%",
    },
    {
      key: "name",
      title: "Tên đối tác",
      dataIndex: "name",
      width: "23%",
    },
    {
      key: "partnerType",
      title: "Loại đối tác",
      width: "18%",
      render: (_value, record) =>
        record.partnerType === "individual"
          ? "Đối tác cá nhân"
          : "Đối tác doanh nghiệp",
    },
    {
      key: "category",
      title: "Phân loại",
      width: "12%",
      render: (_value, record) =>
        record.category === "vn"
          ? "Việt Nam"
          : record.category === "intl"
            ? "Quốc tế"
            : "–",
    },
    {
      key: "isActive",
      title: "Tình trạng hoạt động",
      width: "21%",
      render: (_value, record) => (
        <>
          <div className={styles.statusWrapper}>
            <button
              ref={(element) => {
                statusTriggerRefs.current[record.id] = element;
              }}
              type="button"
              className={styles.statusTrigger}
              aria-expanded={openStatusId === record.id}
              onClick={() => {
                setOpenStatusId((current) =>
                  current === record.id ? null : record.id,
                );
              }}
            >
              <Status
                text={
                  record.isActive
                    ? "Đang hoạt động"
                    : "Ngưng hoạt động"
                }
                status={record.isActive ? "success" : "error"}
              />
            </button>
          </div>

          {openStatusId === record.id &&
            createPortal(
              <div
                ref={statusMenuRef}
                className={styles.statusMenu}
                style={{
                  position: "fixed",
                  top: statusMenuPosition.top,
                  left: statusMenuPosition.left,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    updatePartnerStatus(record.id, true);
                    setOpenStatusId(null);
                  }}
                >
                  <Status
                    text="Đang hoạt động"
                    status="success"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updatePartnerStatus(record.id, false);
                    setOpenStatusId(null);
                  }}
                >
                  <Status
                    text="Ngưng hoạt động"
                    status="error"
                  />
                </button>
              </div>,
              document.body,
            )}
        </>
      ),
    },
    {
      key: "actions",
      title: "Hành động",
      width: "8%",
      align: "center",
      render: (_value, record) => (
        <div className={styles.actionCell}>
          <ActionMenu
            variant="secondary"
            items={[
              { key: "detail", label: "Chi tiết" },
              {
                key: "sponsor-history",
                label: "Lịch sử tài trợ",
              },
              {
                key: "fee-history",
                label: "Lịch sử đóng hội phí",
              },
              {
                key: "delete",
                label: "Xóa",
                danger: true,
              },
            ]}
            onSelect={(action) =>
              handlePartnerAction(action, record)
            }
          />
        </div>
      ),
    },
  ];

  return (
    <section className={styles.page}>
      {/* Bộ lọc và tìm kiếm */}
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Filter
            label="Loại đối tác"
            filters={[
              "Tất cả",
              "Đối tác cá nhân",
              "Đối tác doanh nghiệp",
            ]}
            value={typeFilter}
            onChange={setTypeFilter}
          />

          <Filter
            label="Phân loại"
            filters={[
              "Tất cả",
              "Việt Nam",
              "Quốc tế",
              "Không áp dụng",
            ]}
            value={categoryFilter}
            onChange={setCategoryFilter}
          />
        </div>

        <div className={styles.search}>
          <Search
            value={keyword}
            onChange={setKeyword}
            placeholder="Từ khóa..."
          />
        </div>
      </div>

      {/* Bảng đối tác */}
      <div className={styles.tableWrapper}>
        <Table
          columns={columns}
          data={pagePartners}
          rowKey="id"
          className={styles.partnerTable}
        />
      </div>

      {/* Phân trang căn giữa */}
      <div className={styles.pagination}>
        <Pagination
          total={filteredPartners.length}
          currentPage={safeCurrentPage}
          pageSize={PAGE_SIZE}
          onChange={setCurrentPage}
        />
      </div>

      {/* Modal xác nhận xóa */}
      <ConfirmModal
        open={showDeleteModal}
        type="warning"
        message={`Bạn có chắc chắn muốn xóa đối tác "${selectedPartner?.name ?? ""}" không?`}
        onCancel={() => {
          setShowDeleteModal(false);
          setSelectedPartner(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
};

export default Partner;