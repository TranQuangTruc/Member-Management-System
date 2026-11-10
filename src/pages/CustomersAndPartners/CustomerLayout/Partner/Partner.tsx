import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Pagination from "../../../../components/Pagination/Pagination";
import Filter from "../../../../components/Filter/Filter";
import Status from "../../../../components/Status/Status";
import Table from "../../../../components/Table/Table";
import type { TableColumn } from "../../../../components/Table/Table";
import ListToolbar from "../../../../features/Customers/ListToolBar/ListToolBar";
import ActionMenu from "../../../../components/ActionMenu/ActionMenu";
import ConfirmModal from "../../../../components/ConfirmModal/ConfirmModal";
import type { ActionMenuOption } from "../../../../components/ActionMenu/ActionMenu";
import { MainContext } from "../../../../layouts/MainScreen/MainScreen";
import { asString } from "../../../../utils/formatCustomer";
import { ALL } from "../../../../utils/optionsCustomer";
import { date, downloadCsv } from "../../../../utils/downloadCsvCustomer";
import debounce from "lodash/debounce";
import { toast } from "../../../../utils/toast";
import useTablePagination from "../../../../hooks/useTablePagination";
import {
  getCountPartner,
  getCountPartnerProps,
  getListPartner,
  getListPartnerProps,
} from "../../../../services/apiPartner";
import { Partner as PartnerType } from "../../../../types/typesPartner";

const PAGE_SIZE = 6;

type PartnerRow = {
  loginCode: string;
  cardCode: string;
  name: string;
  partnerType: string;
  category: string;
  isActive: boolean;
};

const PARTNER_TYPE_OPTIONS = [
  "Tất cả",
  "Đối tác cá nhân",
  "Đối tác doanh nghiệp",
];

const PARTNER_CATEGORY_OPTIONS = [
  "Tất cả",
  "Việt Nam",
  "Quốc tế",
];

// Tạo danh sách mục menu hành động
const getMenuItems = (loginCode: string): ActionMenuOption[] => [
  {
    key: "detail",
    label: "Chi tiết",
    path: `/customers/partners/${loginCode}/detail`,
  },
  {
    key: "edit",
    label: "Chỉnh sửa",
    path: `/customers/partners/${loginCode}/edit`,
  },
  {
    key: "sponsor-history",
    label: "Lịch sử tài trợ",
    path: `/customers/partners/${loginCode}/sponsor-history`,
  },
  {
    key: "fee-history",
    label: "Lịch sử đóng hội phí",
    path: `/customers/partners/${loginCode}/fee-history`,
  },
  {
    key: "delete",
    label: "Xóa",
    danger: true,
  },
];

// Đổi trạng thái hoạt động (true/false) thành chữ hiển thị
const statusText = (isActive: boolean) =>
  isActive ? "Đang hoạt động" : "Ngưng hoạt động";

// handleToPartnerRow: Ánh xạ danh sách đối tác sang dữ liệu hiển thị trên bảng
const handleToPartnerRow = (partners: PartnerType[]): PartnerRow[] => {
  return partners.map((item) => ({
    loginCode: item.loginCode,
    cardCode: item.cardCode || "",
    name: item.name,
    partnerType:
      item.partnerType === "individual"
        ? "Đối tác cá nhân"
        : "Đối tác doanh nghiệp",
    category: item.category === "intl" ? "Quốc tế" : "Việt Nam",
    isActive: Boolean(item.isActive),
  }));
};

