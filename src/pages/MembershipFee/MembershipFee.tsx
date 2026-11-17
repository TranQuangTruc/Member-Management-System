
import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import DateRangePicker from "../../components/DateRangePicker/DateRangePicker";
import type { DateRangeValue } from "../../components/DateRangePicker/DateRangePicker";
import Filter, { FilterOption } from "../../components/Filter/Filter";
import Pagination from "../../components/Pagination/Pagination";
import Search from "../../components/Search/Search";
import Status from "../../components/Status/Status";
import Table from "../../components/Table/Table";
import type { TableColumn } from "../../components/Table/Table";
import AddMembershipFeeModal from "../../features/MembershipFee/AddMembershipFeeModal";
import MembershipFeeDetailModal from "../../features/MembershipFee/MembershipFeeDetailModal";
import type {
  MainContext,
  PageAction,
} from "../../layouts/MainScreen/MainScreen";
import { usePermission } from "../../hooks/usePermission";
import { useTableParams } from "../../hooks/useTableParams";
import {
  formatMembershipFeeAmount,
  membershipFeeStatusLabels,
} from "../../data/membership-fee.mock";
import type {
  PaymentRequest,
  PaymentSummary,
  SearchMember,
} from "../../types/typesMembershipFee";
import {
  getPayments,
  createPayment,
} from "../../services/apiPayment";
import { downloadCsv } from "../../utils/downloadCsvCustomer";
import { search as searchMembers } from "../../services/apiSearch";
import infoIcon from "../../assets/icons/fi_info.svg";
import styles from "./MembershipFee.module.css";

const MEMBERSHIP_FEE_PAGE_SIZE = 6;

const statusOptions: FilterOption[] = [
  { label: "Tất cả", value: "" },
  { label: membershipFeeStatusLabels.pending, value: "pending" },
  { label: membershipFeeStatusLabels.completed, value: "completed" },
];

type ListRow =
  | { kind: "fee"; fee: PaymentSummary }
  | { kind: "total"; amount: number };

// Lấy trạng thái hội phí theo số tiền còn phải thu.
const getPaymentStatus = (
  amount: number,
): "pending" | "completed" =>
  amount > 0 ? "pending" : "completed";

