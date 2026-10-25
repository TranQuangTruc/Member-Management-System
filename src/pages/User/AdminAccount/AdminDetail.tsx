
import { useEffect, useMemo, useRef, useState } from "react";
import {
  useNavigate,
  useOutletContext,
  useParams,
  useLocation,
} from "react-router-dom";
import type { ChangeEvent } from "react";

import type { UserPageContext } from "../User";
import type { AdminAccount } from "../../../types/typesAdminAccount";

import { formatPhoneInput } from "../../../utils/formatCustomer";

import Input from "../../../components/Input/Input";
import Select from "../../../components/Select/Select";
import Radio from "../../../components/Radio/Radio";
import Status from "../../../components/Status/Status";
import Button from "../../../components/Button/Button";

import cameraWhite from "../../../assets/icons/camera-white.svg";
import deleteIcon from "../../../assets/icons/material-symbols_delete-outline.svg";
import Eye from "../../../assets/icons/Eye.svg";
import EyeOff from "../../../assets/icons/EyeOff.svg";

import styles from "./AdminDetail.module.css";

const ACCOUNT_PATH = "/settings/users/accounts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^0\d{9,10}$/;

const STATUS_OPTIONS = [
  { label: "Đang hoạt động", value: "active" },
  { label: "Ngưng hoạt động", value: "inactive" },
];

type DetailValues = {
  email: string;
  phone: string;
  role: string;
  status: string;
  avatar: string;
  password: string;
  confirmPassword: string;
};

type DetailErrors = Partial<
  Record<
    | "email"
    | "phone"
    | "role"
    | "status"
    | "password"
    | "confirmPassword",
    string
  >
>;

type PasswordField = "password" | "confirmPassword";

// Tao gia tri ban dau tu tai khoan.
function getInitialValues(account: AdminAccount): DetailValues {
  return {
    email: account.email ?? "",
    phone: account.phone ?? "",
    role: account.role ?? "",
    status: account.isActive ? "active" : "inactive",
    avatar: account.avatar ?? "",
    password: "",
    confirmPassword: "",
  };
}

function AdminDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const { roles, accounts, setAccounts } =
    useOutletContext<UserPageContext>();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Xac dinh trang dang xem hay chinh sua theo URL.
  const editing = location.pathname.endsWith("/edit");

  // Tim tai khoan theo ID tren URL.
  const account = useMemo(
    () => accounts.find((item) => item.id === Number(id)),
    [accounts, id],
  );

  const [values, setValues] = useState<DetailValues | null>(null);
  const [savedValues, setSavedValues] = useState<DetailValues | null>(null);
  const [errors, setErrors] = useState<DetailErrors>({});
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

  // Dong bo form khi tai khoan thay doi.
  useEffect(() => {
    if (!account) return;

    const initialValues = getInitialValues(account);

    setValues(initialValues);
    setSavedValues(initialValues);
    setErrors({});
    setVisiblePasswords({
      password: false,
      confirmPassword: false,
    });
  }, [account]);

  // Cap nhat truong va kiem tra loi tuong ung.
  const updateField = (field: keyof DetailValues, rawValue: string) => {
    const value =
      field === "phone" ? formatPhoneInput(rawValue) : rawValue;

    setValues((current) => {
      if (!current) return current;

      const nextValues = { ...current, [field]: value };

      setErrors((currentErrors) => {
        const nextErrors = { ...currentErrors };

        if (field === "email") {
          if (!value.trim()) {
            nextErrors.email = "Vui lòng nhập email người dùng.";
          } else if (!EMAIL_REGEX.test(value.trim())) {
            nextErrors.email = "Email không đúng định dạng.";
          } else {
            delete nextErrors.email;
          }
        }

        if (field === "phone") {
          if (!value.trim()) {
            nextErrors.phone = "Vui lòng nhập số điện thoại.";
          } else if (!PHONE_REGEX.test(value)) {
            nextErrors.phone =
              "Số điện thoại phải bắt đầu bằng 0 và gồm 10 hoặc 11 chữ số.";
          } else {
            delete nextErrors.phone;
          }
        }

        if (field === "role" && value) {
          delete nextErrors.role;
        }

        if (field === "status" && value) {
          delete nextErrors.status;
        }

        if (field === "password" || field === "confirmPassword") {
          const password = nextValues.password;
          const confirmPassword = nextValues.confirmPassword;
          const hasPassword = password.length > 0;
          const hasConfirmPassword = confirmPassword.length > 0;

          if (!hasPassword && !hasConfirmPassword) {
            delete nextErrors.password;
            delete nextErrors.confirmPassword;
          } else {
            if (!password.trim()) {
              nextErrors.password = "Vui lòng nhập mật khẩu mới.";
            } else if (password.length < 8) {
              nextErrors.password =
                "Mật khẩu phải có ít nhất 8 ký tự.";
            } else {
              delete nextErrors.password;
            }

            if (!hasConfirmPassword) {
              nextErrors.confirmPassword =
                "Vui lòng nhập lại mật khẩu mới.";
            } else if (password !== confirmPassword) {
              nextErrors.confirmPassword =
                "Mật khẩu nhập lại không khớp.";
            } else {
              delete nextErrors.confirmPassword;
            }
          }
        }

        return nextErrors;
      });

      return nextValues;
    });
  };

  // An hoac hien noi dung mat khau.
  const togglePassword = (field: PasswordField) => {
    setVisiblePasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  // Kiem tra cac truong truoc khi luu.
  const validate = () => {
    if (!values) return false;

    const nextErrors: DetailErrors = {};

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

    if (!values.role) {
      nextErrors.role = "Vui lòng chọn vai trò.";
    }

    if (!values.status) {
      nextErrors.status = "Vui lòng chọn trạng thái.";
    }

    // Chi kiem tra mat khau khi nguoi dung muon thay doi.
    const hasPassword = values.password.length > 0;
    const hasConfirmPassword = values.confirmPassword.length > 0;

    if (hasPassword || hasConfirmPassword) {
      if (!values.password.trim()) {
        nextErrors.password = "Vui lòng nhập mật khẩu mới.";
      } else if (values.password.length < 8) {
        nextErrors.password = "Mật khẩu phải có ít nhất 8 ký tự.";
      }

      if (!values.confirmPassword.trim()) {
        nextErrors.confirmPassword =
          "Vui lòng nhập lại mật khẩu mới.";
      } else if (values.password !== values.confirmPassword) {
        nextErrors.confirmPassword = "Mật khẩu nhập lại không khớp.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Bat dau chinh sua va cap nhat URL.
  const handleEdit = () => {
    if (!values || !id) return;

    setSavedValues({ ...values });
    setErrors({});
    setVisiblePasswords({
      password: false,
      confirmPassword: false,
    });

    navigate(`${ACCOUNT_PATH}/${id}/edit`);
  };

  // Huy chinh sua va khoi phuc du lieu truoc khi sua.
  const handleCancelEdit = () => {
    if (savedValues) {
      setValues({ ...savedValues });
    }

    setErrors({});
    setVisiblePasswords({
      password: false,
      confirmPassword: false,
    });

    navigate(`${ACCOUNT_PATH}/${id}`);
  };

  // Luu thong tin tai khoan va quay lai trang chi tiet.
  const handleSave = () => {
    if (!account || !values || !validate()) return;

    setAccounts((current) =>
      current.map((item) =>
        item.id === account.id
          ? {
              ...item,
              email: values.email.trim(),
              phone: values.phone.trim(),
              role: values.role,
              isActive: values.status === "active",
              avatar: values.avatar,
            }
          : item,
      ),
    );

    const nextValues = {
      ...values,
      password: "",
      confirmPassword: "",
    };

    setValues(nextValues);
    setSavedValues(nextValues);
    setErrors({});
    setVisiblePasswords({
      password: false,
      confirmPassword: false,
    });

    navigate(`${ACCOUNT_PATH}/${id}`);
  };

  // Doc anh dai dien duoc chon tu may tinh.
  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("avatar", reader.result);
      }
    };

    reader.onerror = () => {
      event.target.value = "";
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // Xoa anh dai dien hien tai.
  const handleRemoveAvatar = () => {
    updateField("avatar", "");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (!account || !values) {
    return (
      <div className={styles.notFound}>
        Không tìm thấy tài khoản.
        <Button
          text="Quay lại"
          primary={false}
          hover
          onClick={() => navigate(ACCOUNT_PATH)}
        />
      </div>
    );
  }

  return (
    <div className={styles.form}>
      <div className={styles.formGrid}>
        <div className={styles.formColumn}>
          <div className={styles.inputRow}>
            <label className={styles.formLabel}>Tên đăng nhập</label>
            <Input
              value={account.username}
              onChange={() => {}}
              readOnly
            />
          </div>

          <div className={styles.inputRow}>
            <label className={styles.formLabel}>Tên người dùng</label>
            <Input
              value={account.fullName}
              onChange={() => {}}
              readOnly
            />
          </div>

          <div className={styles.inputRow}>
            <label className={styles.formLabel}>Email người dùng</label>
            <Input
              value={values.email}
              onChange={(value) => updateField("email", value)}
              readOnly={!editing}
              error={editing ? errors.email : undefined}
            />
          </div>

          {editing && (
            <>
              <div className={styles.passwordRow}>
                <label
                  className={styles.passwordLabel}
                  htmlFor="admin-detail-password"
                >
                  Mật khẩu mới
                </label>

                <div className={styles.passwordField}>
                  <div className={styles.passwordInputWrap}>
                    <input
                      id="admin-detail-password"
                      className={`${styles.passwordInput} ${
                        errors.password ? styles.passwordInputError : ""
                      }`}
                      type={visiblePasswords.password ? "text" : "password"}
                      value={values.password}
                      onChange={(event) =>
                        updateField("password", event.target.value)
                      }
                      placeholder="Nhập mật khẩu mới"
                      autoComplete="new-password"
                    />

                    <button
                      type="button"
                      className={styles.passwordToggle}
                      onClick={() => togglePassword("password")}
                      aria-label={
                        visiblePasswords.password
                          ? "Ẩn mật khẩu"
                          : "Hiện mật khẩu"
                      }
                    >
                      <img
                        src={visiblePasswords.password ? Eye : EyeOff}
                        alt=""
                      />
                    </button>
                  </div>

                  {errors.password && (
                    <span className={styles.errorMessage}>
                      {errors.password}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.passwordRow}>
                <label
                  className={styles.passwordLabel}
                  htmlFor="admin-detail-confirm-password"
                >
                  Nhập lại mật khẩu
                </label>

                <div className={styles.passwordField}>
                  <div className={styles.passwordInputWrap}>
                    <input
                      id="admin-detail-confirm-password"
                      className={`${styles.passwordInput} ${
                        errors.confirmPassword
                          ? styles.passwordInputError
                          : ""
                      }`}
                      type={
                        visiblePasswords.confirmPassword
                          ? "text"
                          : "password"
                      }
                      value={values.confirmPassword}
                      onChange={(event) =>
                        updateField("confirmPassword", event.target.value)
                      }
                      placeholder="Nhập lại mật khẩu mới"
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
                    >
                      <img
                        src={
                          visiblePasswords.confirmPassword ? Eye : EyeOff
                        }
                        alt=""
                      />
                    </button>
                  </div>

                  {errors.confirmPassword && (
                    <span className={styles.errorMessage}>
                      {errors.confirmPassword}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className={styles.formColumn}>
          <div className={styles.inputRow}>
            <label className={styles.formLabel}>Số điện thoại</label>
            <Input
              value={values.phone}
              onChange={(value) => updateField("phone", value)}
              readOnly={!editing}
              error={editing ? errors.phone : undefined}
            />
          </div>

          <div className={styles.selectGroup}>
            <label className={styles.formLabel}>Vai trò</label>

            {editing ? (
              <Select
                value={values.role}
                onChange={(value) =>
                  updateField("role", String(value ?? ""))
                }
                options={roleOptions}
                placeholder="Chọn vai trò"
              />
            ) : (
              <Input
                value={values.role || "-"}
                onChange={() => {}}
                readOnly
              />
            )}

            {editing && errors.role && (
              <span className={styles.selectError}>{errors.role}</span>
            )}
          </div>

          <div className={styles.statusGroup}>
            <label className={styles.formLabel}>Trạng thái</label>

            {editing ? (
              <Radio
                name="status"
                options={STATUS_OPTIONS}
                value={values.status}
                onChange={(value) => updateField("status", value)}
                className={styles.statusRadio}
              />
            ) : (
              <Status
                status={values.status === "active" ? "success" : "error"}
                text={
                  values.status === "active"
                    ? "Đang hoạt động"
                    : "Ngưng hoạt động"
                }
              />
            )}

            {editing && errors.status && (
              <span className={styles.selectError}>{errors.status}</span>
            )}
          </div>

          <div className={styles.avatarRow}>
            <label className={styles.formLabel}>Ảnh đại diện</label>

            <div className={styles.uploaderField}>
              {editing ? (
                <div className={styles.uploader}>
                  <input
                    ref={fileInputRef}
                    id="admin-detail-avatar"
                    type="file"
                    accept="image/*"
                    className={styles.uploaderInput}
                    onChange={handleAvatarChange}
                  />

                  <label
                    className={styles.uploaderFrame}
                    htmlFor="admin-detail-avatar"
                  >
                    {values.avatar ? (
                      <>
                        <img
                          src={values.avatar}
                          alt="Ảnh đại diện"
                          className={styles.uploaderPreview}
                        />
                        <span className={styles.uploaderOverlay}>
                          <img src={cameraWhite} alt="" />
                        </span>
                      </>
                    ) : (
                      <img
                        src={cameraWhite}
                        alt=""
                        className={styles.uploaderIcon}
                      />
                    )}
                  </label>

                  {values.avatar && (
                    <button
                      type="button"
                      className={styles.uploaderRemove}
                      onClick={handleRemoveAvatar}
                      aria-label="Xóa ảnh đại diện"
                    >
                      <img
                        src={deleteIcon}
                        alt=""
                        className={styles.uploaderRemoveIcon}
                      />
                    </button>
                  )}
                </div>
              ) : values.avatar ? (
                <div className={styles.uploader}>
                  <img
                    src={values.avatar}
                    alt="Ảnh đại diện"
                    className={styles.uploaderPreview}
                  />
                </div>
              ) : (
                <span>-</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.formActions}>
        {editing ? (
          <>
            <Button
              text="Hủy"
              primary={false}
              hover
              onClick={handleCancelEdit}
            />
            <Button text="Lưu" hover onClick={handleSave} />
          </>
        ) : (
          <>
            <Button
              text="Đóng"
              primary={false}
              hover
              onClick={() => navigate(ACCOUNT_PATH)}
            />
            <Button text="Chỉnh sửa" hover onClick={handleEdit} />
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDetail;