// Trang danh sách đối tác: tìm kiếm, lọc, phân trang, xuất CSV và menu hành động
const Partner = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const [partners, setPartners] = useState<PartnerType[]>([]);
  const [typeFilter, setTypeFilter] = useState(ALL);
  const [categoryFilter, setCategoryFilter] = useState(ALL);
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const { page, setPage } = useTablePagination();
  const [deleteCode, setDeleteCode] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);
  const previousKeyword = useRef("");

  // debouncedSearch
  const debouncedSearch = useMemo(
    () =>
      debounce(
        (value: string) => {
          if (value === previousKeyword.current) return;
          previousKeyword.current = value;
          setKeyword(value);
          setPage(1);
        },
        500,
        {
          maxWait: 3000,
        }
      ),
    []
  );

  // handleSearch
  const handleSearch = (value: string) => {
    setSearchInput(value);
    debouncedSearch(value.trim());
  };
  // handleSearchKeyDown
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      debouncedSearch.flush();
    }
  };
  // Cleanup debounce
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);
  const rows = useMemo<PartnerRow[]>(() => {
    return handleToPartnerRow(partners);
  }, [partners]);

  // Tải danh sách đối tác từ API
  const getList = useCallback(
    async (
      {
        pageNumber = page,
        pageSize = PAGE_SIZE,
        isEnterprise = typeFilter,
        isInternational = categoryFilter,
        searchText = keyword,
        signal,
      }: getListPartnerProps = {},
      skipSet?: boolean
    ) => {
      try {
        const list = await getListPartner({
          pageNumber,
          pageSize,
          isEnterprise,
          isInternational,
          searchText,
          signal,
        });
        if (skipSet) return list;
        setPartners(list);
        return list;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi lấy danh sách đối tác:", err);
      }
    },
    [page, typeFilter, categoryFilter, keyword]
  );

  useEffect(() => {
    const controller = new AbortController();
    getList({ signal: controller.signal });
    return () => {
      controller.abort();
    };
  }, [getList]);

  // Đếm tổng số lượng đối tác từ API
  const getCount = useCallback(
    async ({
      isEnterprise = typeFilter,
      isInternational = categoryFilter,
      searchText = keyword,
      signal,
    }: getCountPartnerProps = {}) => {
      try {
        const count = await getCountPartner({
          isEnterprise,
          isInternational,
          searchText,
          signal,
        });
        setTotal(count);
        return count;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi đếm số lượng đối tác:", err);
      }
    },
    [typeFilter, categoryFilter, keyword]
  );

  useEffect(() => {
    const controller = new AbortController();
    getCount({ signal: controller.signal });
    return () => {
      controller.abort();
    };
  }, [getCount]);

  // Đổi bộ lọc: cập nhật giá trị lọc và đưa về trang 1
  const onFilter =
    (setter: (value: string) => void) => (value: string | string[]) => {
      setter(asString(value));
      setPage(1);
    };

  // Xác nhận xóa đối tác
  const handleConfirmDelete = async () => {
    if (!deleteCode) return;
    try {
      toast.info(`Tính năng xóa đối tác ${deleteCode} đang được phát triển.`);
    } catch (err: any) {
      console.error("Lỗi xóa đối tác:", err);
      toast.error(`Xóa đối tác thất bại: ${err?.message || err}`);
    } finally {
      setDeleteCode(null);
    }
  };

  // handleExportCsv: Xuất danh sách đối tác ra file CSV
  const handleExportCsv = useCallback(async () => {
    try {
      const totalCount = await getCount();
      if (!totalCount) {
        toast.warning("Không có dữ liệu để xuất!");
        return;
      }
      const allData = await getList(
        {
          pageNumber: 1,
          pageSize: totalCount,
        },
        true
      );
      if (!allData || allData.length === 0) {
        toast.warning("Không có dữ liệu để xuất!");
        return;
      }

      // Chuyển đổi dữ liệu sang định dạng bảng tiếng Việt
      const csvData = [
        [
          "STT",
          "Mã đối tác",
          "Tên đối tác",
          "Loại đối tác",
          "Phân loại",
          "Tình trạng hoạt động",
        ],
        ...handleToPartnerRow(allData).map((item, index) => [
          String(index + 1),
          item.loginCode || "",
          item.name || "",
          item.partnerType,
          item.category,
          statusText(item.isActive),
        ]),
      ];

      downloadCsv(`danh-sach-doi-tac-${date}.csv`, csvData);
      toast.success("Xuất file CSV thành công!");
    } catch (err: any) {
      console.error("Lỗi xuất file CSV:", err);
      toast.error(`Xuất file thất bại: ${err?.message || err}`);
    }
  }, [getCount, getList]);

  const handleExportCsvRef = useRef(handleExportCsv);
  useEffect(() => {
    handleExportCsvRef.current = handleExportCsv;
  }, [handleExportCsv]);

  // importCsv
  const importCsv = useCallback(async (_file: File) => {
    toast.info("Tính năng tạm thời tắt");
  }, []);

  const importCsvRef = useRef(importCsv);
  useEffect(() => {
    importCsvRef.current = importCsv;
  }, [importCsv]);

  // Cấu hình thanh hành động phía trên
  useEffect(() => {
    setActions([
      {
        type: "add",
        onClick: () => navigate("/customers/partners/create"),
      },
      {
        type: "upload",
        onFileSelect: (file) => importCsvRef.current(file),
      },
      {
        type: "export",
        onClick: () => handleExportCsvRef.current(),
      },
    ]);
    return () => setActions([]);
  }, [setActions, navigate]);

  const columns: TableColumn<PartnerRow>[] = [
    {
      key: "index",
      title: "STT",
      width: "calc(58px * var(--s))",
      align: "center",
      render: (_value, _record, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "code",
      title: "Mã đối tác",
      dataIndex: "loginCode",
      width: "calc(140px * var(--s))",
      align: "center",
    },
    {
      key: "name",
      title: "Tên đối tác",
      dataIndex: "name",
    },
    {
      key: "partnerType",
      title: "Loại đối tác",
      dataIndex: "partnerType",
      width: "calc(200px * var(--s))",
    },
    {
      key: "category",
      title: "Phân loại",
      dataIndex: "category",
      width: "calc(160px * var(--s))",
    },
    {
      key: "status",
      title: "Tình trạng hoạt động",
      width: "calc(185px * var(--s))",
      render: (_value, record) => (
        <Status
          status={record.isActive ? "success" : "error"}
          text={statusText(record.isActive)}
        />
      ),
    },
    {
      key: "actions",
      title: "Hành động",
      width: "calc(175px * var(--s))",
      align: "center",
      render: (_value, record) => (
        <ActionMenu
          variant="secondary"
          items={getMenuItems(record.loginCode)}
          onSelect={(key) => {
            if (key === "delete") {
              setDeleteCode(record.loginCode);
            }
          }}
        />
      ),
    },
  ];

  return (
    <>
      <div className="frame">
        <ListToolbar
          keyword={searchInput}
          onKeywordChange={handleSearch}
          onKeyDown={handleSearchKeyDown}
        >
          <Filter
            label="Loại đối tác"
            filters={PARTNER_TYPE_OPTIONS}
            value={typeFilter}
            onChange={onFilter(setTypeFilter)}
          />
          <Filter
            label="Phân loại"
            filters={PARTNER_CATEGORY_OPTIONS}
            value={categoryFilter}
            onChange={onFilter(setCategoryFilter)}
          />
        </ListToolbar>
        <Table<PartnerRow>
          columns={columns}
          data={rows}
          rowKey="loginCode"
        />
      </div>

      <div>
        <Pagination
          total={total}
          currentPage={page}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </div>

      <ConfirmModal
        open={Boolean(deleteCode)}
        type="danger"
        message={`Bạn có chắc chắn muốn xóa đối tác "${deleteCode}" không?`}
        onCancel={() => setDeleteCode(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default Partner;
