import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../CommitteeMemberSponsorHistory/CommitteeMemberSponsorHistory.css";
import Table, { type TableColumn } from "../../components/Table/Table";
import Search from "../../components/Search/Search";
import Button from "../../components/Button/Button";
import sponsorTotalIcon from "../../assets/icons/sponsor-total.svg";
import arrowRight from "../../assets/icons/arrow-right.svg";
import {
  customerExists,
  getSponsorRecords,
  type CustomerType,
  type SponsorRecord,
} from "../../data/customer-history.mock";

const SEARCH_FIELDS: Array<keyof SponsorRecord> = [
  "content",
  "product",
  "unit",
  "recipient",
  "quantity",
  "amount",
];

// Chuẩn hóa chuỗi để so sánh: cắt khoảng trắng, bỏ dấu tiếng Việt, đổi sang chữ thường.
const normalize = (value: string) =>
  value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

// Đổi ngày từ dạng yyyy-mm-dd sang dd/mm/yyyy.
const formatDate = (value: string) => {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

// Định dạng số theo kiểu Việt Nam (dấu chấm phân cách hàng nghìn).
const formatNumber = (value: number) => value.toLocaleString("vi-VN");
// Quy đổi độ rộng cột từ px sang giá trị co giãn theo biến CSS --s.
const colWidth = (px: number) => `calc(${px}px * var(--s))`;

const columns: TableColumn<SponsorRecord>[] = [
  {
    key: "stt",
    title: "STT",
    width: colWidth(58),
    align: "center",
    render: (_value, _record, index) => index + 1,
  },
  {
    key: "date",
    title: "Ngày đóng góp",
    dataIndex: "date",
    width: colWidth(156),
    align: "center",
    render: (value) => formatDate(String(value ?? "")),
  },
  { key: "content", title: "Nội dung", dataIndex: "content" },
  {
    key: "product",
    title: "Sản phẩm đóng góp",
    dataIndex: "product",
    width: colWidth(179),
  },
  { key: "unit", title: "Đơn vị", dataIndex: "unit", align: "center" },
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
    width: colWidth(191),
    align: "right",
    render: (value) => formatNumber(Number(value ?? 0)),
  },
  {
    key: "recipient",
    title: "Người nhận",
    dataIndex: "recipient",
    width: colWidth(237),
  },
  {
    key: "note",
    title: "Ghi chú",
    dataIndex: "note",
    width: colWidth(266),
    render: (value) =>
      value ? (
        <a
          className="cmsh-note"
          href={String(value)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Xem file đính kèm
        </a>
      ) : (
        ""
      ),
  },
];

type Props = { type: CustomerType };

// Trang lịch sử tài trợ của khách hàng: hiển thị tổng đóng góp, bộ lọc ngày/từ khóa và bảng chi tiết.
const CustomerSponsorHistory: React.FC<Props> = ({ type }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const listPath = `/customers/${type}`;

  const found = customerExists(type, id);
  const records = useMemo(
    () => (found && id ? getSponsorRecords(id) : []),
    [found, id],
  );

  const [keyword, setKeyword] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const isRangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const filtered = useMemo(() => {
    const query = normalize(keyword);
    return records.filter((r) => {
      const keywordOk =
        !query ||
        SEARCH_FIELDS.some((f) => normalize(String(r[f])).includes(query));
      if (!keywordOk) return false;
      if (isRangeInvalid) return true;
      if (fromDate && r.date < fromDate) return false;
      if (toDate && r.date > toDate) return false;
      return true;
    });
  }, [records, keyword, fromDate, toDate, isRangeInvalid]);

  const total = useMemo(
    () => filtered.reduce((sum, r) => sum + r.amount, 0),
    [filtered],
  );

  if (!found) {
    return (
      <div className="cmsh">
        <div className="cmsh-card cmsh-card--empty">
          <h1 className="cmsh-title">Lịch sử tài trợ</h1>
          <p className="cmsh-empty">
            Không tìm thấy khách hàng với mã <strong>"{id}"</strong>.
          </p>
          <div className="cmsh-actions">
            <Button
              text="Huỷ"
              primary={false}
              hover
              onClick={() => navigate(listPath)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cmsh">
      <div className="cmsh-card">
        <h1 className="cmsh-title">Lịch sử tài trợ</h1>

        <div className="cmsh-total">
          <img className="cmsh-total__icon" src={sponsorTotalIcon} alt="" />
          <div className="cmsh-total__text">
            <p className="cmsh-total__label">Tổng đóng góp</p>
            <p className="cmsh-total__value">{formatNumber(total)} VNĐ</p>
          </div>
        </div>

        <div className="cmsh-filters">
          <span className="cmsh-filters__label">Ngày đóng góp</span>
          <div className="cmsh-filters__row">
            <div className="cmsh-date-range">
              <input
                className="cmsh-date-range__input"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                aria-label="Ngày bắt đầu"
              />
              <img className="cmsh-date-range__arrow" src={arrowRight} alt="" />
              <input
                className="cmsh-date-range__input"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                aria-label="Ngày kết thúc"
              />
            </div>
            <Search
              className="cmsh-search"
              value={keyword}
              onChange={setKeyword}
              placeholder="Từ khóa"
            />
          </div>
          {isRangeInvalid && (
            <span className="cmsh-filters__error" role="alert">
              Ngày bắt đầu không được lớn hơn ngày kết thúc. Khoảng ngày đang
              không được áp dụng.
            </span>
          )}
        </div>

        <Table
          className="cmsh-table"
          columns={columns}
          data={filtered}
          rowKey="id"
        />
      </div>
    </div>
  );
};

export default CustomerSponsorHistory;
