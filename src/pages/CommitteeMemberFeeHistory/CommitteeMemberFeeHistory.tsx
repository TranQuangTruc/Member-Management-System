import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Search from "../../components/Search/Search";
import Select from "../../components/Select/Select";
import Status from "../../components/Status/Status";
import Table, { type TableColumn } from "../../components/Table/Table";
import {
  getFeeHistoryForMember,
  getMemberSummaryForMember,
  YEAR_OPTIONS,
  type FeeRecord,
} from "../../data/committee-member-fee-history.mock";
import "./CommitteeMemberFeeHistory.css";

const SEARCH_FIELDS: Array<keyof FeeRecord> = [
  "year",
  "paidDate",
  "amount",
  "content",
  "recipient",
  "note",
];

const normalize = (value: string) =>
  value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

const formatAmount = (value: number | null) =>
  value === null ? "-" : value.toLocaleString("vi-VN");

const width = (value: number) => `calc(${value}px * var(--s))`;

const columns: TableColumn<FeeRecord>[] = [
  {
    key: "year",
    title: "Năm",
    dataIndex: "year",
    width: width(139),
    align: "center",
  },
  {
    key: "paidDate",
    title: "Ngày đóng hội phí",
    dataIndex: "paidDate",
    width: width(206),
    align: "center",
  },
  {
    key: "amount",
    title: "Số tiền phải đóng (VNĐ)",
    dataIndex: "amount",
    align: "right",
    render: (value) => formatAmount(value as number | null),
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
    width: width(220),
    render: (_value, record) => (
      <Status text={record.status.label} status={record.status.type} />
    ),
  },
  {
    key: "note",
    title: "Ghi chú",
    dataIndex: "note",
    width: width(224),
    render: (value) => <span className="cmfh-note">{String(value ?? "")}</span>,
  },
];

const CommitteeMemberFeeHistory: React.FC = () => {
  const { id } = useParams();
  const [selectedYear, setSelectedYear] = useState("all");
  const [keyword, setKeyword] = useState("");
  const memberSummary = useMemo(() => getMemberSummaryForMember(id), [id]);
  const feeRecords = useMemo(() => getFeeHistoryForMember(id), [id]);

  const filteredRecords = useMemo(() => {
    const query = normalize(keyword);

    return feeRecords.filter((record) => {
      const yearMatches = selectedYear === "all" || record.year === selectedYear;
      const keywordMatches =
        !query ||
        SEARCH_FIELDS.some((field) =>
          normalize(String(record[field])).includes(query),
        );

      return yearMatches && keywordMatches;
    });
  }, [feeRecords, keyword, selectedYear]);

  return (
    <div className="cmfh">
      <div className="cmfh-card">
        <h1 className="cmfh-title">Lịch sử đóng hội phí</h1>

        <section className="cmfh-member" aria-label="Thông tin hội viên">
          <div className="cmfh-member__row">
            <span>Tên thành viên</span>
            <strong>{memberSummary.name}</strong>
          </div>
          <div className="cmfh-member__row">
            <span>Email</span>
            <strong>{memberSummary.email}</strong>
          </div>
          <div className="cmfh-member__row cmfh-member__row--status">
            <span>Tình trạng hoạt động</span>
            <div className="cmfh-member__status-value">
              <Status
                text={memberSummary.activityStatus.label}
                status={memberSummary.activityStatus.type}
              />
            </div>
          </div>
          <div className="cmfh-member__row">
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

export default CommitteeMemberFeeHistory;
