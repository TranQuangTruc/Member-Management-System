import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Search from "../../components/Search/Search";
import Select from "../../components/Select/Select";
import Status from "../../components/Status/Status";
import Table, { type TableColumn } from "../../components/Table/Table";
import { normalizeText } from "../../utils/search";
import {
  getFeeHistoryForMember,
  getMemberSummaryForMember,
  YEAR_OPTIONS,
  type FeeRecord,
} from "../../data/committee-fee.mock";
import "./Committee.css";

type FeeRow = FeeRecord & { amountLabel: string | null };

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
  {
    key: "content",
    title: "Nội dung",
    dataIndex: "content",
  },
  {
    key: "recipient",
    title: "Người nhận",
    dataIndex: "recipient",
  },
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
      record.note ? (
        <a
          className="cmfh-note"
          href={record.attachmentUrl ?? `/attachments/${record.id}.pdf`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {record.note}
        </a>
      ) : null,
  },
];

/* Hiển thị lịch sử hội phí đúng hội viên theo ID trên URL. */
const CommitteeFeeHistory: React.FC = () => {
  const { id } = useParams();
  const [selectedYear, setSelectedYear] = useState("all");
  const [keyword, setKeyword] = useState("");
  const memberSummary = useMemo(() => getMemberSummaryForMember(id), [id]);
  const feeRecords = useMemo(() => getFeeHistoryForMember(id), [id]);

  const filteredRecords = useMemo(() => {
    const query = normalizeText(keyword);

    return feeRecords.filter((record) => {
      const yearMatches = selectedYear === "all" || record.year === selectedYear;
      const keywordMatches =
        !query ||
        searchFields.some((field) =>
          normalizeText(String(record[field] ?? "")).includes(query),
        );

      return yearMatches && keywordMatches;
    }).map((record) => ({
      ...record,
      amountLabel: record.amount === null ? null : formatAmount(record.amount),
    }));
  }, [feeRecords, keyword, selectedYear]);

  if (!memberSummary) {
    return (
      <div className="cmfh">
        <div className="cmfh-card">
          <h1 className="cmfh-title">Lịch sử đóng hội phí</h1>
          <p className="cmfh-empty">Không tìm thấy hội viên.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cmfh">
      <div className="cmfh-card">
        <h1 className="cmfh-title">Lịch sử đóng hội phí</h1>

        <section className="cmfh-member" aria-label="Thông tin hội viên">
          <div className="cmfh-member-row">
            <span>Tên thành viên</span>
            <strong>{memberSummary.name}</strong>
          </div>
          <div className="cmfh-member-row">
            <span>Email</span>
            <strong>{memberSummary.email}</strong>
          </div>
          <div className="cmfh-member-row cmfh-member-row-status">
            <span>Tình trạng hoạt động</span>
            <div className="cmfh-member-status-value">
              <Status
                text={memberSummary.activityStatus.label}
                status={memberSummary.activityStatus.type}
              />
            </div>
          </div>
          <div className="cmfh-member-row">
            <span>Tổng hội phí đã đóng</span>
            <strong>{formatAmount(memberSummary.totalPaid)} VNĐ</strong>
          </div>
        </section>

        <div className="cmfh-filter-row">
          <Select
            className="cmfh-year"
            label="Năm"
            options={YEAR_OPTIONS}
            value={selectedYear}
            onChange={(value) =>
              setSelectedYear(Array.isArray(value) ? value[0] ?? "all" : value)
            }
          />

          <Search
            className="cmfh-search"
            value={keyword}
            onChange={setKeyword}
            placeholder="Từ khóa"
          />
        </div>

        <Table
          className="cmfh-table"
          columns={columns}
          data={filteredRecords}
          rowKey="id"
        />

      </div>
    </div>
  );
};

export default CommitteeFeeHistory;
