
import { useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { useParams } from "react-router-dom";

import Search from "../../components/Search/Search";
import Table, {
  type TableColumn,
} from "../../components/Table/Table";

import history from "../../assets/icons/history.svg";
import Calendar from "../../assets/icons/Calendar.svg";
import arrowRight from "../../assets/icons/arrow-right.svg";

import styles from "./DonationHistory.module.css";

import type { DonationRecord } from "../../types/typesDonation";
import { donationData } from "../../data/donation.mock";

// Dinh dang ngay tu YYYY-MM-DD sang DD/MM/YYYY
const formatDate = (date: string) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
};

// Dinh dang so tien theo dinh dang tien te Viet Nam
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(amount);

// Hien thi lich su tai tro cua doi tac
const DonationHistory = () => {
  const { id } = useParams();

  const [keyword, setKeyword] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Loc lich su tai tro theo doi tac dang xem
  const partnerDonations = useMemo(
    () => donationData.filter((record) => record.partnerId === id),
    [id],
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

  // Tinh tong tien tai tro cua doi tac
  const totalAmount = useMemo(
    () =>
      partnerDonations.reduce(
        (total, record) => total + record.amount,
        0,
      ),
    [partnerDonations],
  );

  // Tim kiem va loc lich su theo ngay
  const filteredData = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return partnerDonations.filter((record) => {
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

      const matchesStartDate =
        !startDate || record.date >= startDate;

      const matchesEndDate =
        !endDate || record.date <= endDate;

      return (
        matchesKeyword &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [partnerDonations, keyword, startDate, endDate]);

  // Cau hinh cac cot cua bang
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
      render: (value, record) =>
        value ? (
          <a
            className={styles.attachmentLink}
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
              htmlFor="donation-start-date"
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
                  aria-label="Từ ngày"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) =>
                    setStartDate(event.target.value)
                  }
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
                  {startDate
                    ? formatDate(startDate)
                    : "Từ ngày"}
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
                  aria-label="Đến ngày"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) =>
                    setEndDate(event.target.value)
                  }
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
                  {endDate
                    ? formatDate(endDate)
                    : "Đến ngày"}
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

      {/* Bang lich su dong gop */}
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

export default DonationHistory;
