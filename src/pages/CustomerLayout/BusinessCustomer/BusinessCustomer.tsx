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
  addEnterprises,
  emptyEnterprise,
} from "../../../data/customers.mock";
import {
  addressOptions,
  fieldOptions,
  marketOptions,
  targetCustomerOptions,
} from "../../../data/options.mock";
import { MainContext } from "../../../layouts/MainScreen/MainScreen";
import { asString } from "../../../utils/formatCustomer";

import {
  ALL,
  filterList,
  labelOf,
  valueOf,
  valuesOf,
} from "../../../utils/optionsCustomer";
import { downloadCsv } from "../../../utils/downloadCsvCustomer";
import { parseCsv } from "../../../utils/parseCsvCustomer";

import styles from "./BusinessCustomer.module.css";

import EllipsisIcon from "../../../assets/icons/u_ellipsis-v.svg";

const PAGE_SIZE = 6;

const MENU_HEIGHT = 4 * 40 + 8;

const menuItems: { label: string; path?: (id: string) => string }[] = [
  { label: "Chi tiết", path: (id) => `/customers/enterprise/${id}` },
  { label: "Chỉnh sửa", path: (id) => `/customers/enterprise/${id}/edit` },
  { label: "Lịch sử tài trợ" },
  { label: "Lịch sử đóng hội phí" },
];

type BusinessRow = {
  id: string;
  code: string;
  name: string;
  field: string;
  markets: string;
  targets: string;
  isActive: boolean;
};

const fieldFilterOptions = filterList(fieldOptions);
const marketFilterOptions = filterList(marketOptions);
const targetFilterOptions = filterList(targetCustomerOptions);
const addressFilterOptions = filterList(addressOptions);

const statusText = (isActive: boolean) =>
  isActive ? "Đang hoạt động" : "Ngưng hoạt động";

const BusinessCustomer = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const { enterprises } = useSyncExternalStore(
    subscribeCustomers,
    getCustomersState,
  );

  const [field, setField] = useState(ALL);
  const [market, setMarket] = useState(ALL);
  const [target, setTarget] = useState(ALL);
  const [address, setAddress] = useState(ALL);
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

  const rows = useMemo<BusinessRow[]>(() => {
    const text = keyword.trim().toLowerCase();

    return enterprises
      .map((c) => ({
        c,
        fieldLabel: labelOf(fieldOptions, c.field),
        marketLabels: c.markets
          .map((v) => labelOf(marketOptions, v))
          .filter(Boolean),
        targetLabels: c.targetCustomers
          .map((v) => labelOf(targetCustomerOptions, v))
          .filter(Boolean),
      }))
      .filter(
        ({ c, fieldLabel, marketLabels, targetLabels }) =>
          (field === ALL || fieldLabel === field) &&
          (market === ALL || marketLabels.includes(market)) &&
          (target === ALL || targetLabels.includes(target)) &&
          (address === ALL || c.headOffice.includes(address)) &&
          (text === "" ||
            c.loginCode.toLowerCase().includes(text) ||
            c.nameVi.toLowerCase().includes(text)),
      )
      .map(({ c, fieldLabel, marketLabels, targetLabels }) => ({
        id: c.id,
        code: c.loginCode,
        name: c.nameVi,
        field: fieldLabel,
        markets: marketLabels.join(", "),
        targets: targetLabels.join(", "),
        isActive: c.isActive,
      }));
  }, [enterprises, field, market, target, address, keyword]);

  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const importCsv = async (file: File) => {
    const [, ...dataRows] = parseCsv(await file.text()); // bỏ dòng tiêu đề

    const existingCodes = new Set(enterprises.map((c) => c.loginCode));
    const list = dataRows
      .map((cols) => {
        const [
          ,
          code = "",
          name = "",
          fieldLabel = "",
          markets = "",
          targets = "",
          status = "",
        ] = cols.map((c) => c.trim());

        return {
          ...emptyEnterprise(),
          loginCode: code,
          nameVi: name,
          field: valueOf(fieldOptions, fieldLabel),
          markets: valuesOf(marketOptions, markets),
          targetCustomers: valuesOf(targetCustomerOptions, targets),
          isActive: status !== statusText(false),
        };
      })
      // bỏ dòng thiếu mã/tên và dòng trùng mã đã có
      .filter(
        (v) => v.loginCode && v.nameVi && !existingCodes.has(v.loginCode),
      );

    const added = addEnterprises(list);
    setPage(1);
    alert(`Đã nhập ${added}/${dataRows.length} dòng.`);
  };
  useEffect(() => {
    setActions([
      {
        type: "add",
        onClick: () => navigate("/customers/enterprise/new"),
      },
      {
        type: "upload",
        onFileSelect: importCsv,
      },
      {
        type: "export",
        onClick: () =>
          downloadCsv("khach-hang-doanh-nghiep.csv", [
            [
              "STT",
              "Mã Khách hàng",
              "Tên Khách hàng",
              "Lĩnh vực",
              "Thị trường",
              "Khách hàng mục tiêu",
              "Tình trạng hoạt động",
            ],
            ...rows.map((r, index) => [
              String(index + 1),
              r.code,
              r.name,
              r.field,
              r.markets,
              r.targets,
              statusText(r.isActive),
            ]),
          ]),
      },
    ]);
    return () => setActions([]);
  }, [setActions, navigate, rows, enterprises]);

  const onFilter =
    (setter: (value: string) => void) => (value: string | string[]) => {
      setter(asString(value));
      setPage(1);
    };

  const columns: TableColumn<BusinessRow>[] = [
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
    {
      key: "name",
      title: "Tên Khách hàng",
      dataIndex: "name",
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
      dataIndex: "targets",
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
      <div className={styles.tableArea}>
        <Table<BusinessRow> columns={columns} data={pageRows} rowKey="id" />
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

export default BusinessCustomer;
