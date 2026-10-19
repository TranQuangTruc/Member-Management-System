import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./CommitteeMemberSponsorHistory.css";
import Table, { type TableColumn } from "../../components/Table/Table";
import Search from "../../components/Search/Search";
import Button from "../../components/Button/Button";
import sponsorTotalIcon from "../../assets/icons/sponsor-total.svg";
import arrowRight from "../../assets/icons/arrow-right.svg";
import {
  sponsorRecords as SPONSOR_RECORDS,
  type SponsorRecord,
} from "../../data/committee-member-sponsor-history.mock";

/* Các trường được đối chiếu từ khóa tìm kiếm */
const SEARCH_FIELDS: Array<keyof SponsorRecord> = [
  "content",
  "product",
  "unit",
  "recipient",
  "quantity",
  "amount",
];

/* Bỏ khoảng trắng thừa và không phân biệt hoa/thường khi so khớp */
const normalize = (value: string) =>
  value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

const matchesKeyword = (record: SponsorRecord, keyword: string) => {
  const query = normalize(keyword);

  if (!query) return true;

  return SEARCH_FIELDS.some((field) =>
    normalize(String(record[field])).includes(query),
  );
};

/* date lưu dạng ISO yyyy-MM-dd nên so sánh chuỗi là so sánh ngày */
const isWithinRange = (date: string, from: string, to: string) => {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
};

const formatDate = (value: string) => {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

const formatNumber = (value: number) => value.toLocaleString("vi-VN");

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
  {
    key: "content",
    title: "Nội dung",
    dataIndex: "content",
    width: colWidth(164),
    align: "left",
  },
  {
    key: "product",
    title: "Sản phẩm đóng góp",
    dataIndex: "product",
    width: colWidth(179),
    align: "left",
  },
  {
    key: "unit",
    title: "Đơn vị",
    dataIndex: "unit",
    width: colWidth(124),
    align: "center",
  },
  {
    key: "quantity",
    title: "Số lượng",
    dataIndex: "quantity",
    width: colWidth(133),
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
    align: "left",
  },
  {
    key: "note",
    title: "Ghi chú",
    dataIndex: "note",
    width: colWidth(266),
    align: "left",
    render: (value) =>
      value ? (
        /* TODO: gắn URL file đính kèm khi có API — hiện chỉ hiển thị theo thiết kế */
        <span className="cmsh-note" title="Chưa có dữ liệu file đính kèm">
          {String(value)}
        </span>
      ) : (
        ""
      ),
  },
];

const CommitteeMemberSponsorHistory: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const memberRecords = id ? SPONSOR_RECORDS[id] : undefined;

  const [keyword, setKeyword] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  /* Ngày bắt đầu lớn hơn ngày kết thúc thì không áp dụng khoảng ngày */
  const isRangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const filteredRecords = useMemo(() => {
    if (!memberRecords) return [];

    return memberRecords.filter((record) => {
      if (!matchesKeyword(record, keyword)) return false;
      if (isRangeInvalid) return true;

      return isWithinRange(record.date, fromDate, toDate);
    });
  }, [memberRecords, keyword, fromDate, toDate, isRangeInvalid]);

  const totalAmount = useMemo(
    () => filteredRecords.reduce((sum, record) => sum + record.amount, 0),
    [filteredRecords],
  );

  if (!memberRecords) {
    return (
      <div className="cmsh">
        <div className="cmsh-card cmsh-card--empty">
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
      <div className="cmsh-card">
        <h1 className="cmsh-title">Lịch sử tài trợ</h1>

        <div className="cmsh-total">
          <img className="cmsh-total__icon" src={sponsorTotalIcon} alt="" />

          <div className="cmsh-total__text">
            <p className="cmsh-total__label">Tổng đóng góp</p>
            <p className="cmsh-total__value">{formatNumber(totalAmount)} VNĐ</p>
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
                onChange={(event) => setFromDate(event.target.value)}
                aria-label="Ngày bắt đầu"
              />

              <img
                className="cmsh-date-range__arrow"
                src={arrowRight}
                alt=""
              />

              <input
                className="cmsh-date-range__input"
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
            <span className="cmsh-filters__error" role="alert">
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
      </div>
    </div>
  );
};

export default CommitteeMemberSponsorHistory;
