
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "../CommitteeMemberSponsorHistory/CommitteeMemberSponsorHistory.css";
import "../CommitteeMemberFeeHistory/CommitteeMemberFeeHistory.css";

import Select from "../../components/Select/Select";
import Status from "../../components/Status/Status";
import Button from "../../components/Button/Button";
import Table, {
  type TableColumn,
} from "../../components/Table/Table";

import sponsorTotalIcon from "../../assets/icons/sponsor-total.svg";

import {
  partnerExists,
  getFeeRecords,
  YEAR_OPTIONS,
  type FeeRecord,
} from "../../data/partner-history.mock";

const formatNumber = (value: number) =>
  value.toLocaleString("vi-VN");

const width = (px: number) => `calc(${px}px * var(--s))`;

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
    render: (value) => formatNumber(Number(value ?? 0)),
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
      <Status
        text={record.status.label}
        status={record.status.type}
      />
    ),
  },
  {
    key: "note",
    title: "Ghi chú",
    dataIndex: "note",
    width: width(224),
    render: (value, record) =>
      value ? (
        <a
          className="cmfh-note"
          href={`/attachments/${record.id}.pdf`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {String(value)}
        </a>
      ) : (
      ""
      ),
    },
];

const PartnerFeeHistory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const found = partnerExists(id);

  const records = useMemo(
    () => (found && id ? getFeeRecords(id) : []),
    [found, id],
  );

  const [selectedYear, setSelectedYear] = useState("all");

  const filtered = useMemo(
    () =>
      records.filter(
        (record) =>
          selectedYear === "all" || record.year === selectedYear,
      ),
    [records, selectedYear],
  );

  const totalPaid = useMemo(
    () =>
      records
        .filter((record) => record.status.type === "success")
        .reduce((sum, record) => sum + record.amount, 0),
    [records],
  );

  if (!found) {
    return (
      <div className="cmfh">
        <div className="cmfh-card">
          <h1 className="cmfh-title">Lịch sử đóng hội phí</h1>

          <p className="cmsh-empty">
            Không tìm thấy đối tác với mã <strong>"{id}"</strong>.
          </p>

          <div className="cmsh-actions">
            <Button
              text="Hủy"
              primary={false}
              hover
              onClick={() => navigate("/customers/partners")}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cmfh">
      <div className="cmfh-card">
        <h1 className="cmfh-title">Lịch sử đóng hội phí</h1>

        <div className="cmsh-total">
          <img
            className="cmsh-total__icon"
            src={sponsorTotalIcon}
            alt=""
          />

          <div className="cmsh-total__text">
            <p className="cmsh-total__label">
              Tổng hội phí đã đóng
            </p>

            <p className="cmsh-total__value">
              {formatNumber(totalPaid)} VNĐ
            </p>
          </div>
        </div>

        <div className="cmfh-filter-row">
          <Select
            className="cmfh-year"
            label="Năm"
            options={YEAR_OPTIONS}
            value={selectedYear}
            onChange={(value) =>
              setSelectedYear(
                Array.isArray(value) ? value[0] ?? "all" : value,
              )
            }
          />
        </div>

        <Table
          className="cmfh-table"
          columns={columns}
          data={filtered}
          rowKey="id"
        />
      </div>
    </div>
  );
};

export default PartnerFeeHistory;
