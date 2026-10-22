
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import Filter from "../../../components/Filter/Filter";
import Table, {
  type TableColumn,
} from "../../../components/Table/Table";
import Pagination from "../../../components/Pagination/Pagination";
import ActionMenu from "../../../components/ActionMenu/ActionMenu";
import ConfirmModal from "../../../components/ConfirmModal/ConfirmModal";
import Status from "../../../components/Status/Status";
import ListToolbar from "../../../features/customers/ListToolBar/ListToolBar";
import Button from "../../../components/Button/Button";

import {
  addPartner,
  deletePartner,
  getPartners,
  subscribePartners,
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

type PartnerRow = PartnerType & {
  categoryLabel: string;
};

type PartnerAction =
  | "detail"
  | "sponsor-history"
  | "fee-history"
  | "delete";

type ImportedPartnerRow = {
  partnerCode: string;
  cardCode: string;
  name: string;
  partnerType: "individual" | "company";
  category: "" | "vn" | "intl";
  isActive: boolean;
  error?: string;
};

const Partner = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();

  const partners = useSyncExternalStore(
    subscribePartners,
    getPartners,
    getPartners,
  );

  const [importedPartners, setImportedPartners] =   useState<
    ImportedPartnerRow[]
  >([]);

  const [showImportPreview, setShowImportPreview] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);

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

  // Chuan hoa du lieu phan loai de Table tu hien thi -- khi trong