// Màn hình quản lý thu hội phí thành viên.
const MembershipFee = () => {
  const { setActions } = useOutletContext<MainContext>();
  const { hasPermission } = usePermission();

  const {
    page,
    setPage,
    search,
    searchInput,
    setSearchInput,
    filters,
    setFilter,
  } = useTableParams({
    defaultFilters: {
      status: "",
      startDate: "",
      endDate: "",
    },
  });

  const dateRange: DateRangeValue = {
    startDate: filters.startDate,
    endDate: filters.endDate,
  };

  const [records, setRecords] = useState<PaymentSummary[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<PaymentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedLoginCode, setSelectedLoginCode] = useState<string | null>(
    null,
  );
  const [notice, setNotice] = useState("");

  // Lấy danh sách hội phí và tìm kiếm thành viên Ban chấp hành.
  const fetchPayments = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setError("");

        const [paymentData, memberData] = await Promise.all([
          getPayments(signal),
          searchMembers({
            memberType: 1,
            pageNumber: 1,
            pageSize: 100,
            searchText: search,
            signal,
          }) as Promise<SearchMember[]>,
        ]);

        if (signal?.aborted) return;

        // Lưu toàn bộ dữ liệu Payment để dùng trong form thêm hội phí.
        setPaymentRecords(paymentData);

        // Ghép thông tin thành viên với số tiền còn phải thu.
        const paymentMap = new Map(
          paymentData.map((payment) => [payment.loginCode, payment]),
        );

        const mergedRecords = memberData.flatMap((member) => {
          const payment = paymentMap.get(member.loginCode);

          if (!payment) return [];

          return [
            {
              ...payment,
              fullName: member.memberName,
              email: member.email,
            },
          ];
        });

        setRecords(mergedRecords);
      } catch (error) {
        if (
          signal?.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách hội phí.",
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [search],
  );

  // Tải lại danh sách khi từ khóa tìm kiếm thay đổi.
  useEffect(() => {
    const controller = new AbortController();

    fetchPayments(controller.signal);

    return () => controller.abort();
  }, [fetchPayments]);

  // Lọc danh sách hội phí theo trạng thái.
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const status = getPaymentStatus(record.haveToPay);
      return !filters.status || status === filters.status;
    });
  }, [records, filters.status]);

  // Tính tổng số tiền còn phải thu.
  const total = useMemo(
    () =>
      filteredRecords.reduce(
        (sum, record) => sum + record.haveToPay,
        0,
      ),
    [filteredRecords],
  );

  const currentPage = Math.min(
    page,
    Math.max(
      1,
      Math.ceil(filteredRecords.length / MEMBERSHIP_FEE_PAGE_SIZE),
    ),
  );

  const tableRows: ListRow[] =
    filteredRecords.length > 0
      ? [
          ...filteredRecords
            .slice(
              (currentPage - 1) * MEMBERSHIP_FEE_PAGE_SIZE,
              currentPage * MEMBERSHIP_FEE_PAGE_SIZE,
            )
            .map((fee): ListRow => ({ kind: "fee", fee })),
          { kind: "total", amount: total },
        ]
      : [];

  // Gửi nhiều khoản thanh toán và tải lại danh sách.
  const handleAddMembershipFee = async (payments: PaymentRequest[]) => {
    await Promise.all(
      payments.map((payment) => createPayment(payment)),
    );

    await fetchPayments();

    setIsAddOpen(false);
    setNotice("Đã thêm hội phí thành công.");
  };

  // Xuất danh sách hội phí ra file CSV.
  const handleExport = useCallback(() => {
    downloadCsv("quan-ly-hoi-phi.csv", [
      [
        "STT",
        "Mã thành viên",
        "Tên thành viên",
        "Số điện thoại",
        "Số tiền phải thu",
        "Trạng thái",
      ],
      ...filteredRecords.map((record, index) => [
        String(index + 1),
        record.loginCode,
        record.fullName,
        record.phoneNumber,
        String(record.haveToPay),
        membershipFeeStatusLabels[getPaymentStatus(record.haveToPay)],
      ]),
      ["", "", "Tổng cộng", "", String(total), ""],
    ]);
  }, [filteredRecords, total]);

  // Cập nhật các hành động theo quyền của người dùng.
  useEffect(() => {
    const actions: PageAction[] = [];

    if (hasPermission("8.2")) {
      actions.push({
        type: "add",
        text: "Thêm mới",
        onClick: () => setIsAddOpen(true),
      });
    }

    if (hasPermission("8.1")) {
      actions.push({
        type: "export",
        text: "Xuất file (.csv)",
        onClick: handleExport,
      });
    }

    setActions(actions);

    return () => setActions([]);
  }, [setActions, handleExport, hasPermission]);

  const columns: TableColumn<ListRow>[] = [
    {
      key: "index",
      title: "STT",
      width: "5%",
      align: "center",
      render: (_, row, index) =>
        row.kind === "fee"
          ? (currentPage - 1) * MEMBERSHIP_FEE_PAGE_SIZE + index + 1
          : "",
    },
    {
      key: "name",
      title: "Tên Khách hàng",
      width: "23.5%",
      render: (_, row) =>
        row.kind === "fee" ? row.fee.fullName : "Tổng cộng",
    },
    {
      key: "phone",
      title: "Số điện thoại",
      width: "15%",
      render: (_, row) =>
        row.kind === "fee" ? row.fee.phoneNumber : "",
    },
    {
      key: "amount",
      title: "Số tiền phải thu",
      width: "20%",
      align: "right",
      render: (_, row) =>
        formatMembershipFeeAmount(
          row.kind === "fee" ? row.fee.haveToPay : row.amount,
        ),
    },
    {
      key: "status",
      title: "Trạng thái",
      width: "20%",
      render: (_, row) =>
        row.kind === "fee" ? (
          <Status
            text={
              membershipFeeStatusLabels[
                getPaymentStatus(row.fee.haveToPay)
              ]
            }
            status={row.fee.haveToPay > 0 ? "error" : "success"}
            className={styles.feeStatus}
          />
        ) : (
          ""
        ),
    },
    {
      key: "action",
      title: "Hành động",
      width: "16.5%",
      align: "center",
      render: (_, row) => {
        if (row.kind !== "fee" || !hasPermission("8.1")) {
          return "";
        }

        return (
          <button
            type="button"
            className={styles.infoButton}
            aria-label={`Chi tiết hội phí của ${row.fee.fullName}`}
            onClick={() => setSelectedLoginCode(row.fee.loginCode)}
          >
            <img className={styles.infoIcon} src={infoIcon} alt="" />
          </button>
        );
      },
    },
  ];

  return (
    <section
      className={`content ${styles.page}`}
      aria-labelledby="membership-fee-title"
    >
      <h1 id="membership-fee-title" className="h1">
        Quản lý hội phí
      </h1>

      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <DateRangePicker
            label="Thời gian"
            value={dateRange}
            onChange={(val) => {
              setFilter("startDate", val.startDate);
              setFilter("endDate", val.endDate);
            }}
          />

          <Filter
            label="Trạng thái"
            options={statusOptions}
            value={filters.status}
            className={styles.statusFilter}
            onChange={(val) => setFilter("status", val)}
          />
        </div>

        <Search
          value={searchInput}
          placeholder="Từ khóa"
          className={styles.search}
          onChange={setSearchInput}
        />
      </div>

      {notice && (
        <p role="status" className={styles.notice}>
          {notice}
        </p>
      )}

      {error && (
        <p role="alert" className={styles.notice}>
          {error}
        </p>
      )}

      {isLoading ? (
        <p role="status">Đang tải danh sách hội phí...</p>
      ) : (
        <Table
          columns={columns}
          data={tableRows}
          rowKey={(row) =>
            row.kind === "fee" ? row.fee.loginCode : "total"
          }
          className={styles.table}
          hasTotalRow
        />
      )}

      <Pagination
        total={filteredRecords.length}
        currentPage={currentPage}
        onChange={setPage}
        pageSize={MEMBERSHIP_FEE_PAGE_SIZE}
        className={styles.pagination}
      />

      <AddMembershipFeeModal
        open={isAddOpen}
        records={paymentRecords}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddMembershipFee}
      />

      <MembershipFeeDetailModal
        open={selectedLoginCode !== null}
        loginCode={selectedLoginCode}
        onClose={() => setSelectedLoginCode(null)}
      />
    </section>
  );
};

export default MembershipFee;
