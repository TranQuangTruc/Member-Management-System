import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "../../components/Button/Button";
import Select from "../../components/Select/Select";
import { asString } from "../../utils/formatCustomer";
import { getProfile } from "../../services/apiAuth";
import calendarIcon from "../../assets/icons/Calendar.svg";
import Input from "../../components/Input/Input";
import type { SponsorCustomer, SponsorDisplayRecord, SponsorPayload } from "../../types/typesDonation";
import { loadSponsorCustomers, mapSponsorForm, validateSponsorForm } from "../../utils/sponsor";
import type { Errors } from "../../utils/validate/validateCommon";
import { checkRequired } from "../../utils/validate/validateCommon";
import styles from "./SponsorModal.module.css";

type SponsorModalProps = {
  open: boolean;
  record?: SponsorDisplayRecord;
  memberCode?: string;
  onClose: () => void;
  onSubmit: (input: SponsorPayload) => Promise<void>;
};

// Giữ API hiển thị file mà các trang lịch sử hiện tại đang sử dụng.
export const SponsorAttachmentLinks = ({ files, boxed = false, className = "" }: {
  files?: File[];
  boxed?: boolean;
  className?: string;
}) => {
  const [links, setLinks] = useState<{ file: File; url: string }[]>([]);
  useEffect(() => {
    const next = (files ?? []).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setLinks(next);
    return () => next.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [files]);
  return <span className={styles.attachmentLinks + (boxed ? " " + styles.boxedLinks : "")}>
    {links.map(({ file, url }, index) => <a key={url + "-" + index} className={className || styles.attachmentLink} href={url} download={file.name} title={file.name}>{file.name}</a>)}
  </span>;
};

type SponsorFormProps = Omit<SponsorModalProps, "open" | "record"> & {
  pending: boolean;
  onPendingChange: (pending: boolean) => void;
};

// Giữ form thiết kế cũ; chỉ gửi các trường backend thực sự hỗ trợ.
const SponsorForm = ({ memberCode, pending, onPendingChange, onClose, onSubmit }: SponsorFormProps) => {
  const id = useId();
  const dateRef = useRef<HTMLInputElement>(null);
  const [customers, setCustomers] = useState<SponsorCustomer[]>([]);
  const [customerWarning, setCustomerWarning] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [customerCode, setCustomerCode] = useState(memberCode ?? "");
  const [date, setDate] = useState("");
  const [product, setProduct] = useState("");
  const [unit, setUnit] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [programCode, setProgramCode] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const customer = customers.find((item) => item.code === customerCode);
  const amount = Number(unitPrice) * Number(quantity);
  const amountText = unitPrice.trim() && quantity.trim() && Number(unitPrice) > 0 && Number(quantity) > 0 && Number.isFinite(amount)
    ? amount.toLocaleString("vi-VN") : "Tự động";

  useEffect(() => {
    const controller = new AbortController();
    loadSponsorCustomers(controller.signal).then((data) => {
      if (!controller.signal.aborted) {
        setCustomers(data.customers);
        setCustomerWarning(data.warnings.join(" "));
      }
    }).catch((requestError: unknown) => {
      if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : "Không thể tải người tài trợ.");
    });
    return () => controller.abort();
  }, []);

  // Bổ sung email còn thiếu từ profile và bỏ kết quả của lựa chọn đã thay đổi.
  useEffect(() => {
    setProfileEmail("");
    if (!customer || customer.email) return;
    let active = true;
    getProfile(customer.code).then((profile) => {
      if (active) setProfileEmail(typeof profile.email === "string" ? profile.email : "");
    }).catch((requestError: unknown) => {
      if (active) setError(requestError instanceof Error ? requestError.message : "Không thể tải email người tài trợ.");
    });
    return () => { active = false; };
  }, [customer]);

  // Xóa lỗi của trường vừa thay đổi; submit vẫn kiểm tra lại trước khi gửi.
  const clearError = (key: string) => {
    setErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setError("");
  };

  // Giữ lỗi của nội dung và các trường số cho tới khi giá trị mới hợp lệ.
  const handleValue = (key: "sponsorContent" | "quantity" | "unitPrice", value: string) => {
    if (submitting.current) return;
    if (key === "quantity") setQuantity(value);
    else if (key === "unitPrice") setUnitPrice(value);
    else setContent(value);
    setError("");
    if (!errors[key]) return;
    const message = validateSponsorForm({ memberCode: customerCode, quantity, unitPrice, sponsorContent: content, [key]: value })[key];
    setErrors((previous) => {
      const next = { ...previous };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  };

  // Mở lịch gốc, giữ thao tác chạm trực tiếp cho trình duyệt mobile.
  const openCalendar = () => {
    if (pending) return;
    try { dateRef.current?.showPicker?.(); } catch { dateRef.current?.focus(); }
  };

  // Xác minh memberCode bằng profile thật trước khi POST, không dùng ID mock.
  const handleSubmit = async () => {
    if (submitting.current) return;
    const values = { memberCode: customerCode, quantity, unitPrice, sponsorContent: content };
    const nextErrors = validateSponsorForm(values);
    // loginCode của khách hàng có thể dài hơn memberCode; kiểm tra mã thật sau khi lấy profile.
    delete nextErrors.memberCode;
    if (!customer) nextErrors.customer = "Vui lòng chọn người tài trợ.";
    checkRequired(nextErrors, "product", product, "Vui lòng nhập sản phẩm tài trợ.");
    checkRequired(nextErrors, "unit", unit, "Vui lòng nhập đơn vị.");
    checkRequired(nextErrors, "programCode", programCode, "Vui lòng nhập mã chương trình.");
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : new Date(NaN);
    if (!Number.isFinite(parsedDate.getTime()) || Number(date.slice(0, 4)) < 1 || parsedDate.toISOString().slice(0, 10) !== date) {
      nextErrors.date = "Vui lòng chọn ngày tài trợ hợp lệ.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    submitting.current = true;
    onPendingChange(true);
    setError("");
    try {
      const profile = await getProfile(customerCode);
      if (typeof profile.memberCode !== "string" || !profile.memberCode.trim()) throw new Error("Chưa xác định được mã thành viên từ API.");
      const payload = { ...values, memberCode: profile.memberCode };
      const profileErrors = validateSponsorForm(payload);
      if (Object.keys(profileErrors).length) { setErrors({ customer: profileErrors.memberCode }); return; }
      await onSubmit(mapSponsorForm(payload));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Không thể thêm tài trợ. Vui lòng thử lại.");
    } finally {
      submitting.current = false;
      onPendingChange(false);
    }
  };

  return (
    <div className={styles.body}>
      <div className={styles.fields}>
        <div className={styles.column}>
          <div>
            <Select label="Người tài trợ (Tên Khách hàng)" value={customerCode} placeholder="Chọn người tài trợ" className={styles.field} readOnly={pending}
              options={customers.map((customer) => ({
                value: customer.code,
                label: `${customer.name} (${customer.code})`,
              }))}
              onChange={(value) => { setCustomerCode(asString(value)); clearError("customer"); }} />
              {errors.customer && <p role="alert" className={styles.fieldError}>{errors.customer}</p>}
          </div>
          <Input label="Mã Khách hàng" required value={customer ? customer.code : "Tự động"} readOnly onChange={() => {}} className={`${styles.field} ${!customer ? styles.automatic : ""}`} />
          <Input label="Email" required value={customer ? customer.email || profileEmail : "Tự động"} readOnly onChange={() => {}} className={`${styles.field} ${!customer ? styles.automatic : ""}`} />
          <div className={styles.field}>
            <label className={styles.label} htmlFor={`${id}-date-button`}>Ngày tài trợ <span className={styles.required}>*</span></label>
            <div>
              <div className={`${styles.dateControl} ${errors.date ? styles.invalid : ""}`}>
                <span className={styles.dateButton} aria-hidden="true">
                  <span className={!date ? styles.placeholder : ""}>{date ? date.split("-").reverse().join("/") : "Chọn ngày tài trợ"}</span><img src={calendarIcon} alt="" />
                </span>
                <input id={`${id}-date-button`} ref={dateRef} type="date" className={styles.dateNative} value={date} disabled={pending} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? `${id}-date-error` : undefined} onClick={openCalendar} onChange={(event) => { setDate(event.target.value); clearError("date"); }} />
              </div>
              {errors.date && <p id={`${id}-date-error`} role="alert" className={styles.error}>{errors.date}</p>}
            </div>
          </div>
          <Input label="Nội dung" placeholder="Nhập nội dung" value={content} readOnly={pending} onChange={(value) => handleValue("sponsorContent", value)} error={errors.sponsorContent} className={styles.field} />
          <Input label="Mã chương trình" required placeholder="Nhập mã chương trình" value={programCode} readOnly={pending} onChange={(value) => { setProgramCode(value); clearError("programCode"); }} error={errors.programCode} className={styles.field} />
        </div>
        <div className={styles.column}>
          <Input label="Sản phẩm tài trợ" required placeholder="Nhập sản phẩm tài trợ" value={product} readOnly={pending} onChange={(value) => { setProduct(value); clearError("product"); }} error={errors.product} className={styles.field} />
          <Input label="Đơn vị" required placeholder="Nhập đơn vị" value={unit} readOnly={pending} onChange={(value) => { setUnit(value); clearError("unit"); }} error={errors.unit} className={styles.field} />
          <Input label="Đơn giá" required type="number" placeholder="Nhập đơn giá" value={unitPrice} readOnly={pending} onChange={(value) => handleValue("unitPrice", value)} error={errors.unitPrice} className={styles.field} />
          <Input label="Số lượng" required type="number" placeholder="Nhập số lượng" value={quantity} readOnly={pending} onChange={(value) => handleValue("quantity", value)} error={errors.quantity} className={styles.field} />
          <Input label="Thành tiền" value={amountText} readOnly onChange={() => {}} className={`${styles.field} ${amountText === "Tự động" ? styles.automatic : ""}`} />
          <div className={styles.field}>
            <label className={styles.label} htmlFor={`${id}-files`}>Đính kèm</label>
            <div className={styles.fileGroup}>
              <div className={styles.fileControl}>
                <span className={styles.placeholder}>{attachments.length ? `Đã chọn ${attachments.length} tệp` : "Chọn file đính kèm"}</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 12.5V6a4 4 0 0 1 8 0v11a5 5 0 0 1-10 0V8m7-2v11a2 2 0 0 1-4 0V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                <input id={`${id}-files`} type="file" multiple disabled={pending} className={styles.fileInput} onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  setAttachments((previous) => Array.from(new Map([...previous, ...files].map((file) => [JSON.stringify([file.name, file.size, file.lastModified]), file])).values()));
                  event.target.value = "";
                }} />
              </div>
              {attachments.length > 0 && <ul className={styles.fileList}>{attachments.map((file, index) => (
                <li key={JSON.stringify([file.name, file.size, file.lastModified])}><span title={file.name}>{file.name}</span><button type="button" disabled={pending} aria-label={`Bỏ tệp ${file.name}`} onClick={() => setAttachments((previous) => previous.filter((_, itemIndex) => itemIndex !== index))}>×</button></li>
              ))}</ul>}
            </div>
          </div>
        </div>
      </div>
      {customerWarning && <p role="status" className={styles.apiNote}>Chưa tải đủ danh sách người tài trợ. {customerWarning}</p>}
      <p className={styles.apiNote}>Ghi chú: Chỉ lưu người tài trợ, nội dung, số lượng và đơn giá. Ngày, sản phẩm, đơn vị, mã chương trình và tệp được giữ trên giao diện nhưng chưa được API lưu.</p>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button text="Hủy" primary={false} disabled={pending} onClick={onClose} />
        <Button text="Thêm" loading={pending} onClick={handleSubmit} />
      </div>
    </div>
  );
};

