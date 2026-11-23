import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "./FeeHistory.module.css";
import Filter from "../../../components/Filter/Filter";
import Search from "../../../components/Search/Search";
import Status, { type StatusType } from "../../../components/Status/Status";
import Button from "../../../components/Button/Button";
import Table, { type TableColumn } from "../../../components/Table/Table";
import type { SelectOption } from "../../../components/Select/Select";
import sponsorTotalIcon from "../../../assets/icons/sponsor-total.svg";
import { normalizeText } from "../../../utils/search";
import { useTableParams } from "../../../hooks/useTableParams";

import { getCommittee } from "../../../services/apiCommittee";
import { getEnterpriseCustomer } from "../../../services/apiEnterpriseCustomer";
import { getIndividualCustomer } from "../../../services/apiIndividualCustomer";
import { getListPartner, getPartnerByCode } from "../../../services/apiPartner";
import type { Partner } from "../../../types/typesPartner";
import { getPaymentStatus } from "../../../services/apiPayment";
import { getMemberFee } from "../../../services/apiMemberFee";

export type FeeStatus = { label: string; type: StatusType };

export type FeeRecord = {
  id: string;
  year: string;
  paidDate: string | null;
  amount: number | null;
  content: string | null;
  recipient: string | null;
  status: FeeStatus;
  note: string | null;
  attachmentUrl?: string;
  attachments?: File[];
};

export const YEAR_OPTIONS: SelectOption[] = [
  { label: "Tất cả", value: "" },
  ...[2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020].map((year) => ({
    label: String(year),
    value: String(year),
  })),
];

type FeeRow = FeeRecord & { amountLabel: string | null };

type MemberSummary = {
  name: string;
  email: string;
  activityStatus: { label: string; type: "success" | "error" };
};

type MemberRequest = {
  id?: string;
  status: "loading" | "ready" | "notFound" | "error";
  member?: MemberSummary;
};

type FeeHistoryProps = {
  variant: "committee" | "enterprise" | "individual" | "partner";
};

const searchFields: Array<keyof FeeRecord> = [
  "year",
  "paidDate",
  "amount",
  "content",
  "recipient",
  "note",
];

/* Định dạng số tiền theo tiếng Việt. */
const formatAmount = (value: number) => value.toLocaleString("vi-VN");

/* Co giãn các cột cố định theo hệ số thiết kế. */
const columnWidth = (value: number) => `calc(${value}px * var(--s))`;

const downloadFeeAttachment = (file: File) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  try {
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
};

