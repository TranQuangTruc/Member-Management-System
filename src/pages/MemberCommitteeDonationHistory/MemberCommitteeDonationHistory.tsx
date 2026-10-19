
import { useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import Search from "../../components/Search/Search";
import Table, {
  type TableColumn,
} from "../../components/Table/Table";

import history from "../../assets/icons/history.svg";
import Calendar from "../../assets/icons/Calendar.svg";
import arrowRight from "../../assets/icons/arrow-right.svg";

import styles from "./MemberCommitteeDonationHistory.module.css";

import type { DonationRecord } from "../../types/typesDonation";
import { donationData } from "../../data/donation.mock";

const formatDate = (date: string) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(amount);

const MemberCommitteeDonationHistory = () => {
  const { id } = useParams();

  const [keyword, setKeyword] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Ref cho hai ô chọn ngày
  const startDateInputRef = useRef<HTMLInputElement>(null);
  const endDateInputRef = useRef<HTMLInputElement>(null);

  // Mở lịch khi bấm vào khung chọn ngày
  const openDatePicker = (
    inputRef: React.RefObject<HTMLInputElement | null>,
  ) => {
    const input = inputRef.current;

    if (!input) return;

    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
      } else {
        input.focus();
        input.click();
      }
    } catch {
      input.focus();
    }
  };

  const openStartDatePicker = () => {
    openDatePicker(startDateInputRef);
  };

  const openEndDatePicker = () => {
    openDatePicker(endDateInputRef);
  };

  const totalAmount = useMemo(
    () => donationData.reduce((total, record) => total + record.amount, 0),
    [],
  );

  // Tìm kiếm và lọc theo ngày
  const filteredData = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return donationData.filter((record) => {
      const searchableValues: string[] = [
        record.date,
        formatDate(record.date),
        record.content,
        record.product,
        record.unit,
        String(record.quantity),
        formatCurrency(record.amount),
        record.recipient,
        record.attachment ?? "",
      ];

      const matchesKeyword =
        !normalizedKeyword ||
        searchableValues.some((value) =>
          value.toLowerCase().includes(normalizedKeyword),
        );

      const matchesStartDate = !startDate || record.date >= startDate;
      const matchesEndDate = !endDate || record.date <= endDate;

      return matchesKeyword && matchesStartDate && matchesEndDate;
    });
  }, [keyword, startDate, endDate]);

  // Cấu hình các cột
  const columns: TableColumn<DonationRecord>[] = [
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
      render: (value) => (value ? formatDate(String(value)) : ""),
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
      render: (value) => {
        const amount = Number(value);
        return amount > 0 ? formatCurrency(amount) : "-";
      },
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
      render: (_value, record) => (
        <button
          type="button"
          className={styles.attachmentLink}
          onClick={() => {
            // Chưa có chức năng tải/mở tệp thật.
            console.log("Mở file đính kèm của bản ghi:", record.id);
          }}
        >
          {record.attachment}
        </button>
      ),
    },
  ];

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Lịch sử tài trợ</h1>

      {/* Tổng đóng góp */}
      <section className={styles.summaryCard} aria-label="Tổng đóng góp">
        <img
          src={history}
          alt=""
          aria-hidden="true"
          className={styles.summaryIcon}
        />

        <div className={styles.summaryContent}>
          <span className={styles.summaryLabel}>Tổng đóng góp</span>
          <strong className={styles.summaryAmount}>
            {formatCurrency(totalAmount)} VNĐ
          </strong>
        </div>
      </section>

      {/* Bộ lọc ngày và tìm kiếm */}
      <section className={styles.toolbar}>
        <div className={styles.dateFilters}>
          <div className={styles.dateFilter}>
            <label
              htmlFor="donation-start-date"
              className={styles.dateFilterLabel}
            >
              <span className={styles.donationDateLabel}>
                Ngày đóng góp
              </span>
            </label>

            <div className={styles.dateRange}>
              {/* Từ ngày */}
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
                  aria-label="Từ ngày"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) => setStartDate(event.target.value)}
                  className={styles.dateNative}
                  tabIndex={-1}
                />

                <span
                  className={
                    startDate
                      ? styles.dateText
                      : `${styles.dateText} ${styles.dateTextPlaceholder}`
                  }
                  aria-hidden="true"
                >
                  {startDate ? formatDate(startDate) : "Từ ngày"}
                </span>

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

              {/* Đến ngày */}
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
                  aria-label="Đến ngày"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  className={styles.dateNative}
                  tabIndex={-1}
                />

                <span
                  className={
                    endDate
                      ? styles.dateText
                      : `${styles.dateText} ${styles.dateTextPlaceholder}`
                  }
                  aria-hidden="true"
                >
                  {endDate ? formatDate(endDate) : "Đến ngày"}
                </span>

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

      {/* Bảng lịch sử đóng góp */}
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

export default MemberCommitteeDonationHistory;
