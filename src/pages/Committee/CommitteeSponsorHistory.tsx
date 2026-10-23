import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Committee.css";
import Table, { type TableColumn } from "../../components/Table/Table";
import Search from "../../components/Search/Search";
import Button from "../../components/Button/Button";
import sponsorTotalIcon from "../../assets/icons/sponsor-total.svg";
import arrowRight from "../../assets/icons/arrow-right.svg";
import { memberRecords } from "../../data/committee.mock";
import { normalizeText } from "../../utils/search";
import {
  getSponsorHistoryForMember,
  type SponsorRecord,
} from "../../data/committee-sponsor.mock";

/* Các trường được đối chiếu từ khóa tìm kiếm */
const searchFields: Array<keyof SponsorRecord> = [
  "content",
  "product",
  "unit",
  "recipient",
  "quantity",
  "amount",
];

/* Tìm theo nội dung, số lượng và số tiền, không phân biệt dấu. */
const matchesKeyword = (record: SponsorRecord, keyword: string) => {
  const query = normalizeText(keyword);

  if (!query) return true;

  return searchFields.some((field) =>
    normalizeText(record[field]).includes(query),
  );
};

/* date lưu dạng ISO yyyy-MM-dd nên so sánh chuỗi là so sánh ngày */
const isWithinRange = (date: string, from: string, to: string) => {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
};

/* Hiển thị ngày ISO theo định dạng ngày/tháng/năm. */
const formatDate = (value: string) => {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

/* Định dạng số tiền và số lượng theo tiếng Việt. */
const formatNumber = (value: number) => value.toLocaleString("vi-VN");

/* Co giãn cột theo hệ số thiết kế. */
const columnWidth = (px: number) => `calc(${px}px * var(--s))`;

const columns: TableColumn<SponsorRecord>[] = [
  {
    key: "stt",
    title: "STT",
    width: columnWidth(58),
    align: "center",
    render: (_value, _record, index) => index + 1,
  },
  {
    key: "date",
    title: "Ngày đóng góp",
    dataIndex: "date",
    width: columnWidth(156),
    align: "center",
    render: (value) => formatDate(String(value ?? "")),
  },
  {
    key: "content",
    title: "Nội dung",
    dataIndex: "content",
    align: "left",
  },
  {
    key: "product",
    title: "Sản phẩm đóng góp",
    dataIndex: "product",
    width: columnWidth(179),
    align: "left",
  },
  {
    key: "unit",
    title: "Đơn vị",
    dataIndex: "unit",
    align: "center",
  },
  {
    key: "quantity",
    title: "Số lượng",
    dataIndex: "quantity",
    align: "right",
    render: (value) => formatNumber(Number(value ?? 0)),
  },
  {
    key: "amount",
    title: "Thành tiền (VNĐ)",
    dataIndex: "amount",
    width: columnWidth(191),
    align: "right",
    render: (value) => formatNumber(Number(value ?? 0)),
  },
  {
    key: "recipient",
    title: "Người nhận",
    dataIndex: "recipient",
    width: columnWidth(237),
    align: "left",
  },
  {
    key: "note",
    title: "Ghi chú",
    dataIndex: "note",
    width: columnWidth(266),
    align: "left",
    render: (_value, record) =>
      record.note ? (
        <a
          className="cmsh-note"
          href={record.attachmentUrl ?? `/attachments/${record.id}.pdf`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {record.note}
        </a>
      ) : null,
  },
];

/* Hiển thị lịch sử tài trợ, kể cả khi hội viên chưa có bản ghi. */
const CommitteeSponsorHistory: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const member = memberRecords.find((record) => record.id === id);
  const history = useMemo(() => getSponsorHistoryForMember(id), [id]);

  const [keyword, setKeyword] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  /* Ngày bắt đầu lớn hơn ngày kết thúc thì không áp dụng khoảng ngày */
  const isRangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const filteredRecords = useMemo(() => {
    return history.filter((record) => {
      if (!matchesKeyword(record, keyword)) return false;
      if (isRangeInvalid) return true;

      return isWithinRange(record.date, fromDate, toDate);
    });
  }, [history, keyword, fromDate, toDate, isRangeInvalid]);

  const totalAmount = useMemo(
    () => filteredRecords.reduce((sum, record) => sum + record.amount, 0),
    [filteredRecords],
  );

  if (!member) {
    return (
      <div className="cmsh">
        <div className="cmsh-card cmsh-card-empty">
          <h1 className="cmsh-title">Lịch sử tài trợ</h1>

          <p className="cmsh-empty">
            Không tìm thấy hội viên với mã <strong>"{id}"</strong>.
          </p>

          <div className="cmsh-actions">
            <Button
              text="Huỷ"
              primary={false}
              hover
              onClick={() => navigate("/customers")}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cmsh">
      <div className={`cmsh-card${history.length === 0 ? " cmsh-card-empty" : ""}`}>
        <h1 className="cmsh-title">Lịch sử tài trợ</h1>

        <div className="cmsh-total">
          <img className="cmsh-total-icon" src={sponsorTotalIcon} alt="" />

          <div className="cmsh-total-text">
            <p className="cmsh-total-label">Tổng đóng góp</p>
            <p className="cmsh-total-value">{formatNumber(totalAmount)} VNĐ</p>
          </div>
        </div>

        <div className="cmsh-filters">
          <span className="cmsh-filters-label">Ngày đóng góp</span>

          <div className="cmsh-filters-row">
            <div className="cmsh-date-range">
              <input
                className="cmsh-date-range-input"
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                aria-label="Ngày bắt đầu"
              />

              <img
                className="cmsh-date-range-arrow"
                src={arrowRight}
                alt=""
              />

              <input
                className="cmsh-date-range-input"
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                aria-label="Ngày kết thúc"
              />
            </div>

            <Search
              value={keyword}
              onChange={setKeyword}
              placeholder="Từ khóa"
              className="cmsh-search"
            />
          </div>

          {isRangeInvalid && (
            <span className="cmsh-filters-error" role="alert">
              Ngày bắt đầu không được lớn hơn ngày kết thúc. Khoảng ngày đang
              không được áp dụng.
            </span>
          )}
        </div>

        <Table
          className="cmsh-table"
          columns={columns}
          data={filteredRecords}
          rowKey="id"
        />

        {history.length === 0 && (
          <div className="cmsh-actions">
            <Button
              text="Huỷ"
              primary={false}
              hover
              onClick={() => navigate("/customers")}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CommitteeSponsorHistory;
