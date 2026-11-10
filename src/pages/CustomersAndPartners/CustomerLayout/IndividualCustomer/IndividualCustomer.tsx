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
import styles from "../CustomerList.module.css";
import type { TableColumn } from "../../../../components/Table/Table";
import ListToolbar from "../../../../features/Customers/ListToolBar/ListToolBar";
import ActionMenu from "../../../../components/ActionMenu/ActionMenu";
import ConfirmModal from "../../../../components/ConfirmModal/ConfirmModal";
import type { ActionMenuOption } from "../../../../components/ActionMenu/ActionMenu";
import {
  boardTitleOptions,
  fieldOptions,
  industryOptions,
} from "../../../../data/options.mock";
import { asString } from "../../../../utils/formatCustomer";
import {
  ALL,
  filterList,
  labelOf,
  valueOf,
} from "../../../../utils/optionsCustomer";
import { date, downloadCsv } from "../../../../utils/downloadCsvCustomer";
import {
  deleteIndividualCustomer,
  getCountIndividual,
  getCountIndividualProps,
  getListIndividual,
  getListIndividualProps,
} from "../../../../services/apiIndividualCustomer";
import { IndividualFormValues } from "../../../../types/typesCustomer";
import debounce from "lodash/debounce";
import { MainContext } from "../../../../layouts/MainScreen/MainScreen";
import { toast } from "../../../../utils/toast";

const PAGE_SIZE = 6;

type IndividualRow = {
  loginCode: string;
  name: string;
  position: string;
  unit: string;
  field: string;
  boardTitle: string;
  isActive: boolean;
};

const industryFilterOptions = filterList(industryOptions);
const fieldFilterOptions = filterList(fieldOptions);
const boardTitleFilterOptions = filterList(boardTitleOptions);

// Tạo danh sách mục menu hành động
const getMenuItems = (loginCode: string): ActionMenuOption[] => [
  {
    key: "detail",
    label: "Chi tiết",
    path: `/customers/individual/${loginCode}`,
  },
  {
    key: "edit",
    label: "Chỉnh sửa",
    path: `/customers/individual/${loginCode}/edit`,
  },
  {
    key: "sponsor-history",
    label: "Lịch sử tài trợ",
    path: `/customers/individual/${loginCode}/sponsor-history`,
  },
  {
    key: "fee-history",
    label: "Lịch sử đóng hội phí",
    path: `/customers/individual/${loginCode}/fee-history`,
  },
  {
    key: "delete",
    label: "Xóa",
    danger: true,
  },
];

// Đổi trạng thái hoạt động (true/false) thành chữ hiển thị.
const statusText = (isActive: boolean) =>
  isActive ? "Đang hoạt động" : "Ngưng hoạt động";

// handleToIndividualRow
const handleToIndividualRow = (
  individuals: IndividualFormValues[],
): IndividualRow[] => {
  return individuals.map((item) => ({
    loginCode: item.loginCode,
    name: item.fullName,
    position: item.position,
    unit: item.unit,
    field: labelOf(fieldOptions, item.field) || item.field || "",
    boardTitle:
      item.isBoard === "yes"
        ? labelOf(boardTitleOptions, item.boardTitle) || item.boardTitle || ""
        : "",
    isActive: Boolean(item.isActive),
  }));
};