// Hiển thị cùng bố cục chi tiết cũ, để trống các trường chưa có API.
const SponsorDetail = ({ record, onClose }: { record: SponsorDisplayRecord; onClose: () => void }) => {
  const amount = record.quantity !== undefined && record.unitPrice !== undefined ? record.quantity * record.unitPrice : undefined;
  return <div className={styles.body}>
    <div className={styles.fields}>
      <div className={styles.column}>
        <Input label="Người tài trợ (Tên Khách hàng)" value={record.customerName ?? ""} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Mã thành viên" value={record.memberCode ?? ""} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Email" value={record.email ?? ""} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Ngày tài trợ" value={record.date ?? ""} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Nội dung" value={record.sponsorContent ?? ""} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Sản phẩm đóng góp" value={record.product ?? ""} readOnly onChange={() => {}} className={styles.field} />
      </div>
      <div className={styles.column}>
        <Input label="Đơn vị" value={record.unit ?? ""} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Đơn giá" value={record.unitPrice === undefined ? "" : `${record.unitPrice.toLocaleString("vi-VN")} VNĐ`} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Số lượng" value={record.quantity === undefined ? "" : record.quantity.toLocaleString("vi-VN")} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Thành tiền" value={amount === undefined ? "" : `${amount.toLocaleString("vi-VN")} VNĐ`} readOnly onChange={() => {}} className={styles.field} />
        <Input label="Đính kèm" value="" readOnly onChange={() => {}} className={styles.field} />
      </div>
    </div>
    <p className={styles.apiNote}>Ghi chú: API chưa trả ngày tài trợ, sản phẩm, đơn vị và tệp đính kèm. Các trường này được giữ nguyên trên giao diện và chưa có dữ liệu.</p>
    <div className={styles.actions}><Button text="Đóng" primary={false} onClick={onClose} /></div>
  </div>;
};

// Quản lý dialog, focus và thao tác đóng trong lúc gửi request.
const SponsorModal = ({ open, record, memberCode, onClose, onSubmit }: SponsorModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    titleRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <dialog ref={dialogRef} className={styles.dialog + (!record ? " " + styles.add : "")} aria-labelledby={titleId}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (!pending) onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget || pending) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}>
      <h2 ref={titleRef} id={titleId} tabIndex={-1} autoFocus className={"h1 " + styles.title}>{record ? "Chi tiết tài trợ" : "Thêm tài trợ"}</h2>
      {record ? <SponsorDetail record={record} onClose={onClose} /> : <SponsorForm memberCode={memberCode} pending={pending}
        onPendingChange={setPending} onClose={onClose} onSubmit={onSubmit} />}
    </dialog>,
    document.body,
  );
};

export default SponsorModal;
