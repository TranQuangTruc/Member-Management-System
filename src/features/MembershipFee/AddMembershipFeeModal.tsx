
import { useEffect, useId, useRef, useState } from "react";
import Button from "../../components/Button/Button";
import Checkbox from "../../components/Checkbox/Checkbox";
import Input from "../../components/Input/Input";
import Select from "../../components/Select/Select";
import calendarIcon from "../../assets/icons/Calendar.svg";
import type {
  PaymentRequest,
  PaymentSummary,
  UnpaidFeeYear,
} from "../../types/typesMembershipFee";
import { getUnpaidFeeYears } from "../../services/apiPayment";
import MembershipFeeDialog from "./MembershipFeeDialog";
import styles from "./MembershipFeeModal.module.css";

type AddMembershipFeeModalProps = {
  open: boolean;
  records: PaymentSummary[];
  onClose: () => void;
  onSubmit: (payment: PaymentRequest) => Promise<void>;
};

type FormErrors = Partial<
  Record<"customer" | "date" | "fees", string>
>;

// Định dạng số tiền hội phí.
const formatAmount = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(amount);

// Form thêm thanh toán hội phí.
const AddMembershipFeeForm = ({
  records,
  onClose,
  onSubmit,
}: Omit<AddMembershipFeeModalProps, "open">) => {
  const id = useId();
  const dateRef = useRef<HTMLInputElement>(null);

  const [loginCode, setLoginCode] = useState("");
  const [paidDate, setPaidDate] = useState("");
  const [content, setContent] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const [unpaidYears, setUnpaidYears] = useState<UnpaidFeeYear[]>([]);
  const [isLoadingYears, setIsLoadingYears] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [yearError, setYearError] = useState("");

  const customer = records.find(
    (item) => item.loginCode === loginCode,
  );

  const selectedFee = unpaidYears.find(
    (fee) => fee.year === selectedYear,
  );

  const total = selectedFee?.amountMoney ?? 0;

  // Lấy các năm chưa đóng phí khi chọn thành viên.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    // Tải danh sách năm chưa đóng phí.
    const fetchUnpaidYears = async () => {
      if (!loginCode) {
        setUnpaidYears([]);
        setSelectedYear(null);
        setYearError("");
        setIsLoadingYears(false);
        return;
      }

      try {
        setIsLoadingYears(true);
        setYearError("");
        setUnpaidYears([]);
        setSelectedYear(null);

        const data = await getUnpaidFeeYears  (loginCode, signal);

        if (!signal.aborted) {
          setUnpaidYears(data);
        }
      } catch (error) {
        if (
          signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }

        setYearError(
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách năm chưa đóng phí.",
        );
      } finally {
        if (!signal.aborted) {
          setIsLoadingYears(false);
        }
      }
    };

    fetchUnpaidYears();

    return () => controller.abort();
  }, [loginCode]);

  // Xóa lỗi khi người dùng thay đổi thông tin.
  const clearError = (key: keyof FormErrors) => {
    setErrors((previous) => ({
      ...previous,
      [key]: undefined,
    }));
    setSubmitError("");
  };

  // Mở bộ chọn ngày.
  const openDatePicker = () => {
    const input = dateRef.current;

    if (!input) return;

    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
      }
    } catch {
      // Trình duyệt không hỗ trợ showPicker vẫn cho phép chọn ngày trực tiếp.
    }
  };

  // Kiểm tra và gửi thông tin thanh toán.
  const handleSubmit = async () => {
    const nextErrors: FormErrors = {};

    if (!customer) {
      nextErrors.customer = "Vui lòng chọn thành viên.";
    }

    if (
      !paidDate ||
      Number.isNaN(new Date(`${paidDate}T00:00:00`).getTime())
    ) {
      nextErrors.date = "Vui lòng chọn ngày đóng hợp lệ.";
    }

    if (!selectedFee || total <= 0) {
      nextErrors.fees = "Vui lòng chọn năm hội phí cần đóng.";
    }

    setErrors(nextErrors);
    setSubmitError("");

    if (Object.keys(nextErrors).length > 0 || !customer || !selectedFee) {
      return;
    }

    const payment: PaymentRequest = {
      year: selectedFee.year,
      loginCode: customer.loginCode,
      paymentAmount: selectedFee.amountMoney,
      paymentDate: new Date(`${paidDate}T00:00:00`).toISOString(),
      paymentNote: content.trim(),
    };

    try {
      setIsSubmitting(true);
      await onSubmit(payment);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Không thể thêm hội phí. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MembershipFeeDialog
      open
      title="Thêm hội phí"
      variant="add"
      onClose={onClose}
      footer={
        <>
          <Button
            text="Hủy"
            primary={false}
            onClick={onClose}
          />
          <Button
            text={isSubmitting ? "Đang thêm..." : "Thêm"}
            onClick={handleSubmit}
          />
        </>
      }
    >
      <div className={styles.formGrid}>
        <div className={styles.column}>
          <div className={styles.field}>
            <Select
              label="Tên Khách hàng"
              required
              value={loginCode}
              options={records.map((item) => ({
                value: item.loginCode,
                label: `${item.fullName} (${item.loginCode})`,
              }))}
              placeholder="Chọn tên Khách hàng"
              className={styles.customerSelect}
              onChange={(value) => {
                setLoginCode(
                  Array.isArray(value) ? value[0] ?? "" : value,
                );
                setErrors({});
                setSubmitError("");
              }}
            />
            {errors.customer && (
              <span role="alert" className={styles.error}>
                {errors.customer}
              </span>
            )}
          </div>

          <Input
            label="Mã Khách hàng"
            value={customer?.loginCode ?? "Tự động [Mã Khách hàng]"}
            className={!customer ? styles.automaticEmpty : ""}
            onChange={() => {}}
            readOnly
            position="top"
          />

          <Input
            label="Email"
            value={customer?.email ?? "Tự động"}
            className={!customer ? styles.automaticEmpty : ""}
            onChange={() => {}}
            readOnly
            position="top"
          />

          <fieldset className={styles.fees}>
            <legend className={styles.label}>Hội phí</legend>

            {isLoadingYears && (
              <p className={styles.muted}>
                Đang tải danh sách năm chưa đóng...
              </p>
            )}

            {yearError && (
              <p role="alert" className={styles.error}>
                {yearError}
              </p>
            )}

            {!isLoadingYears &&
              !yearError &&
              unpaidYears.map((fee) => (
                <Checkbox
                  key={fee.year}
                  label={`Năm ${fee.year} ${formatAmount(fee.amountMoney)}đ`}
                  checked={selectedYear === fee.year}
                  onChange={(event) => {
                    setSelectedYear(
                      event.target.checked ? fee.year : null,
                    );
                    clearError("fees");
                  }}
                />
              ))}

            {customer &&
              !isLoadingYears &&
              !yearError &&
              unpaidYears.length === 0 && (
                <p className={styles.muted}>
                  Thành viên không có hội phí chưa đóng.
                </p>
              )}

            {!customer && (
              <p className={styles.muted}>
                Vui lòng chọn thành viên.
              </p>
            )}

            {errors.fees && (
              <span role="alert" className={styles.error}>
                {errors.fees}
              </span>
            )}

            <p className={styles.total}>
              Tổng:{" "}
              <output
                className={styles.moneyValue}
                aria-label="Tổng tiền hội phí"
                aria-live="polite"
              >
                {formatAmount(total)}đ
              </output>
            </p>
          </fieldset>
        </div>

        <div className={styles.column}>
          <div className={styles.dateField}>
            <label
              className={styles.label}
              htmlFor={`${id}-date-button`}
            >
              Ngày đóng{" "}
              <span className={styles.required} aria-hidden="true">
                *
              </span>
            </label>

            <div className={styles.dateControl}>
              <span
                className={`${styles.dateButton} ${
                  errors.date ? styles.dateError : ""
                }`}
                aria-hidden="true"
              >
                <span
                  className={`${styles.dateValue} ${
                    !paidDate ? styles.datePlaceholder : ""
                  }`}
                >
                  {paidDate
                    ? paidDate.split("-").reverse().join("/")
                    : "Chọn ngày đóng"}
                </span>
                <img
                  className={styles.dateIcon}
                  src={calendarIcon}
                  alt=""
                />
              </span>

              <input
                id={`${id}-date-button`}
                ref={dateRef}
                type="date"
                value={paidDate}
                className={styles.dateNative}
                aria-invalid={Boolean(errors.date)}
                onClick={openDatePicker}
                onChange={(event) => {
                  setPaidDate(event.target.value);
                  clearError("date");
                }}
              />
            </div>

            {errors.date && (
              <span role="alert" className={styles.error}>
                {errors.date}
              </span>
            )}
          </div>

          <Input
            label="Nội dung"
            value={content}
            placeholder="Nhập nội dung"
            position="top"
            onChange={setContent}
          />
        </div>
      </div>

      {submitError && (
        <p role="alert" className={styles.error}>
          {submitError}
        </p>
      )}
    </MembershipFeeDialog>
  );
};

const AddMembershipFeeModal = ({
  open,
  ...props
}: AddMembershipFeeModalProps) =>
  open ? <AddMembershipFeeForm {...props} /> : null;

export default AddMembershipFeeModal;