// Trang danh sách khách hàng cá nhân: tìm kiếm, lọc, phân trang, nhập/xuất CSV và menu hành động.
const IndividualCustomer = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const [individuals, setIndividuals] = useState<IndividualFormValues[]>([]);

  const [industry, setIndustry] = useState(ALL);
  const [field, setField] = useState(ALL);
  const [boardTitle, setBoardTitle] = useState(ALL);
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [deleteCode, setDeleteCode] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);
  const previousKeyword = useRef("");

  //debouncedSearch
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
        },
      ),
    [],
  );
  //handleSearch
  const handleSearch = (value: string) => {
    setSearchInput(value);
    debouncedSearch(value.trim());
  };
  //handleSearchKeyDown
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      debouncedSearch.flush();
    }
  };
  //Cleanup debounce
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const rows = useMemo<IndividualRow[]>(() => {
    return handleToIndividualRow(individuals);
  }, [individuals]);

  // Tải danh sách khách hàng cá nhân từ API
  const getList = useCallback(
    async (
      {
        pageNumber = page,
        pageSize = PAGE_SIZE,
        industry: selectedIndustry = industry,
        field: selectedField = field,
        boardTitle: selectedBoardTitle = boardTitle,
        searchText = keyword,
        signal,
      }: getListIndividualProps = {},
      skipSet?: boolean,
    ) => {
      try {
        const list = await getListIndividual({
          pageNumber: pageNumber,
          pageSize: pageSize,
          industry:
            valueOf(industryOptions, selectedIndustry) || selectedIndustry,
          field: valueOf(fieldOptions, selectedField) || selectedField,
          boardTitle:
            valueOf(boardTitleOptions, selectedBoardTitle) ||
            selectedBoardTitle,
          searchText: searchText,
          signal,
        });
        if (skipSet) return list;
        setIndividuals(list);
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi lấy danh sách cá nhân:", err);
      }
    },
    [page, industry, field, boardTitle, keyword],
  );
  useEffect(() => {
    const controller = new AbortController();
    getList({ signal: controller.signal });
    return () => {
      controller.abort();
    };
  }, [getList]);

  // getCount
  const getCount = useCallback(
    async ({
      industry: selectedIndustry = industry,
      field: selectedField = field,
      boardTitle: selectedBoardTitle = boardTitle,
      searchText = keyword,
      signal,
    }: getCountIndividualProps = {}) => {
      try {
        const count = await getCountIndividual({
          industry:
            valueOf(industryOptions, selectedIndustry) || selectedIndustry,
          field: valueOf(fieldOptions, selectedField) || selectedField,
          boardTitle:
            valueOf(boardTitleOptions, selectedBoardTitle) ||
            selectedBoardTitle,
          searchText: searchText,
          signal,
        });
        setTotal(count);
        return count;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.log(err);
      }
    },
    [keyword, industry, field, boardTitle],
  );
  useEffect(() => {
    const controller = new AbortController();
    getCount({ signal: controller.signal });
    return () => {
      controller.abort();
    };
  }, [getCount]);

  // Tạo hàm xử lý đổi bộ lọc: cập nhật giá trị lọc và quay về trang 1.
  const onFilter =
    (setter: (value: string) => void) => (value: string | string[]) => {
      setter(asString(value));
      setPage(1);
    };

  // Xóa khách hàng cá nhân
  const handleConfirmDelete = async () => {
    if (!deleteCode) return;
    try {
      await deleteIndividualCustomer(deleteCode);
      toast.success(`Đã xóa khách hàng cá nhân ${deleteCode} thành công!`);
      //lùi trang nếu vừa xóa dòng duy nhất còn lại của trang hiện tại (từ trang 2 trở đi)
      const isLastItemOnPage = individuals.length === 1 && page > 1;
      const targetPage = isLastItemOnPage ? page - 1 : page;
      if (isLastItemOnPage) {
        setPage(targetPage);
      }
      await Promise.all([getList({ pageNumber: targetPage }), getCount()]);
    } catch (err: any) {
      console.error("Lỗi xóa khách hàng cá nhân:", err);
      toast.error(`Xóa khách hàng cá nhân thất bại: ${err?.message || err}`);
    } finally {
      setDeleteCode(null);
    }
  };

  //handleExportCsv
  const handleExportCsv = useCallback(async () => {
    try {
      const total = await getCount();
      if (!total) {
        toast.warning("Không có dữ liệu để xuất!");
        return;
      }
      const allData = await getList(
        {
          pageNumber: 1,
          pageSize: total,
        },
        true,
      );
      if (!allData || allData.length === 0) {
        toast.warning("Không có dữ liệu để xuất!");
        return;
      }
      // 2. Chuyển đổi dữ liệu sang định dạng bảng tiếng Việt
      const csvData = [
        [
          "STT",
          "Mã Khách hàng",
          "Họ và tên",
          "Chức vụ",
          "Đơn vị",
          "Lĩnh vực",
          "Chức danh BCH",
          "Tình trạng hoạt động",
        ],
        ...handleToIndividualRow(allData).map((item, index) => [
          String(index + 1),
          item.loginCode || "",
          item.name || "",
          item.position || "",
          item.unit || "",
          item.field || "",
          item.boardTitle || "",
          statusText(item.isActive),
        ]),
      ];
      // 3. Tải file về
      downloadCsv(`danh-sach-ca-nhan-${date}.csv`, csvData);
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

  //1.0 giữ dữ liệu mới nhất mà không làm trigger lại useEffect của setActions
  const rowsRef = useRef(rows);
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);
  const importCsvRef = useRef(importCsv);
  useEffect(() => {
    importCsvRef.current = importCsv;
  }, [importCsv]);
  //1.1 chỉ chạy 1 lần khi vào trang
  useEffect(() => {
    setActions([
      {
        type: "add",
        onClick: () => navigate("/customers/individual/new"),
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

  const columns: TableColumn<IndividualRow>[] = [
    {
      key: "index",
      title: "STT",
      width: "6%",
      align: "center",
      render: (_value, _record, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "code",
      title: "Mã Khách hàng",
      dataIndex: "loginCode",
      width: "14%",
      align: "center",
    },
    {
      key: "name",
      title: "Họ và tên",
      dataIndex: "name",
      width: "11%",
    },
    {
      key: "position",
      title: "Chức vụ",
      dataIndex: "position",
      width: "9%",
    },
    {
      key: "unit",
      title: "Đơn vị",
      dataIndex: "unit",
      width: "8%",
    },
    {
      key: "field",
      title: "Lĩnh vực",
      dataIndex: "field",
      width: "9%",
    },
    {
      key: "boardTitle",
      title: "Chức danh BCH",
      dataIndex: "boardTitle",
      width: "14%",
    },
    {
      key: "status",
      title: "Tình trạng hoạt động",
      width: "18%",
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
      width: "11%",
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
      <div className={`frame ${styles.list} ${styles.toolbar767}`}>
        <ListToolbar
          keyword={searchInput}
          onKeywordChange={handleSearch}
          onKeyDown={handleSearchKeyDown}
        >
          <Filter
            label="Ngành nghề"
            filters={industryFilterOptions}
            value={industry}
            onChange={onFilter(setIndustry)}
          />
          <Filter
            label="Lĩnh vực"
            filters={fieldFilterOptions}
            value={field}
            onChange={onFilter(setField)}
          />
          <Filter
            label="Chức danh BCH"
            filters={boardTitleFilterOptions}
            value={boardTitle}
            onChange={onFilter(setBoardTitle)}
          />
        </ListToolbar>
        <Table<IndividualRow>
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
        message={`Bạn có chắc chắn muốn xóa khách hàng "${deleteCode}" không?`}
        onCancel={() => setDeleteCode(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default IndividualCustomer;
