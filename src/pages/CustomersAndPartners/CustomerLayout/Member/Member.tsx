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
import type { ActionMenuOption } from "../../../../components/ActionMenu/ActionMenu";
import { memberStatusOptions } from "../../../../data/committee.mock";
import { asString } from "../../../../utils/formatCustomer";
import { ALL } from "../../../../utils/optionsCustomer";
import { date, downloadCsv } from "../../../../utils/downloadCsvCustomer";
import {
  getCountCommittee,
  getCountCommitteeProps,
  getListCommittee,
  getListCommitteeProps,
} from "../../../../services/apiCommittee";
import { CommitteeMemberFormState } from "../../../../types/typesComittee";
import debounce from "lodash/debounce";
import { MainContext } from "../../../../layouts/MainScreen/MainScreen";
import { toast } from "../../../../utils/toast";
import useTablePagination from "../../../../hooks/useTablePagination";

const PAGE_SIZE = 6;

type CommitteeRow = {
  loginCode: string;
  name: string;
  email: string;
  organisation: string;
  position: string;
  isActive: boolean;
};

// Tạo danh sách mục menu hành động
const getMenuItems = (loginCode: string): ActionMenuOption[] => [
  {
    key: "detail",
    label: "Chi tiết",
    path: `/customers/committee-members/${loginCode}`,
  },
  {
    key: "edit",
    label: "Chỉnh sửa",
    path: `/customers/committee-members/${loginCode}/edit`,
  },
  {
    key: "sponsor-history",
    label: "Lịch sử tài trợ",
    path: `/customers/committee-members/${loginCode}/sponsor-history`,
  },
  {
    key: "fee-history",
    label: "Lịch sử đóng hội phí",
    path: `/customers/committee-members/${loginCode}/fee-history`,
  },
];

// Đổi trạng thái hoạt động (true/false) thành chữ hiển thị
const statusText = (isActive: boolean) =>
  isActive ? "Đang hoạt động" : "Ngưng hoạt động";

// handleToCommitteeRow: Ánh xạ danh sách form sang dữ liệu hiển thị trên bảng
const handleToCommitteeRow = (
  committees: CommitteeMemberFormState[]
): CommitteeRow[] => {
  return committees.map((item) => ({
    loginCode: item.loginCode,
    name: item.fullName,
    email: item.email,
    organisation: item.organisationName,
    position: item.position,
    isActive: item.activityStatus === "active",
  }));
};

// Trang danh sách thành viên Ban Chấp Hành: tìm kiếm, lọc, phân trang, xuất CSV và menu hành động
const Member = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const [committees, setCommittees] = useState<CommitteeMemberFormState[]>([]);

  const [status, setStatus] = useState(ALL);
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const { page, setPage } = useTablePagination();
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

  const rows = useMemo<CommitteeRow[]>(() => {
    return handleToCommitteeRow(committees);
  }, [committees]);

  // Tải danh sách Ban Chấp Hành từ API
  const getList = useCallback(
    async (
      {
        pageNumber = page,
        pageSize = PAGE_SIZE,
        status: selectedStatus = status,
        searchText = keyword,
        signal,
      }: getListCommitteeProps = {},
      skipSet?: boolean
    ) => {
      try {
        const list = await getListCommittee({
          pageNumber,
          pageSize,
          status: selectedStatus,
          searchText,
          signal,
        });
        if (skipSet) return list;
        setCommittees(list);
        return list;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi lấy danh sách ban chấp hành:", err);
      }
    },
    [page, status, keyword]
  );

  useEffect(() => {
    const controller = new AbortController();
    getList({ signal: controller.signal });
    return () => {
      controller.abort();
    };
  }, [getList]);

  // getCount: Đếm tổng số lượng cho phân trang
  const getCount = useCallback(
    async ({
      status: selectedStatus = status,
      searchText = keyword,
      signal,
    }: getCountCommitteeProps = {}) => {
      try {
        const count = await getCountCommittee({
          status: selectedStatus,
          searchText,
          signal,
        });
        setTotal(count);
        return count;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Lỗi lấy số lượng ban chấp hành:", err);
      }
    },
    [keyword, status]
  );
  useEffect(() => {
    const controller = new AbortController();
    getCount({ signal: controller.signal });
    return () => {
      controller.abort();
    };
  }, [getCount]);

  // Tạo hàm xử lý đổi bộ lọc: cập nhật giá trị lọc và quay về trang 1
  const onFilter =
    (setter: (value: string) => void) => (value: string | string[]) => {
      setter(asString(value));
      setPage(1);
    };

  // handleExportCsv: Xuất danh sách CSV toàn bộ dữ liệu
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
          "Mã",
          "Họ và tên",
          "Email",
          "Tên đơn vị",
          "Chức vụ",
          "Tình trạng hoạt động",
        ],
        ...handleToCommitteeRow(allData).map((item, index) => [
          String(index + 1),
          item.loginCode || "",
          item.name || "",
          item.email || "",
          item.organisation || "",
          item.position || "",
          statusText(item.isActive),
        ]),
      ];
      // Tải file về
      downloadCsv(`danh-sach-ban-chap-hanh-${date}.csv`, csvData);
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
  const importCsv = useCallback(
    async (_file: File) => {
      toast.info("Tính năng tạm thời tắt");
    },
    []
  );

  const importCsvRef = useRef(importCsv);
  useEffect(() => {
    importCsvRef.current = importCsv;
  }, [importCsv]);

  // Gắn các nút hành động vào thanh Header/MainScreen
  useEffect(() => {
    setActions([
      {
        type: "add",
        onClick: () => navigate("/customers/committee-members/create"),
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

  const columns: TableColumn<CommitteeRow>[] = [
    {
      key: "index",
      title: "STT",
      width: "calc(58px * var(--s))",
      align: "center",
      render: (_value, _record, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "code",
      title: "Mã",
      dataIndex: "loginCode",
      width: "calc(124px * var(--s))",
      align: "center",
    },
    {
      key: "name",
      title: "Họ và tên",
      dataIndex: "name",
    },
    {
      key: "email",
      title: "Email",
      dataIndex: "email",
    },
    {
      key: "organisation",
      title: "Tên đơn vị",
      dataIndex: "organisation",
    },
    {
      key: "position",
      title: "Chức vụ",
      dataIndex: "position",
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
      width: "calc(158px * var(--s))",
      align: "center",
      render: (_value, record) => (
        <ActionMenu
          variant="secondary"
          items={getMenuItems(record.loginCode)}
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
            label="Tình trạng hoạt động"
            filters={memberStatusOptions}
            value={status}
            onChange={onFilter(setStatus)}
          />
        </ListToolbar>
        <Table<CommitteeRow>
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
    </>
  );
};

export default Member;
