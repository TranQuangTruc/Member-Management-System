import React, { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../../components/Button/Button";
import Input from "../../../components/Input/Input";
import Radio from "../../../components/Radio/Radio";
import Select from "../../../components/Select/Select";
import Status from "../../../components/Status/Status";
import CustomerFormLayout from "../../../features/Customers/CustomerFormLayout/CustomerFormLayout";
import Section from "../../../features/Customers/FormSection/FormSection";
import cameraPlus from "../../../assets/icons/u_camera-plus.svg";
import cameraWhite from "../../../assets/icons/camera-white.svg";
import deleteIcon from "../../../assets/icons/material-symbols_delete-outline.svg";
import defaultAvatar from "../../../assets/images/committee-member-avatar.png";
import { toDateKey } from "../../../utils/date";
import { createFormKeyDown } from "../../../utils/handleFormEnter";
import {
  addCommitteeMember,
  updateCommitteeMember,
  emptyCommitteeMemberForm,
  committeeMemberActivityOptions as activityOptions,
  committeeMemberAttendanceOptions as attendanceOptions,
  committeeMemberGenderOptions as genderOptions,
  committeeMemberTermOptions as termOptions,
  type CommitteeMemberFormState,
} from "../../../data/committee.mock";
import styles from "./CommitteeForm.module.css";
import inputStyles from "../../../components/Input/Input.module.css";

type FormMode = "create" | "edit" | "view";
type FormState = CommitteeMemberFormState;
type FormErrors = Partial<Record<keyof FormState, string>>;
type TextKey = Exclude<keyof FormState, "terms">;

const lockedFields = new Set<keyof FormState>([
  "loginCode",
  "cardCode",
  "email",
  "loginInfo",
]);

type FormProps = {
  mode: FormMode;
  id?: string;
  initialValues?: FormState;
};

type FieldOptions = {
  required?: boolean;
  placeholder?: string;
  value?: string;
};

const titles: Record<FormMode, string> = {
  create: "Thêm ban chấp hành",
  edit: "Chỉnh sửa ban chấp hành",
  view: "Chi tiết ban chấp hành",
};

const autoCompleteValues: Partial<Record<TextKey, string>> = {
  fullName: "name",
  phone: "tel",
  email: "email",
};

// Kiểm tra ngày thực tế, bao gồm số ngày trong tháng và năm nhuận.
const isValidDate = (value: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;

  const [day, month, year] = value.split("/").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);

  return (
    year > 0 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

// Chuyển ngày đã lưu dd/MM/yyyy sang giá trị ISO dành riêng cho Input date.
const birthdayInput = (value: string): string =>
  isValidDate(value) ? value.split("/").reverse().join("-") : "";

// Giữ định dạng lưu cũ và kiểm tra ngày sinh không ở tương lai.
const validateBirthday = (value: string): string | undefined => {
  if (!value.trim()) return undefined;
  if (!isValidDate(value)) return "Ngày sinh không hợp lệ (dd/mm/yyyy)";
  return birthdayInput(value) > toDateKey(new Date())
    ? "Ngày sinh không được ở tương lai."
    : undefined;
};

// Kiểm tra số điện thoại Việt Nam trong phạm vi form Committee.
const validatePhone = (value: string): string | undefined => {
  if (!value.trim()) return undefined;
  const normalized = value.trim().replace(/[\s.()-]/g, "");
  return /^(?:0|\+?84)(?:[35789]\d{8}|2\d{9})$/.test(normalized)
    ? undefined
    : "Số điện thoại Việt Nam không hợp lệ (ví dụ: 0903123456 hoặc 02838221234).";
};

// Kiểm tra trường bắt buộc, ngày sinh và số điện thoại trước khi lưu.
const validate = (form: FormState, mode: FormMode): FormErrors => {
  const messages = {
    loginCode: "Vui lòng nhập mã đăng nhập",
    fullName: "Vui lòng nhập họ và tên",
    email: "Vui lòng nhập địa chỉ email",
    position:
      mode === "create" ? "Vui lòng nhập chức danh" : "Vui lòng nhập chức vụ",
    terms: "Vui lòng chọn nhiệm kỳ",
  };
  const errors: FormErrors = {};

  (Object.keys(messages) as Array<keyof typeof messages>).forEach((key) => {
    const value = form[key];

    if (Array.isArray(value) ? value.length === 0 : !value.trim()) {
      errors[key] = messages[key];
    }
  });

  const birthdayError = validateBirthday(form.dateOfBirth);
  if (birthdayError) errors.dateOfBirth = birthdayError;

  const phoneError = validatePhone(form.phone);
  if (phoneError) errors.phone = phoneError;

  return errors;
};

// Dùng chung dữ liệu, sự kiện và giao diện cho ba chế độ thêm, sửa và xem.
const CommitteeForm = ({ mode, id, initialValues }: FormProps) => {
  const navigate = useNavigate();
  const readOnly = mode === "view";
  const editing = mode === "edit";
  const missing = editing && !initialValues;
  const [form, setForm] = useState<FormState>(
    () => initialValues ?? emptyCommitteeMemberForm
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [avatarPreview, setAvatarPreview] = useState(
    () => initialValues?.avatar ?? ""
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef("");
  const avatarId = useId();
  const termId = useId();

  // Giải phóng URL xem trước do form tạo khi rời trang.
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Xóa thông báo của trường vừa được người dùng chỉnh sửa.
  const clearError = (key: keyof FormErrors) => {
    setErrors((previous) => {
      if (!previous[key]) return previous;

      const nextErrors = { ...previous };
      delete nextErrors[key];
      return nextErrors;
    });
  };

  // Chặn thay đổi ở chế độ xem và cập nhật các trường có thể nhập liệu.
  const updateField = (key: keyof FormState, value: string | string[]) => {
    if (readOnly || (editing && lockedFields.has(key))) return;

    setForm((previous) => ({ ...previous, [key]: value }));
    if (key === "terms" && Array.isArray(value) && value.length === 0) {
      setErrors((previous) => ({
        ...previous,
        terms: "Vui lòng chọn nhiệm kỳ",
      }));
    } else if (key === "phone" && typeof value === "string" && errors.phone) {
      setErrors((previous) => ({ ...previous, phone: validatePhone(value) }));
    } else if (key === "dateOfBirth" && typeof value === "string") {
      const error = validateBirthday(value);
      if (error) setErrors((previous) => ({ ...previous, dateOfBirth: error }));
      else clearError(key);
    } else {
      clearError(key);
    }
  };

  // Kiểm tra MIME ảnh trước khi tạo URL xem trước.
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (readOnly || !file) return;

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      setErrors((previous) => ({
        ...previous,
        avatar: "Chỉ chấp nhận tệp hình ảnh.",
      }));
      return;
    }

    clearError("avatar");

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextUrl;
    setAvatarPreview(nextUrl);
  };

  // Xóa ảnh đã chọn và cho phép chọn lại cùng một file.
  const handleAvatarRemove = () => {
    if (readOnly) return;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }

    setAvatarPreview("");
    clearError("avatar");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Lưu vào nguồn dữ liệu mẫu hiện có và giữ đích điều hướng của từng chế độ.
  const handleSave = () => {
    if (readOnly || missing) return;

    const nextErrors = validate(form, mode);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const values = { ...form, avatar: avatarPreview };

    if (editing) {
      if (!id || !updateCommitteeMember(id, values)) return;
      navigate(`/customers/committee-members/${id}`);
    } else {
      addCommitteeMember(values);
      navigate("/customers");
    }
  };

  // Tái sử dụng validation hiện có để Enter không bỏ qua ô chưa hợp lệ.
  const validateField = (name: string) => {
    if (!(name in form)) return true;
    const key = name as keyof FormState;
    const error = validate(form, mode)[key];
    if (error) setErrors((current) => ({ ...current, [key]: error }));
    else clearError(key);
    return !error;
  };

  // Tạo ô nhập chung và khóa các trường chỉ đọc theo từng chế độ.
  const renderInput = (
    key: TextKey,
    label: string,
    { required, placeholder, value }: FieldOptions = {}
  ) => (
    <Input
      label={label}
      name={key}
      autoComplete={autoCompleteValues[key]}
      value={key === "dateOfBirth" && !readOnly ? birthdayInput(value ?? form[key]) : value ?? form[key]}
      onChange={(nextValue) =>
        updateField(
          key,
          key === "dateOfBirth" ? nextValue.split("-").reverse().join("/") : nextValue
        )
      }
      type={key === "dateOfBirth" && !readOnly ? "date" : key === "phone" ? "tel" : "text"}
      placeholder={placeholder}
      required={required}
      readOnly={readOnly || (editing && lockedFields.has(key))}
      error={errors[key]}
      position="left"
    />
  );

  const footer = (
    <>
      <Button
        text={readOnly ? "Đóng" : "Huỷ"}
        primary={false}
        hover
        onClick={() => navigate("/customers")}
      />
      {!readOnly && !missing && (
        <Button text={editing ? "Lưu" : "Thêm"} hover type="submit" />
      )}
    </>
  );

  const content = (
    <>
      {missing ? (
        <p className={inputStyles["input-label"]}>
          Không tìm thấy hội viên với mã <strong>"{id}"</strong>.
        </p>
      ) : (
        <div className={styles.columns}>
          <Section title="1. Thông tin cá nhân" className={styles.personal}>
            {renderInput("loginCode", "Mã đăng nhập", {
              required: true,
              placeholder: "Nhập mã Khách hàng",
            })}
            {renderInput("cardCode", "Mã thẻ", {
              placeholder: "Nhập mã thẻ",
            })}
            {renderInput("fullName", "Họ và tên", {
              required: true,
              placeholder: "Nhập họ và tên",
            })}
            {renderInput("dateOfBirth", "Ngày sinh", {
              placeholder: "dd/mm/yyyy",
            })}

            {readOnly ? (
              renderInput("gender", "Giới tính", {
                value:
                  genderOptions.find((option) => option.value === form.gender)
                    ?.label ?? "",
              })
            ) : (
              <Radio
                label="Giới tính"
                name="gender"
                options={genderOptions}
                value={form.gender}
                onChange={(value) => updateField("gender", value)}
              />
            )}

            {renderInput("phone", "Số điện thoại", {
              placeholder: "Nhập số điện thoại",
            })}
            {renderInput("email", "Email", {
              required: true,
              placeholder: "Nhập/chọn địa chỉ email",
            })}

            <div
              className={`${inputStyles["input-field"]} ${inputStyles["input-position-left"]}`}
            >
              <span className={inputStyles["input-label"]}>Ảnh đại diện</span>

              {readOnly ? (
                <img
                  className={styles.avatar}
                  src={avatarPreview || defaultAvatar}
                  alt="Ảnh đại diện hội viên"
                />
              ) : (
                <div className={styles["uploader-field"]}>
                  <div className={styles.uploader}>
                    <input
                      ref={fileInputRef}
                      id={avatarId}
                      className={styles["uploader-input"]}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                    />
                    <label
                      className={styles["uploader-frame"]}
                      htmlFor={avatarId}
                    >
                      {avatarPreview ? (
                        <>
                          <img
                            className={`${styles["uploader-preview"]} ${
                              editing ? styles["preview-existing"] : ""
                            }`}
                            src={avatarPreview}
                            alt={
                              editing
                                ? "Ảnh đại diện hội viên"
                                : "Ảnh đại diện đã chọn"
                            }
                          />
                          {editing && (
                            <span
                              className={styles["uploader-overlay"]}
                              aria-hidden="true"
                            >
                              <img
                                className={styles["uploader-icon"]}
                                src={cameraWhite}
                                alt=""
                              />
                            </span>
                          )}
                        </>
                      ) : (
                        <img
                          className={styles["uploader-icon"]}
                          src={cameraPlus}
                          alt=""
                        />
                      )}
                    </label>
                    {avatarPreview && (
                      <button
                        type="button"
                        className={styles["uploader-remove"]}
                        onClick={handleAvatarRemove}
                        aria-label="Xóa ảnh đại diện"
                      >
                        <img
                          className={styles["uploader-remove-icon"]}
                          src={deleteIcon}
                          alt=""
                        />
                      </button>
                    )}
                  </div>
                  {errors.avatar && (
                    <span
                      className={inputStyles["input-error-message"]}
                      role="alert"
                    >
                      {errors.avatar}
                    </span>
                  )}
                </div>
              )}
            </div>
          </Section>

          <div className={styles.column}>
            <Section
              title="2. Thông tin đơn vị"
              className={styles.organisation}
            >
              {renderInput("organisationName", "Tên đơn vị", {
                placeholder: "Nhập tên đơn vị",
              })}
              {renderInput("organisationRole", "Chức vụ", {
                placeholder: "Nhập chức vụ",
              })}
            </Section>

            <Section title="3. Chức vụ hội" className={styles.position}>
              {renderInput(
                "position",
                mode === "create" ? "Chức danh" : "Chức vụ",
                {
                  required: true,
                  placeholder:
                    mode === "create" ? "Nhập chức danh" : "Nhập chức vụ",
                }
              )}

              {readOnly ? (
                <Input
                  label="Nhiệm kỳ"
                  value={form.terms.join("     ")}
                  onChange={(value) => updateField("terms", [value])}
                  required
                  readOnly
                  position="left"
                />
              ) : (
                <>
                  <div
                    className={`${inputStyles["input-field"]} ${inputStyles["input-position-left"]}`}
                    role="group"
                    aria-labelledby={`${termId}-label`}
                    aria-describedby={
                      errors.terms ? `${termId}-error` : undefined
                    }
                  >
                    <label
                      id={`${termId}-label`}
                      htmlFor={termId}
                      className={inputStyles["input-label"]}
                    >
                      Nhiệm kỳ
                      <span className={inputStyles["input-required"]}> *</span>
                    </label>
                    <div className={inputStyles["input-control"]}>
                      <Select
                        id={termId}
                        options={termOptions}
                        value={form.terms}
                        onChange={(value) => updateField("terms", value)}
                        placeholder="Chọn nhiệm kỳ (được phép chọn nhiều)"
                        required
                        multiple
                      />
                      {errors.terms && (
                        <span
                          id={`${termId}-error`}
                          className={inputStyles["input-error-message"]}
                          role="alert"
                        >
                          {errors.terms}
                        </span>
                      )}
                    </div>
                  </div>
                  <Radio
                    label="Quyền điểm danh"
                    name="attendanceRight"
                    options={attendanceOptions}
                    value={form.attendanceRight}
                    onChange={(value) => updateField("attendanceRight", value)}
                  />
                </>
              )}
            </Section>

            {mode !== "create" && (
              <Section title="4. Thông tin tài khoản">
                {renderInput("loginInfo", "Thông tin đăng nhập", {
                  placeholder: "Nhập thông tin đăng nhập",
                })}
                {readOnly ? (
                  <div
                    className={`${inputStyles["input-field"]} ${inputStyles["input-position-left"]} ${styles["status-row"]}`}
                  >
                    <span className={inputStyles["input-label"]}>
                      Tình trạng hoạt động
                    </span>
                    <Status
                      text={
                        form.activityStatus === "inactive"
                          ? "Ngưng hoạt động"
                          : "Đang hoạt động"
                      }
                      status={
                        form.activityStatus === "inactive" ? "error" : "success"
                      }
                    />
                  </div>
                ) : (
                  <Radio
                    label="Tình trạng hoạt động"
                    name="activityStatus"
                    options={activityOptions}
                    value={form.activityStatus}
                    onChange={(value) => updateField("activityStatus", value)}
                  />
                )}
              </Section>
            )}
          </div>
        </div>
      )}
    </>
  );

  return (
    <form
      noValidate
      onKeyDown={createFormKeyDown({ validateField })}
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <CustomerFormLayout title={titles[mode]} footer={footer}>
        {mode === "create" ? (
          <div className={styles["create-fields"]}>{content}</div>
        ) : (
          content
        )}
      </CustomerFormLayout>
    </form>
  );
};

export default CommitteeForm;