const pagePartners = useMemo<PartnerRow[]>(() => {
  const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

  return filteredPartners
    .slice(startIndex, startIndex + PAGE_SIZE)
    .map((partner) => ({
      ...partner,
      categoryLabel:
        partner.category === "vn"
          ? "Việt Nam"
          : partner.category === "intl"
            ? "Quốc tế"
            : "",
    }));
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
          : "",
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

  const reader = new FileReader();

  reader.onload = () => {
    const content = String(reader.result ?? "").replace(/^\uFEFF/, "");

    // Doc CSV, ho tro gia tri nam trong dau ngoac kep
    const parseCsv = (text: string): string[][] => {
      const rows: string[][] = [];
      let row: string[] = [];
      let cell = "";
      let inQuotes = false;

      for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char === '"') {
          if (inQuotes && text[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === "," && !inQuotes) {
          row.push(cell.trim());
          cell = "";
        } else if (
          (char === "\n" || char === "\r") &&
          !inQuotes
        ) {
          if (char === "\r" && text[i + 1] === "\n") {
            i++;
          }

          row.push(cell.trim());

          if (row.some((value) => value !== "")) {
            rows.push(row);
          }

          row = [];
          cell = "";
        } else {
          cell += char;
        }
      }

      row.push(cell.trim());

      if (row.some((value) => value !== "")) {
        rows.push(row);
      }

      return rows;
    };

    const rows = parseCsv(content);

    if (rows.length < 2) {
      window.alert("File CSV không có dữ liệu để nhập.");
      return;
    }

    const headers = rows[0].map((header) =>
      header.trim().toLowerCase(),
    );

    const requiredHeaders = [
      "mã đối tác",
      "mã thẻ",
      "tên đối tác",
      "loại đối tác",
      "phân loại",
      "tình trạng hoạt động",
    ];

    const missingHeaders = requiredHeaders.filter(
      (header) => !headers.includes(header),
    );

    if (missingHeaders.length > 0) {
      window.alert(
        `File thiếu cột: ${missingHeaders.join(", ")}`,
      );
      return;
    }

    const getValue = (row: string[], header: string) =>
      row[headers.indexOf(header)]?.trim() ?? "";

    const currentPartners = getPartners();

    const importedRows: ImportedPartnerRow[] = rows
      .slice(1)
      .map((row) => {
        const partnerCode = getValue(row, "mã đối tác");
        const cardCode = getValue(row, "mã thẻ");
        const name = getValue(row, "tên đối tác");
        const typeText = getValue(row, "loại đối tác");
        const categoryText = getValue(row, "phân loại");
        const statusText = getValue(
          row,
          "tình trạng hoạt động",
        );

        const partnerType =
          typeText === "Đối tác cá nhân"
            ? "individual"
            : typeText === "Đối tác doanh nghiệp"
              ? "company"
              : null;

        const category =
          categoryText === "Việt Nam"
            ? "vn"
            : categoryText === "Quốc tế"
              ? "intl"
              : categoryText === "Không áp dụng"
                ? ""
                : null;

        const isActive =
          statusText === "Đang hoạt động"
            ? true
            : statusText === "Ngưng hoạt động"
              ? false
              : null;

        let error = "";

        if (!partnerCode || !cardCode || !name) {
          error = "Thiếu mã đối tác, mã thẻ hoặc tên đối tác.";
        } else if (
          currentPartners.some(
            (partner) => partner.partnerCode === partnerCode,
          )
        ) {
          error = "Mã đối tác đã tồn tại trong danh sách.";
        } else if (
          partnerType === null ||
          category === null ||
          isActive === null
        ) {
          error = "Loại đối tác, phân loại hoặc tình trạng không hợp lệ.";
        }

        return {
          partnerCode,
          cardCode,
          name,
          partnerType: partnerType ?? "individual",
          category: category ?? "",
          isActive: isActive ?? true,
          error: error || undefined,
        };
      });

    // Kiem tra trung ma ngay trong file CSV
    const seenCodes = new Set<string>();

    const validatedRows = importedRows.map((row) => {
      if (seenCodes.has(row.partnerCode) && row.partnerCode) {
        return {
          ...row,
          error: "Mã đối tác bị trùng trong file CSV.",
        };
      }

      seenCodes.add(row.partnerCode);
      return row;
    });

    setImportedPartners(validatedRows);
    setShowImportPreview(true);
  };

  reader.onerror = () => {
    window.alert("Không thể đọc file. Vui lòng thử lại.");
  };

  reader.readAsText(file, "UTF-8");
};

const handleConfirmImport = () => {
  const validRows = importedPartners.filter((row) => !row.error);

  if (validRows.length === 0) {
    window.alert("Không có dòng dữ liệu hợp lệ để nhập.");
    return;
  }

  validRows.forEach((row) => {
    addPartner({
      partnerCode: row.partnerCode,
      cardCode: row.cardCode,
      name: row.name,
      partnerType: row.partnerType,
      category: row.category,
      isActive: row.isActive,
    });
  });

  setImportedPartners([]);
  setShowImportPreview(false);
  setCurrentPage(1);

  window.alert(`Đã nhập thành công ${validRows.length} đối tác.`);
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
        navigate(`/customers/partners/${partner.id}/detail`);
        break;

      case "sponsor-history":
        navigate(`/customers/partners/${partner.id}/sponsor-history`);
        break;

      case "fee-history":
        navigate(`/customers/partners/${partner.id}/fee-history`);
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
  const columns: TableColumn<PartnerRow>[] = [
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
      align: "center",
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
      key: "categoryLabel",
      title: "Phân loại",
      width: "calc(120px * var(--s))",
      dataIndex: "categoryLabel",
    },
    {
      key: "isActive",
      title: "Tình trạng hoạt động",
      width: "21%",
      render: (_value, record) => (
        <div className={styles.statusWrapper}>
          <Status
            text={
              record.isActive
                ? "Đang hoạt động"
                : "Ngưng hoạt động"
            }
            status={record.isActive ? "success" : "error"}
          />
        </div>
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

  const importColumns: TableColumn<ImportedPartnerRow>[] = [
  {
    key: "partnerCode",
    title: "Mã đối tác",
    dataIndex: "partnerCode",
  },
  {
    key: "cardCode",
    title: "Mã thẻ",
    dataIndex: "cardCode",
  },
  {
    key: "name",
    title: "Tên đối tác",
    dataIndex: "name",
  },
  {
    key: "partnerType",
    title: "Loại đối tác",
    render: (_value, record) =>
      record.partnerType === "individual"
        ? "Đối tác cá nhân"
        : "Đối tác doanh nghiệp",
  },
  {
    key: "category",
    title: "Phân loại",
    render: (_value, record) =>
      record.category === "vn"
        ? "Việt Nam"
        : record.category === "intl"
          ? "Quốc tế"
          : "Không áp dụng",
  },
  {
    key: "isActive",
    title: "Tình trạng hoạt động",
    render: (_value, record) =>
      record.isActive ? "Đang hoạt động" : "Ngưng hoạt động",
  },
  {
    key: "error",
    title: "Kiểm tra dữ liệu",
    render: (_value, record) =>
      record.error ?? "Hợp lệ",
  },
];

  
  return (
    <>
      <div className="frame">
        {/* Bo loc va tim kiem */}
        <ListToolbar
          keyword={keyword}
          onKeywordChange={(value) => {
            setKeyword(value);
            setCurrentPage(1);
          }}
        >
          <Filter
            label="Loại đối tác"
            filters={[
              "Tất cả",
              "Đối tác cá nhân",
              "Đối tác doanh nghiệp",
            ]}
            value={typeFilter}
            onChange={(value) => {
              setTypeFilter(value);
              setCurrentPage(1);
            }}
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
            onChange={(value) => {
              setCategoryFilter(value);
              setCurrentPage(1);
            }}
          />
        </ListToolbar>

        {/* Bang danh sach doi tac */}
        <div className={styles.tableWrapper}>
  <Table
    columns={columns}
    data={pagePartners}
    rowKey="id"
    className={styles.partnerTable}
  />
</div>

{showImportPreview && (
  <div className={styles.importPreview}>
    <h3>Xem trước dữ liệu nhập từ file</h3>

    <div className={styles.tableWrapper}>
      <Table
        columns={importColumns}
        data={importedPartners}
        rowKey="partnerCode"
        className={styles.partnerTable}
      />
    </div>

    <div className={styles.importActions}>
  <Button
    text="Hủy"
    primary={false}
    onClick={() => {
      setShowImportPreview(false);
      setImportedPartners([]);
    }}
  />

  <Button
    text="Xác nhận nhập"
    primary={true}
    onClick={handleConfirmImport}
  />
</div>
  </div>
)}
      </div>

      {/* Phan trang */}
      <div className={styles.paginationArea}>
        <Pagination
          total={filteredPartners.length}
          currentPage={safeCurrentPage}
          pageSize={PAGE_SIZE}
          onChange={setCurrentPage}
        />
      </div>

      {/* Modal xac nhan xoa */}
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
    </>
  );

};

export default Partner;
