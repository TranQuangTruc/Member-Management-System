import { useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import type { ChangeEvent } from "react";

import type { UserPageContext } from "../User";
import type { AdminAccount as AdminAccountModel } from "../../../types/typesAdminAccount";

import { formatPhoneInput } from "../../../utils/formatCustomer";

import cameraWhite from "../../../assets/icons/camera-white.svg";
import Eye from "../../../assets/icons/Eye.svg";
import EyeOff from "../../../assets/icons/EyeOff.svg";
import deleteIcon from "../../../assets/icons/material-symbols_delete-outline.svg";

import Input from "../../../components/Input/Input";
import Select from "../../../components/Select/Select";
import Radio from "../../../components/Radio/Radio";
import Button from "../../../components/Button/Button";

import styles from "./AdminForm.module.css";

const ACCOUNT_PATH = "/settings/users/accounts";

const STATUS_OPTIONS = [
  { label: "Đang hoạt động", value: "active" },
  { label: "Ngưng hoạt động", value: "inactive" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^0\d{9,10}$/;

type FormValues = {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: string;
  status: string;
};

type PasswordField = "password" | "confirmPassword";

type FormErrors = Partial<Record<keyof FormValues | "avatar", string>>;

const INITIAL_VALUES: FormValues = {
  username: "",
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  role: "",
  status: "",
};

function AdminForm() {
  const navigate = useNavigate();
  const { roles, accounts, setAccounts } =
    useOutletContext<UserPageContext>();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [avatar, setAvatar] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<PasswordField, boolean>
  >({
    password: false,
    confirmPassword: false,
  });

  const roleOptions = roles.map((item) => ({
    label: item.name,
    value: item.name,
  }));

  // Cap nhat gia tri truong va kiem tra loi lien quan.
  // Cap nhat gia tri va kiem tra lai loi cua truong lien quan.
const updateField = (field: keyof FormValues, rawValue: string) => {
  const value =
    field === "phone" ? formatPhoneInput(rawValue) : rawValue;

  const nextValues = {
    ...values,
    [field]: value,
  };

  setValues(nextValues);

  setErrors((current) => {
    const next = { ...current };

    if (field === "username" && value.trim()) {
      delete next.username;
    }

    if (field === "fullName" && value.trim()) {
      delete next.fullName;
    }

    if (field === "email") {
      if (!value.trim()) {
        next.email = "Vui lòng nhập email người dùng.";
      } else if (!EMAIL_REGEX.test(value.trim())) {
        next.email = "Email không đúng định dạng.";
      } else {
        delete next.email;
      }
    }

    if (field === "phone") {
      if (!value.trim()) {
        next.phone = "Vui lòng nhập số điện thoại.";
      } else if (!PHONE_REGEX.test(value)) {
        next.phone =
          "Số điện thoại phải bắt đầu bằng 0 và gồm 10 hoặc 11 chữ số.";
      } else {
        delete next.phone;
      }
    }

    if (field === "password" || field === "confirmPassword") {
      if (!nextValues.password) {
        next.password = "Vui lòng nhập mật khẩu.";
      } else {
        delete next.password;
      }

      if (!nextValues.confirmPassword) {
        next.confirmPassword = next.confirmPassword
          ? next.confirmPassword
          : current.confirmPassword === "Vui lòng xác nhận mật khẩu."
            ? current.confirmPassword
            : "";
        if (!next.confirmPassword) {
          delete next.confirmPassword;
        }
      } else if (nextValues.password !== nextValues.confirmPassword) {
        next.confirmPassword = "Mật khẩu xác nhận không khớp.";
      } else {
        delete next.confirmPassword;
      }
    }

    if (field === "role" && value) {
      delete next.role;
    }

    if (field === "status" && value) {
      delete next.status;
    }

    return next;
  });
};

  // An hoac hien noi dung mat khau.
  const togglePassword = (field: PasswordField) => {
    setVisiblePasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  // Kiem tra va doc anh dai dien duoc chon.
  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({
        ...current,
        avatar: "Vui lòng chọn file hình ảnh.",
      }));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setAvatar(String(reader.result ?? ""));

      setErrors((current) => {
        const next = { ...current };
        delete next.avatar;
        return next;
      });
    };

    reader.onerror = () => {
      setErrors((current) => ({
        ...current,
        avatar: "Không thể đọc file hình ảnh.",
      }));
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // Xoa anh dai dien da chon.
  const handleAvatarRemove = () => {
    setAvatar("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setErrors((current) => {
      const next = { ...current };
      delete next.avatar;
      return next;
    });
  };

  // Kiem tra cac truong bat buoc truoc khi luu.
  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!values.username.trim()) {
      nextErrors.username = "Vui lòng nhập tên đăng nhập.";
    }

    if (!values.fullName.trim()) {
      nextErrors.fullName = "Vui lòng nhập tên người dùng.";
    }

    if (!values.email.trim()) {
      nextErrors.email = "Vui lòng nhập email người dùng.";
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = "Email không đúng định dạng.";
    }

    if (!values.phone.trim()) {
      nextErrors.phone = "Vui lòng nhập số điện thoại.";
    } else if (!PHONE_REGEX.test(values.phone)) {
      nextErrors.phone =
        "Số điện thoại phải bắt đầu bằng 0 và gồm 10 hoặc 11 chữ số.";
    }

    if (!values.password.trim()) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
    }

    if (!values.confirmPassword) {
      nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu.";
    } else if (values.password !== values.confirmPassword) {
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    if (!values.role) {
      nextErrors.role = "Vui lòng chọn vai trò.";
    }

    if (!values.status) {
      nextErrors.status = "Vui lòng chọn trạng thái.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Tao tai khoan moi va quay lai danh sach.
  const handleSave = () => {
    if (!validate()) return;

    const nextId =
      Math.max(0, ...accounts.map((account) => account.id)) + 1;

    const newAccount: AdminAccountModel = {
      id: nextId,
      username: values.username.trim(),
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone,
      role: values.role,
      isActive: values.status === "active",
      lastAccess: "",
      avatar,
    };

    setAccounts((current) => [...current, newAccount]);
    navigate(ACCOUNT_PATH);
  };

  return (
    <div className={styles.form}>
      <div className={styles.formGrid}>
        {/* Cot thong tin tai khoan */}
        <div className={styles.formColumn}>
          <Input
            label="Tên đăng nhập"
            value={values.username}
            onChange={(value) => updateField("username", value)}
            placeholder="Nhập email"
            error={errors.username}
            position="left"
          />

          <Input
            label="Tên người dùng"
            value={values.fullName}
            onChange={(value) => updateField("fullName", value)}
            placeholder="Nhập tên người dùng"
            error={errors.fullName}
            position="left"
          />

          <Input
            label="Email người dùng"
            type="email"
            value={values.email}
            onChange={(value) => updateField("email", value)}
            placeholder="Nhập email người dùng"
            error={errors.email}
            position="left"
          />

          {/* Mat khau */}
          <div className={styles.passwordRow}>
            <label
              className={styles.passwordLabel}
              htmlFor="admin-password"
            >
              Mật khẩu
            </label>

            <div className={styles.passwordInputWrap}>
              <input
                id="admin-password"
                className={`${styles.passwordInput} ${
                  errors.password ? styles.passwordInputError : ""
                }`}
                type={visiblePasswords.password ? "text" : "password"}
                value={values.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
                placeholder="Nhập mật khẩu"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "admin-password-error" : undefined
                }
                autoComplete="new-password"
              />

              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => togglePassword("password")}
                aria-label={
                  visiblePasswords.password ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                }
                title={
                  visiblePasswords.password ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                }
              >
                <img
                  src={visiblePasswords.password ? Eye : EyeOff}
                  alt=""
                  aria-hidden="true"
                />
              </button>
            </div>

            {errors.password && (
              <span
                id="admin-password-error"
                className={styles.errorMessage}
                role="alert"
              >
                {errors.password}
              </span>
            )}
          </div>

          {/* Xac nhan mat khau */}
          <div className={styles.passwordRow}>
            <label
              className={styles.passwordLabel}
              htmlFor="admin-confirm-password"
            >
              Xác nhận mật khẩu
            </label>

            <div className={styles.passwordInputWrap}>
              <input
                id="admin-confirm-password"
                className={`${styles.passwordInput} ${
                  errors.confirmPassword ? styles.passwordInputError : ""
                }`}
                type={
                  visiblePasswords.confirmPassword ? "text" : "password"
                }
                value={values.confirmPassword}
                onChange={(event) =>
                  updateField("confirmPassword", event.target.value)
                }
                placeholder="Vui lòng xác nhận mật khẩu"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "admin-confirm-password-error"
                    : undefined
                }
                autoComplete="new-password"
              />

              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => togglePassword("confirmPassword")}
                aria-label={
                  visiblePasswords.confirmPassword
                    ? "Ẩn mật khẩu xác nhận"
                    : "Hiện mật khẩu xác nhận"
                }
                title={
                  visiblePasswords.confirmPassword
                    ? "Ẩn mật khẩu xác nhận"
                    : "Hiện mật khẩu xác nhận"
                }
              >
                <img
                  src={visiblePasswords.confirmPassword ? Eye : EyeOff}
                  alt=""
                  aria-hidden="true"
                />
              </button>
            </div>

            {errors.confirmPassword && (
              <span
                id="admin-confirm-password-error"
                className={styles.errorMessage}
                role="alert"
              >
                {errors.confirmPassword}
              </span>
            )}
          </div>
        </div>

        {/* Cot thong tin bo sung */}
        <div className={styles.formColumn}>
          <Input
            label="Số điện thoại"
            type="tel"
            value={values.phone}
            onChange={(value) => updateField("phone", value)}
            placeholder="Vui lòng nhập số điện thoại"
            error={errors.phone}
            position="left"
          />

          <div className={styles.selectGroup}>
            <Select
              label="Vai trò"
              options={roleOptions}
              value={values.role}
              onChange={(value) =>
                updateField("role", String(value ?? ""))
              }
              placeholder="Chọn vai trò"
              className={styles.roleSelect}
            />

            {errors.role && (
              <span className={styles.selectError} role="alert">
                {errors.role}
              </span>
            )}
          </div>

          <div className={styles.statusGroup}>
            <Radio
              label="Trạng thái"
              name="account-status"
              options={STATUS_OPTIONS}
              value={values.status}
              onChange={(value) => updateField("status", value)}
              className={styles.statusRadio}
            />
            {errors.status && (
                <span className={styles.selectError} role="alert">
                    {errors.status}
                </span>
            )}
          </div>

          {/* Anh dai dien */}
          <div className={styles.avatarRow}>
            <span className={styles.formLabel}>Ảnh đại diện</span>

            <div className={styles.uploaderField}>
              <div className={styles.uploader}>
                <input
                  ref={fileInputRef}
                  id="admin-avatar"
                  className={styles.uploaderInput}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />

                <label
                  className={styles.uploaderFrame}
                  htmlFor="admin-avatar"
                >
                  {avatar ? (
                    <>
                      <img
                        className={styles.uploaderPreview}
                        src={avatar}
                        alt="Ảnh đại diện đã chọn"
                      />
                      <span
                        className={styles.uploaderOverlay}
                        aria-hidden="true"
                      >
                        <img src={cameraWhite} alt="" />
                      </span>
                    </>
                  ) : (
                    <img
                      className={styles.uploaderIcon}
                      src={cameraWhite}
                      alt=""
                    />
                  )}
                </label>

                {avatar && (
                  <button
                    type="button"
                    className={styles.uploaderRemove}
                    onClick={handleAvatarRemove}
                    aria-label="Xóa ảnh đại diện"
                  >
                    <img
                      className={styles.uploaderRemoveIcon}
                      src={deleteIcon}
                      alt=""
                    />
                  </button>
                )}
              </div>

              {errors.avatar && (
                <span className={styles.selectError} role="alert">
                  {errors.avatar}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.formActions}>
        <Button
          text="Hủy"
          primary={false}
          hover
          onClick={() => navigate(ACCOUNT_PATH)}
        />

        <Button
          text="Thêm"
          hover
          onClick={handleSave}
        />
      </div>
    </div>
  );
}

export default AdminForm;