const columns: TableColumn<FeeRow>[] = [
  {
    key: "year",
    title: "Năm",
    dataIndex: "year",
    width: columnWidth(139),
    align: "center",
  },
  {
    key: "paidDate",
    title: "Ngày đóng hội phí",
    dataIndex: "paidDate",
    width: columnWidth(206),
    align: "center",
  },
  {
    key: "amount",
    title: "Số tiền phải đóng (VNĐ)",
    dataIndex: "amountLabel",
    align: "right",
  },
  { key: "content", title: "Nội dung", dataIndex: "content" },
  { key: "recipient", title: "Người nhận", dataIndex: "recipient" },
  {
    key: "status",
    title: "Tình trạng",
    width: columnWidth(220),
    render: (_value, record) => (
      <Status text={record.status.label} status={record.status.type} />
    ),
  },
  {
    key: "note",
    title: "Ghi chú",
    dataIndex: "note",
    width: columnWidth(224),
    render: (_value, record) =>
      record.attachments?.length ? (
        <>
          {record.attachments.map((file, index) => (
            <React.Fragment
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            >
              {index > 0 && ", "}
              <button
                type="button"
                className={styles.note}
                onClick={() => downloadFeeAttachment(file)}
              >
                {file.name}
              </button>
            </React.Fragment>
          ))}
        </>
      ) : record.note ? (
        <a
          className={styles.note}
          href={record.attachmentUrl ?? `/attachments/${record.id}.pdf`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {record.note}
        </a>
      ) : null,
  },
];

/* Trang lịch sử đóng hội phí dùng chung cho hội viên, khách hàng và đối tác. */
const FeeHistory: React.FC<FeeHistoryProps> = ({ variant }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isCommittee = variant === "committee";

  const { search, searchInput, setSearchInput, filters, setFilter } =
    useTableParams({
      defaultFilters: {
        year: "",
      },
    });

  const [memberRequest, setMemberRequest] = useState<MemberRequest>({
    status: "loading",
  });
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [retry, setRetry] = useState(0);

  const listPath = useMemo(() => {
    switch (variant) {
      case "committee":
        return "/customers";
      case "enterprise":
        return "/customers/enterprise";
      case "individual":
        return "/customers/individual";
      case "partner":
        return "/customers/partners";
    }
  }, [variant]);

  const notFoundText = useMemo(() => {
    switch (variant) {
      case "committee":
        return "Không tìm thấy hội viên.";
      case "partner":
        return "Không tìm thấy đối tác.";
      default:
        return `Không tìm thấy khách hàng với mã "${id}".`;
    }
  }, [variant, id]);

  // Tải thông tin đối tượng và lịch sử hội phí tương ứng từ API
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setMemberRequest({ id, status: "loading" });

    const loadData = async () => {
      if (!id) {
        setMemberRequest({ id, status: "notFound" });
        return;
      }
      try {
        let memberSummary: MemberSummary | undefined;

        if (variant === "committee") {
          const res = await getCommittee(id);
          if (res && res.loginCode) {
            const isActive = res.activityStatus === "active";
            memberSummary = {
              name: res.fullName,
              email: res.email,
              activityStatus: {
                label: isActive ? "Đang hoạt động" : "Ngưng hoạt động",
                type: isActive ? "success" : "error",
              },
            };
          }
        } else if (variant === "enterprise") {
          const res = await getEnterpriseCustomer(id);
          if (res) {
            const isActive = res.isActive !== false;
            memberSummary = {
              name: res.nameVi || id,
              email: res.email || "",
              activityStatus: {
                label: isActive ? "Đang hoạt động" : "Ngưng hoạt động",
                type: isActive ? "success" : "error",
              },
            };
          }
        } else if (variant === "individual") {
          const res = await getIndividualCustomer(id);
          if (res) {
            const isActive = res.isActive !== false;
            memberSummary = {
              name: res.fullName || id,
              email: res.email || "",
              activityStatus: {
                label: isActive ? "Đang hoạt động" : "Ngưng hoạt động",
                type: isActive ? "success" : "error",
              },
            };
          }
        } else if (variant === "partner") {
          let matched: Partner | undefined;
          try {
            matched = await getPartnerByCode(id);
          } catch {
            const partners = await getListPartner({ searchText: id, pageSize: 50 });
            matched = partners.find(
              (p) =>
                p.loginCode?.toLowerCase() === id.toLowerCase() ||
                p.cardCode?.toLowerCase() === id.toLowerCase(),
            );
          }
          if (matched) {
            memberSummary = {
              name: matched.name || id,
              email: (matched as any).email || (matched as any).leaderEmail || "",
              activityStatus: {
                label: matched.isActive ? "Đang hoạt động" : "Ngưng hoạt động",
                type: matched.isActive ? "success" : "error",
              },
            };
          }
        }

        if (!active) return;

        // Tải lịch sử đóng phí từ Payment và MemberFee
        const [statuses, payments] = await Promise.all([
          getPaymentStatus(id, controller.signal).catch(() => []),
          getMemberFee(id, 1, 100, controller.signal).catch(() => []),
        ]);

        if (!active) return;

        const records: FeeRecord[] = [];
        const handledYears = new Set<number>();

        // Thêm các khoản đã thanh toán
        if (Array.isArray(payments)) {
          payments.forEach((p: any, index: number) => {
            const pYear = Number(p.year);
            if (!pYear || isNaN(pYear)) return;
            handledYears.add(pYear);
            records.push({
              id: `fee-paid-${pYear}-${index}`,
              year: String(pYear),
              paidDate: p.paymentDate
                ? p.paymentDate.slice(0, 10).split("-").reverse().join("/")
                : null,
              amount: Number(p.amountMoney) || null,
              content: p.note || `Nộp hội phí năm ${pYear}`,
              recipient: "Ban Thư ký HCA",
              status: { label: "Hoàn thành", type: "success" },
              note: p.billNumber || null,
            });
          });
        }

        // Thêm các năm từ bảng trạng thái đóng phí API (cả năm đã đóng và chưa đóng)
        if (Array.isArray(statuses)) {
          statuses.forEach((s: any) => {
            const sYear = Number(s.year);
            if (!sYear || isNaN(sYear)) return;
            if (!handledYears.has(sYear)) {
              handledYears.add(sYear);
              records.push({
                id: s.isPaid ? `fee-paid-${sYear}` : `fee-unpaid-${sYear}`,
                year: String(sYear),
                paidDate: null,
                amount: Number(s.amountOfMoney) || null,
                content: s.isPaid
                  ? `Nộp hội phí năm ${sYear}`
                  : `Chưa hoàn thành hội phí năm ${sYear}`,
                recipient: "Ban Thư ký HCA",
                status: s.isPaid
                  ? { label: "Hoàn thành", type: "success" }
                  : { label: "Chưa hoàn thành", type: "warning" },
                note: null,
              });
            }
          });
        }

        // Sắp xếp các năm giảm dần
        records.sort((a, b) => Number(b.year) - Number(a.year));
        setFeeRecords(records);

        setMemberRequest({
          id,
          status: "ready",
          member: memberSummary,
        });
      } catch {
        if (active) setMemberRequest({ id, status: "error" });
      }
    };

    void loadData();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, variant, retry]);

  const yearOptions = useMemo(() => {
    const yearsFromRecords = Array.from(
      new Set(feeRecords.map((record) => record.year)),
    ).sort((left, right) => Number(right) - Number(left));

    const options = [
      { label: "Tất cả", value: "" },
      ...yearsFromRecords.map((year) => ({ label: year, value: year })),
    ];

    return options.length > 1 ? options : YEAR_OPTIONS;
  }, [feeRecords]);
  const activeYear = yearOptions.some((option) => option.value === filters.year)
    ? filters.year
    : "";

  const filteredRecords = useMemo<FeeRow[]>(() => {
    const query = isCommittee ? normalizeText(search) : "";

    return feeRecords
      .filter((record) => {
        const yearMatches = !activeYear || record.year === activeYear;
        const keywordMatches =
          !query ||
          searchFields.some((field) =>
            normalizeText(String(record[field] ?? "")).includes(query),
          );

        return yearMatches && keywordMatches;
      })
      .map((record) => ({
        ...record,
        amountLabel:
          record.amount === null ? null : formatAmount(record.amount),
      }));
  }, [feeRecords, search, activeYear, isCommittee]);

  // Tổng hội phí đã đóng: tính trên toàn bộ các năm, chỉ tính khoản hoàn thành.
  const totalPaid = useMemo(
    () =>
      feeRecords
        .filter((record) => record.status.type === "success")
        .reduce((sum, record) => sum + (record.amount ?? 0), 0),
    [feeRecords],
  );

  const memberLoading =
    memberRequest.id !== id || memberRequest.status === "loading";
  const memberFailed =
    memberRequest.id === id && memberRequest.status === "error";
  const isFound = Boolean(memberRequest.member) || feeRecords.length > 0;

  if (memberLoading || memberFailed || !isFound) {
    return (
      <div className={styles.page}>
        <section className={styles.card} aria-busy={memberLoading}>
          <h1 className="h1">Lịch sử đóng hội phí</h1>
          <p className={styles.empty} role={memberFailed ? "alert" : "status"}>
            {memberLoading
              ? "Đang tải thông tin hội viên…"
              : memberFailed
                ? "Không thể tải thông tin hội viên. Vui lòng thử lại."
                : notFoundText}
          </p>
          {!memberLoading && (
            <div className={styles.actions}>
              <Button
                text={memberFailed ? "Thử lại" : "Quay lại danh sách"}
                onClick={() =>
                  memberFailed
                    ? setRetry((value) => value + 1)
                    : navigate(listPath)
                }
              />
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <h1 className="h1">Lịch sử đóng hội phí</h1>
        {memberRequest.member ? (
          <section className={styles.member} aria-label="Thông tin hội viên">
            <div className={styles.memberRow}>
              <span>Tên thành viên</span>
              <strong title={memberRequest.member.name}>
                {memberRequest.member.name || "-"}
              </strong>
            </div>
            <div className={styles.memberRow}>
              <span>Email</span>
              <strong title={memberRequest.member.email}>
                {memberRequest.member.email || "-"}
              </strong>
            </div>
            <div className={`${styles.memberRow} ${styles.memberRowStatus}`}>
              <span>Tình trạng hoạt động</span>
              <div className={styles.memberStatusValue}>
                <Status
                  text={memberRequest.member.activityStatus.label}
                  status={memberRequest.member.activityStatus.type}
                />
              </div>
            </div>
            <div className={styles.memberRow}>
              <span>Tổng hội phí đã đóng</span>
              <strong>{formatAmount(totalPaid)} VNĐ</strong>
            </div>
          </section>
        ) : (
          <div className={styles.total}>
            <img className={styles.totalIcon} src={sponsorTotalIcon} alt="" />
            <div className={styles.totalText}>
              <p className={styles.totalLabel}>Tổng hội phí đã đóng</p>
              <p className={styles.totalValue}>{formatAmount(totalPaid)} VNĐ</p>
            </div>
          </div>
        )}

        <div className={styles.filterRow}>
          <Filter
            className={styles.year}
            label="Năm"
            options={yearOptions}
            value={activeYear}
            onChange={(val) => setFilter("year", val)}
          />

          {isCommittee && (
            <Search
              className={styles.search}
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Từ khóa"
            />
          )}
        </div>

        <Table
          className={styles.table}
          columns={columns}
          data={filteredRecords}
          rowKey="id"
        />
      </section>
    </div>
  );
};

export default FeeHistory;
