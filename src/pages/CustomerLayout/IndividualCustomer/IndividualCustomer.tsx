import React, {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate, useOutletContext } from "react-router-dom";
import Pagination from "../../../components/Pagination/Pagination";
import Filter from "../../../components/Filter/Filter";
import Status from "../../../components/Status/Status";
import Table from "../../../components/Table/Table";
import type { TableColumn } from "../../../components/Table/Table";
import ListToolbar from "../../../features/customers/ListToolBar/ListToolBar";
import {
  getCustomersState,
  subscribeCustomers,
  addIndividuals,
  emptyIndividual,
} from "../../../data/customers.mock";
import {
  boardTitleOptions,
  fieldOptions,
  industryOptions,
} from "../../../data/options.mock";
import { MainContext } from "../../../layouts/MainScreen/MainScreen";
import {
  ALL,
  filterList,
  labelOf,
  valueOf,
} from "../../../utils/optionsCustomer";
import { downloadCsv } from "../../../utils/downloadCsvCustomer";
import { parseCsv } from "../../../utils/parseCsvCustomer";

import styles from "../BusinessCustomer/BusinessCustomer.module.css";
import EllipsisIcon from "../../../assets/icons/u_ellipsis-v.svg";

const PAGE_SIZE = 6;
const MENU_HEIGHT = 4 * 40 + 8;

const menuItems: { label: string; path?: (id: string) => string }[] = [
  { label: "Chi tiết", path: (id) => `/customers/individual/${id}` },
  { label: "Chỉnh sửa", path: (id) => `/customers/individual/${id}/edit` },
  { label: "Lịch sử tài trợ" },
  { label: "Lịch sử đóng hội phí" },
];

type IndividualRow = {
  id: string;
  code: string;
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

const statusText = (isActive: boolean) =>
  isActive ? "Đang hoạt động" : "Ngưng hoạt động";

const IndividualCustomer = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const { individuals } = useSyncExternalStore(
    subscribeCustomers,
    getCustomersState,
  );

  const [industry, setIndustry] = useState(ALL);
  const [field, setField] = useState(ALL);
  const [boardTitle, setBoardTitle] = useState(ALL);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const [menu, setMenu] = useState<{
    id: string;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    const close = () => setMenu(null);
    document.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, []);

  const toggleMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation();
    if (menu?.id === id) {
      setMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const openUp = rect.bottom + MENU_HEIGHT > window.innerHeight;
    setMenu({
      id,
      left: rect.left + 30,
      top: openUp ? rect.top - MENU_HEIGHT : rect.bottom,
    });
  };

  const rows = useMemo<IndividualRow[]>(() => {
    const text = keyword.trim().toLowerCase();

    return individuals
      .map((c) => ({
        c,
        industryLabel: labelOf(industryOptions, c.industry),
        fieldLabel: labelOf(fieldOptions, c.field),
        boardTitleLabel:
          c.isBoard === "yes" ? labelOf(boardTitleOptions, c.boardTitle) : "",
      }))
      .filter(
        ({ c, industryLabel, fieldLabel, boardTitleLabel }) =>
          (industry === ALL || industryLabel === industry) &&
          (field === ALL || fieldLabel === field) &&
          (boardTitle === ALL || boardTitleLabel === boardTitle) &&
          (text === "" ||
            c.loginCode.toLowerCase().includes(text) ||
            c.fullName.toLowerCase().includes(text)),
      )
      .map(({ c, fieldLabel, boardTitleLabel }) => ({
        id: c.id,
        code: c.loginCode,
        name: c.fullName,
        position: c.position,
        unit: c.unit,
        field: fieldLabel,
        boardTitle: boardTitleLabel,
        isActive: c.isActive,
      }));
  }, [individuals, industry, field, boardTitle, keyword]);

  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const importCsv = async (file: File) => {
    const [, ...dataRows] = parseCsv(await file.text()); // bỏ dòng tiêu đề

    const existingCodes = new Set(individuals.map((c) => c.loginCode));
    const list = dataRows
      .map((cols) => {
        // cột: 0 STT | 1 Mã | 2 Họ tên | 3 Chức vụ | 4 Đơn vị | 5 Lĩnh vực | 6 Chức danh BCH | 7 Tình trạng
        const [
          ,
          code = "",
          fullName = "",
          position = "",
          unit = "",
          fieldLabel = "",
          boardTitleLabel = "",
          status = "",
        ] = cols.map((c) => c.trim());

        const boardTitle = valueOf(boardTitleOptions, boardTitleLabel);

        return {
          ...emptyIndividual(),
          loginCode: code,
          fullName,
          position,
          unit,
          field: valueOf(fieldOptions, fieldLabel),
          // có chức danh BCH hợp lệ thì là thành viên BCH
          isBoard: boardTitle ? ("yes" as const) : ("no" as const),
          boardTitle,
          isActive: status !== statusText(false),
        };
      })
      // bỏ dòng thiếu mã/tên và dòng trùng mã đã có
      .filter(
        (v) => v.loginCode && v.fullName && !existingCodes.has(v.loginCode),
      );

    const added = addIndividuals(list);
    setPage(1);
    alert(`Đã nhập ${added}/${dataRows.length} dòng.`);
  };

  useEffect(() => {
    setActions([
      {
        type: "add",
        onClick: () => navigate("/customers/individual/new"),
      },
      {
        type: "upload",
        onFileSelect: importCsv,
      },
      {
        type: "export",
        onClick: () =>
          downloadCsv("khach-hang-ca-nhan.csv", [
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
            ...rows.map((r, index) => [
              String(index + 1),
              r.code,
              r.name,
              r.position,
              r.unit,
              r.field,
              r.boardTitle,
              statusText(r.isActive),
            ]),
          ]),
      },
    ]);
    return () => setActions([]);
  }, [setActions, navigate, rows, individuals]);

  const onFilter = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const columns: TableColumn<IndividualRow>[] = [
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
      dataIndex: "code",
      width: "calc(140px * var(--s))",
      align: "center",
    },
    { key: "name", title: "Họ và tên", dataIndex: "name" },
    { key: "position", title: "Chức vụ", dataIndex: "position" },
    { key: "unit", title: "Đơn vị", dataIndex: "unit" },
    { key: "field", title: "Lĩnh vực", dataIndex: "field" },
    { key: "boardTitle", title: "Chức danh BCH", dataIndex: "boardTitle" },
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
        <button
          type="button"
          className={styles.actionButton}
          aria-label="Hành động"
          onClick={(e) => toggleMenu(e, record.id)}
        >
          <img src={EllipsisIcon} alt="" />
        </button>
      ),
    },
  ];

  return (
    <>
      <ListToolbar
        keyword={keyword}
        onKeywordChange={(value) => {
          setKeyword(value);
          setPage(1);
        }}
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

      <div className={styles.tableArea}>
        <Table<IndividualRow> columns={columns} data={pageRows} rowKey="id" />
      </div>

      <div className={styles.paginationArea}>
        <Pagination
          total={rows.length}
          currentPage={page}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </div>

      {menu &&
        createPortal(
          <div
            className={styles.menu}
            style={{ top: menu.top, left: menu.left }}
            onClick={(e) => e.stopPropagation()}
          >
            {menuItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className={styles.menuItem}
                onClick={() => {
                  setMenu(null);
                  if (item.path) navigate(item.path(menu.id));
                }}
              >
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
};

export default IndividualCustomer;
