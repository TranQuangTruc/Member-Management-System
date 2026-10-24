
import { useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { useParams } from "react-router-dom";

import Search from "../../../components/Search/Search";
import Table, {
  type TableColumn,
} from "../../../components/Table/Table";

import history from "../../../assets/icons/history.svg";
import Calendar from "../../../assets/icons/Calendar.svg";
import arrowRight from "../../../assets/icons/arrow-right.svg";

import styles from "./SponsorHistory.module.css";

import type {
  SponsorHistoryRecord,
  SponsorHistoryType,
} from "../../../types/typesDonation";

import { getSponsorHistory } from "../../../data/sponsor-history.mock";
import { searchItems } from "../../../utils/search";
import { formatDateInput } from "../../../utils/formatCustomer";

// Dinh dang ngay tu YYYY-MM-DD sang DD/MM/YYYY
const formatDate = (date: string) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
};

// Chuyen ngay DD/MM/YYYY sang YYYY-MM-DD neu hop le
const parseDateInput = (value: string): string | null => {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) return null;

  const [, day, month, year] = match;
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  );

  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
};

// Dinh dang so tien theo dinh dang tien te Viet Nam
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(amount);

type SponsorHistoryProps = {
  type: SponsorHistoryType;
};

// Hien thi lich su tai tro cho cac loai doi tuong
const SponsorHistory = ({ type }: SponsorHistoryProps) => {
  const { id } = useParams();

  const [keyword, setKeyword] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Gia tri ngay dang hien thi trong o nhap
  const [startDateText, setStartDateText] = useState("");
  const [endDateText, setEndDateText] = useState("");

  // Lay lich su tai tro theo loai doi tuong va ID
  const sponsorHistory = useMemo(
    () => getSponsorHistory(type, id),
    [type, id],
  );

  // Ref cho hai o chon ngay
  const startDateInputRef = useRef<HTMLInputElement>(null);
  const endDateInputRef = useRef<HTMLInputElement>(null);

  // Mo lich chon ngay tu input duoc truyen vao
  const openDatePicker = (
    inputRef: RefObject<HTMLInputElement | null>,
  ) => {
    const dateInput = inputRef.current;

    if (!dateInput) return;

    try {
      if (typeof dateInput.showPicker === "function") {
        dateInput.showPicker();
      } else {
        dateInput.focus();
        dateInput.click();
      }
    } catch {
      dateInput.focus();
    }
  };

  // Mo lich chon ngay bat dau
  const openStartDatePicker = () => {
    openDatePicker(startDateInputRef);
  };

  // Mo lich chon ngay ket thuc
  const openEndDatePicker = () => {
    openDatePicker(endDateInputRef);
  };

  // Xu ly khi nhap ngay bat dau
  const handleStartDateTextChange = (value: string) => {
    const formatted = formatDateInput(value);
    setStartDateText(formatted);

    if (!formatted.trim()) {
      setStartDate("");
      return;
    }

    const parsedDate = parseDateInput(formatted);

    if (!parsedDate) {
      setStartDate("");
      return;
    }

    if (endDate && parsedDate > endDate) {
      setStartDate("");
      return;
    }

    setStartDate(parsedDate);
  };

  // Xu ly khi nhap ngay ket thuc
  const handleEndDateTextChange = (value: string) => {
    const formatted = formatDateInput(value);
    setEndDateText(formatted);

    if (!formatted.trim()) {
      setEndDate("");
      return;
    }

    const parsedDate = parseDateInput(formatted);

    if (!parsedDate) {
      setEndDate("");
      return;
    }

    if (startDate && parsedDate < startDate) {
      setEndDate("");
      return;
    }

    setEndDate(parsedDate);
  };

  // Xu ly khi chon ngay bat dau tu lich native
  const handleStartDateChange = (value: string) => {
    if (endDate && value && value > endDate) return;

    setStartDate(value);
    setStartDateText(value ? formatDate(value) : "");
  };

  // Xu ly khi chon ngay ket thuc tu lich native
  const handleEndDateChange = (value: string) => {
    if (startDate && value && value < startDate) return;

    setEndDate(value);
    setEndDateText(value ? formatDate(value) : "");
  };

  // Tim kiem va loc lich su theo tu khoa va ngay
  const filteredData = useMemo(() => {
    // Tim kiem khong phan biet chu hoa, chu thuong va dau tieng Viet
    const searchedData = searchItems(
      sponsorHistory,
      keyword,
      (record): (string | number | undefined)[] => [
        record.date,
        formatDate(record.date),
        record.content,
        record.product,
        record.unit,
        record.quantity,
        record.amount,
        formatCurrency(record.amount),
        record.recipient,
        record.attachment,
        record.attachmentUrl,
      ],
    );

    // Loc theo khoang ngay
    return searchedData.filter((record) => {
      const matchesStartDate =
        !startDate || record.date >= startDate;

      const matchesEndDate =
        !endDate || record.date <= endDate;

      return matchesStartDate && matchesEndDate;
    });
  }, [sponsorHistory, keyword, startDate, endDate]);

  // Tinh tong tien theo cac dong dang hien thi
  const totalAmount = useMemo(
    () =>
      filteredData.reduce(
        (total, record) => total + record.amount,
        0,
      ),
    [filteredData],
  );

  // Cau hinh cac cot cua bang
  const columns: TableColumn<SponsorHistoryRecord>[] = [
    {
      key: "index",
      title: "STT",
      width: "3.85%",
      align: "center",
      render: (_value, _record, index) => index + 1,
    },
    {
      key: "date",
      title: "Ngày đóng góp",
      dataIndex: "date",
      width: "10.34%",
      align: "center",
      render: (value) =>
        value ? formatDate(String(value)) : "",
    },
    {
      key: "content",
      title: "Nội dung",
      dataIndex: "content",
      width: "10.88%",
    },
    {
      key: "product",
      title: "Sản phẩm đóng góp",
      dataIndex: "product",
      width: "11.87%",
    },
    {
      key: "unit",
      title: "Đơn vị",
      dataIndex: "unit",
      width: "8.22%",
      align: "center",
    },
    {
      key: "quantity",
      title: "Số lượng",
      dataIndex: "quantity",
      width: "8.82%",
      align: "right",
    },
    {
      key: "amount",
      title: "Thành tiền (VNĐ)",
      dataIndex: "amount",
      width: "12.67%",
      align: "right",
      render: (value) => formatCurrency(Number(value ?? 0)),
    },
    {
      key: "recipient",
      title: "Người nhận",
      dataIndex: "recipient",
      width: "15.72%",
    },
    {
      key: "attachment",
      title: "Ghi chú",
      dataIndex: "attachment",
      width: "17.63%",
      render: (value, record) =>
        value ? (
          <a
            className={styles.attachmentLink}
            href={record.attachmentUrl ?? `/attachments/${record.id}.pdf`}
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

  return (
    <main className={`${styles.container} common content`}>
      <h1 className={`common h1 ${styles.title}`}>
        Lịch sử tài trợ
      </h1>

      {/* Tong dong gop */}
      <section
        className={styles.summaryCard}
        aria-label="Tổng đóng góp"
      >
        <img
          src={history}
          alt=""
          aria-hidden="true"
          className={styles.summaryIcon}
        />

        <div className={styles.summaryContent}>
          <span className={styles.summaryLabel}>
            Tổng đóng góp
          </span>

          <strong className={styles.summaryAmount}>
            {formatCurrency(totalAmount)} VNĐ
          </strong>
        </div>
      </section>

      {/* Bo loc ngay va tim kiem */}
      <section className={styles.toolbar}>
        <div className={styles.dateFilters}>
          <div className={styles.dateFilter}>
            <label
              htmlFor="donation-start-date-text"
              className={styles.dateFilterLabel}
            >
              <span className={styles.donationDateLabel}>
                Ngày đóng góp
              </span>
            </label>

            <div className={styles.dateRange}>
              {/* Tu ngay */}
              <div
                className={styles.datePicker}
                onClick={openStartDatePicker}
                role="group"
                aria-label="Chọn từ ngày"
              >
                <input
                  ref={startDateInputRef}
                  id="donation-start-date"
                  type="date"
                  aria-label="Chọn từ ngày bằng lịch"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) =>
                    handleStartDateChange(event.target.value)
                  }
                  className={styles.dateNative}
                  tabIndex={-1}
                />

                <input
                  id="donation-start-date-text"
                  type="text"
                  aria-label="Từ ngày"
                  placeholder="Từ ngày"
                  value={startDateText}
                  onChange={(event) =>
                    handleStartDateTextChange(event.target.value)
                  }
                  onClick={(event) => event.stopPropagation()}
                  onFocus={undefined}
                  className={`${styles.dateText} ${
                    startDateText
                      ? ""
                      : styles.dateTextPlaceholder
                  }`}
                  autoComplete="off"
                  inputMode="numeric"
                />

                <img
                  src={Calendar}
                  alt=""
                  aria-hidden="true"
                  className={styles.dateIcon}
                />
              </div>

              <img
                src={arrowRight}
                alt=""
                aria-hidden="true"
                className={styles.dateArrow}
              />

              {/* Den ngay */}
              <div
                className={styles.datePicker}
                onClick={openEndDatePicker}
                role="group"
                aria-label="Chọn đến ngày"
              >
                <input
                  ref={endDateInputRef}
                  id="donation-end-date"
                  type="date"
                  aria-label="Chọn đến ngày bằng lịch"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) =>
                    handleEndDateChange(event.target.value)
                  }
                  className={styles.dateNative}
                  tabIndex={-1}
                />

                <input
                  id="donation-end-date-text"
                  type="text"
                  aria-label="Đến ngày"
                  placeholder="Đến ngày"
                  value={endDateText}
                  onChange={(event) =>
                    handleEndDateTextChange(event.target.value)
                  }
                  onClick={(event) => event.stopPropagation()}
                  className={`${styles.dateText} ${
                    endDateText
                      ? ""
                      : styles.dateTextPlaceholder
                  }`}
                  autoComplete="off"
                  inputMode="numeric"
                />

                <img
                  src={Calendar}
                  alt=""
                  aria-hidden="true"
                  className={styles.dateIcon}
                />
              </div>
            </div>
          </div>
        </div>

        <Search
          value={keyword}
          onChange={setKeyword}
          placeholder="Từ khóa"
          className={styles.search}
        />
      </section>

      {/* Bang lich su tai tro */}
      <div className={styles.tableArea}>
        <Table
          columns={columns}
          data={filteredData}
          rowKey="id"
          className={styles.donationTable}
        />
      </div>
    </main>
  );
};

export default SponsorHistory;
