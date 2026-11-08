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
import {
  addressOptions,
  fieldOptions,
  marketOptions,
  targetCustomerOptions,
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
  deleteEnterpriseCustomer,
  getCountEnterprise,
  getCountEnterprisePros,
  getListEnterprise,
  getListEnterpriseProps,
} from "../../../../services/apiEnterpriseCustomer";
import { EnterpriseFormValues } from "../../../../types/typesCustomer";
import debounce from "lodash/debounce";

const PAGE_SIZE = 6;

type EnterpriseRow = {
  loginCode: string;
  nameVi: string;
  field: string;
  markets: string;
  targetCustomers: string;
  isActive: boolean;
};

const fieldFilterOptions = filterList(fieldOptions);
const marketFilterOptions = filterList(marketOptions);
const targetFilterOptions = filterList(targetCustomerOptions);
const addressFilterOptions = filterList(addressOptions);

// Tạo danh sách mục menu hành động
const getMenuItems = (loginCode: string): ActionMenuOption[] => [
  {
    key: "detail",
    label: "Chi tiết",
    path: `/customers/enterprise/${loginCode}`,
  },
  {
    key: "edit",
    label: "Chỉnh sửa",
    path: `/customers/enterprise/${loginCode}/edit`,
  },
  {
    key: "sponsor-history",
    label: "Lịch sử tài trợ",
    path: `/customers/enterprise/${loginCode}/sponsor-history`,
  },
  {
    key: "fee-history",
    label: "Lịch sử đóng hội phí",
    path: `/customers/enterprise/${loginCode}/fee-history`,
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

// handleToEnterpriseRow
const handleToEnterpriseRow = (
  enterprises: EnterpriseFormValues[]
): EnterpriseRow[] => {
  return enterprises.map((item) => ({
    loginCode: item.loginCode,
    nameVi: item.nameVi,
    field: labelOf(fieldOptions, item.field) || item.field || "",
    markets: (item.markets || [])
      .map((value) => labelOf(marketOptions, value) || value)
      .join(", "),
    targetCustomers: (item.targetCustomers || [])
      .map((value) => labelOf(targetCustomerOptions, value) || value)
      .join(", "),
    isActive: Boolean(item.isActive),
  }));
};

// Trang danh sách khách hàng doanh nghiệp: tìm kiếm, lọc, phân trang, nhập/xuất CSV và menu hành động.
const EnterpriseCustomer = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const [enterprises, setEnterprises] = useState<EnterpriseFormValues[]>([]);
  // const [loading, setLoading] = useState(false);

  const [field, setField] = useState(ALL);
  const [market, setMarket] = useState(ALL);
  const [target, setTarget] = useState(ALL);
  const [address, setAddress] = useState(ALL);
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
        }
      ),
    []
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

  const rows = useMemo<EnterpriseRow[]>(() => {
    return handleToEnterpriseRow(enterprises);
  }, [enterprises]);

  // Tải danh sách khách hàng doanh nghiệp từ API
  const getList = useCallback(
    async (
      {
        pageNumber = page,
        pageSize = PAGE_SIZE,
        field: selectedField = field,
        market: selectedMarket = market,
        targetCustomer = target,
        address: selectedAddress = address,
        searchText = keyword,
        signal,
      }: getListEnterpriseProps = {},
      skipSet?: boolean
    ) => {
      try {
        const list = await getListEnterprise({
          pageNumber: pageNumber,
          pageSize: pageSize,
          field: valueOf(fieldOptions, selectedField) || selectedField,
          market: valueOf(marketOptions, selectedMarket) || selectedMarket,
          targetCustomer:
            valueOf(targetCustomerOptions, targetCustomer) || targetCustomer,
          address: valueOf(addressOptions, selectedAddress) || selectedAddress,
          searchText: searchText,
          signal,
        });
        if (skipSet) return list;
        setEnterprises(list);
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi lấy danh sách doanh nghiệp:", err);
      }
    },
    [page, field, market, target, address, keyword]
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
      field: selectedField = field,
      market: selectedMarket = market,
      targetCustomer = target,
      address: selectedAddress = address,
      searchText = keyword,
      signal,
    }: getCountEnterprisePros = {}) => {
      try {
        const count = await getCountEnterprise({
          field: valueOf(fieldOptions, selectedField) || selectedField,
          market: valueOf(marketOptions, selectedMarket) || selectedMarket,
          targetCustomer:
            valueOf(targetCustomerOptions, targetCustomer) || targetCustomer,
          address: valueOf(addressOptions, selectedAddress) || selectedAddress,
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
    [keyword, field, market, target, address]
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

  // Xóa khách hàng doanh nghiệp
  const handleConfirmDelete = async () => {
    if (!deleteCode) return;
    try {
      await deleteEnterpriseCustomer(deleteCode);
      //lùi trang nếu vừa xóa dòng duy nhất còn lại của trang hiện tại (từ trang 2 trở đi)
      const isLastItemOnPage = enterprises.length === 1 && page > 1;
      const targetPage = isLastItemOnPage ? page - 1 : page;
      if (isLastItemOnPage) {
        setPage(targetPage);
      }
      await Promise.all([getList({ pageNumber: targetPage }), getCount()]);
    } catch (err: any) {
      console.error("Lỗi xóa doanh nghiệp:", err);
      alert(`Xóa thất bại: ${err?.message || err}`);
    } finally {
      setDeleteCode(null);
    }
  };

  //handleExportCsv
  const handleExportCsv = useCallback(async () => {
    try {
      const total = await getCount();
      if (!total) {
        alert("Không có dữ liệu để xuất!");
        return;
      }
      const allData = await getList(
        {
          pageNumber: 1,
          pageSize: total,
        },
        true
      );
      if (!allData || allData.length === 0) {
        alert("Không có dữ liệu để xuất!");
        return;
      }
      // 2. Chuyển đổi dữ liệu sang định dạng bảng tiếng Việt
      const csvData = [
        [
          "STT",
          "Mã Khách hàng",
          "Tên Khách hàng",
          "Lĩnh vực",
          "Thị trường",
          "Khách hàng mục tiêu",
          "Tình trạng hoạt động",
        ],
        ...handleToEnterpriseRow(allData).map((item, index) => [
          String(index + 1),
          item.loginCode || "",
          item.nameVi || "",
          item.field,
          item.markets,
          item.targetCustomers,
          statusText(item.isActive),
        ]),
      ];
      // 3. Tải file về
      downloadCsv(`danh-sach-doanh-nghiep-${date}.csv`, csvData);
    } catch (err: any) {
      console.error("Lỗi xuất file CSV:", err);
      alert(`Xuất file thất bại: ${err?.message || err}`);
    }
  }, [getCount, getList]);
  const handleExportCsvRef = useRef(handleExportCsv);
  useEffect(() => {
    handleExportCsvRef.current = handleExportCsv;
  }, [handleExportCsv]);

  // importCsv
  const importCsv = useCallback(
    async (file: File) => {
      alert("Tính tăng tạm thời tắt");
      //   try {
      //     const [, ...dataRows] = parseCsv(await file.text()); // bỏ dòng tiêu đề
      //     if (dataRows.length === 0) {
      //       alert("File CSV không có dữ liệu!");
      //       return;
      //     }
      //     //Set để lọc các dòng bị trùng mã trong cùng 1 file CSV
      //     const seenCodesInCsv = new Set<string>();
      //     const validList: EnterpriseFormValues[] = [];
      //     let invalidCount = 0;
      //     for (const cols of dataRows) {
      //       const [
      //         ,
      //         code = "",
      //         name = "",
      //         fieldLabel = "",
      //         markets = "",
      //         targets = "",
      //         status = "",
      //       ] = cols.map((c) => c.trim());
      //       // 1. Kiểm tra bắt buộc phải có Mã và Tên
      //       if (!code || !name) {
      //         invalidCount++;
      //         continue;
      //       }
      //       // 2. Chặn trùng mã ngay trong chính file CSV
      //       if (seenCodesInCsv.has(code)) {
      //         invalidCount++;
      //         continue;
      //       }
      //       seenCodesInCsv.add(code);
      //       // 3. Chuyển đổi nhãn tiếng Việt sang mã tiếng Anh để lưu vào DB
      //       validList.push({
      //         ...emptyEnterprise(),
      //         loginCode: code,
      //         nameVi: name,
      //         headOffice: "Chưa cập nhật",
      //         phone: "0000000000",
      //         email: `${code.toLowerCase()}@example.com`,
      //         password: "Password123!",
      //         field: valueOf(fieldOptions, fieldLabel) || fieldLabel,
      //         markets: valuesOf(marketOptions, markets),
      //         targetCustomers: valuesOf(targetCustomerOptions, targets),
      //         isActive: status !== statusText(false),
      //       });
      //     }
      //     if (validList.length === 0) {
      //       alert(
      //         "Không có dòng hợp lệ để nhập (file thiếu Mã/Tên hoặc toàn bộ bị trùng mã)!"
      //       );
      //       return;
      //     }
      //     // 4. Gửi lần lượt từng bản ghi lên Backend
      //     let successCount = 0;
      //     let failCount = 0;
      //     for (const item of validList) {
      //       try {
      //         await addEnterpriseCustomer(item);
      //         successCount++;
      //       } catch (err) {
      //         console.error(`Lỗi khi nhập khách hàng ${item.loginCode}:`, err);
      //         failCount++;
      //       }
      //     }
      //     // 5. Cập nhật lại giao diện về trang 1 và đếm lại tổng số lượng
      //     setPage(1);
      //     await Promise.all([getList({ pageNumber: 1 }), getCount()]);
      //     // 6. Báo cáo kết quả chi tiết cho người dùng
      //     let message = `Kết quả nhập CSV:\n- Nhập thành công: ${successCount}/${dataRows.length} dòng.`;
      //     if (failCount > 0) {
      //       message += `\n- Thất bại (có thể do mã đã tồn tại trong hệ thống): ${failCount} dòng.`;
      //     }
      //     if (invalidCount > 0) {
      //       message += `\n- Bỏ qua do thiếu dữ liệu hoặc trùng mã trong file: ${invalidCount} dòng.`;
      //     }
      //     alert(message);
      //   } catch (err: any) {
      //     console.error("Lỗi khi đọc file CSV:", err);
      //     alert(`Đọc file CSV thất bại: ${err?.message || err}`);
      //   }
    },
    // [getList, getCount]
    []
  );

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
        onClick: () => navigate("/customers/enterprise/new"),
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

  const columns: TableColumn<EnterpriseRow>[] = [
    {
      key: "index",
      title: "STT",
      width: "calc(58px * var(--s))",
      align: "center",
      render: (_value, _record, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "code",
      title: "Mã Khách hàng",
      dataIndex: "loginCode",
      width: "calc(140px * var(--s))",
      align: "center",
    },
    {
      key: "name",
      title: "Tên Khách hàng",
      dataIndex: "nameVi",
    },
    {
      key: "field",
      title: "Lĩnh vực",
      dataIndex: "field",
    },
    {
      key: "markets",
      title: "Thị trường",
      dataIndex: "markets",
    },
    {
      key: "targets",
      title: "Khách hàng mục tiêu",
      dataIndex: "targetCustomers",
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
            label="Lĩnh vực"
            filters={fieldFilterOptions}
            value={field}
            onChange={onFilter(setField)}
          />
          <Filter
            label="Thị trường"
            filters={marketFilterOptions}
            value={market}
            onChange={onFilter(setMarket)}
          />
          <Filter
            label="Khách hàng mục tiêu"
            filters={targetFilterOptions}
            value={target}
            onChange={onFilter(setTarget)}
          />
          <Filter
            label="Địa chỉ"
            filters={addressFilterOptions}
            value={address}
            onChange={onFilter(setAddress)}
          />
        </ListToolbar>
        <Table<EnterpriseRow>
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

export default EnterpriseCustomer;
