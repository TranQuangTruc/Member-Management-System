import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./EditCommitteeMember.css";
import Input from "../../components/Input/Input";
import Radio from "../../components/Radio/Radio";
import Select from "../../components/Select/Select";
import Button from "../../components/Button/Button";
import cameraPlus from "../../assets/icons/u_camera-plus.svg";
import cameraWhite from "../../assets/icons/camera-white.svg";
import deleteIcon from "../../assets/icons/material-symbols_delete-outline.svg";
import {
  committeeMemberActivityOptions as activityOptions,
  committeeMemberAttendanceOptions as attendanceOptions,
  committeeMemberGenderOptions as genderOptions,
  committeeMemberMockMembers as MOCK_MEMBERS,
  committeeMemberTermOptions as termOptions,
  emptyCommitteeMemberForm as emptyForm,
  type CommitteeMemberFormState,
} from "../../data/committee-member-form.mock";
import { memberRecords } from "../../data/customer-member.mock";

type FormState = CommitteeMemberFormState;

type FieldErrors = Partial<Record<keyof FormState, string>>;

type SectionProps = {
  title: string;
  modifier?: string;
  children: React.ReactNode;
};

/* Khối "tiêu đề section + card viền" — lặp lại 4 lần trong Figma, chỉ dùng nội bộ trang */
const Section: React.FC<SectionProps> = ({
  title,
  modifier = "",
  children,
}) => (
  <section className={`ecm-section ${modifier}`.trim()}>
    <h2 className="ecm-section__title">{title}</h2>

    <div className="ecm-section__card">
      <div className="ecm-section__body">{children}</div>
    </div>
  </section>
);

const REQUIRED_FIELDS: Array<keyof FormState> = [
  "loginCode",
  "fullName",
  "email",
  "position",
  "terms",
];

const REQUIRED_MESSAGES: Record<string, string> = {
  loginCode: "Vui lòng nhập mã đăng nhập",
  fullName: "Vui lòng nhập họ và tên",
  email: "Vui lòng nhập địa chỉ email",
  position: "Vui lòng nhập chức vụ",
  terms: "Vui lòng chọn nhiệm kỳ",
};

const validate = (values: FormState): FieldErrors => {
  const nextErrors: FieldErrors = {};

  REQUIRED_FIELDS.forEach((key) => {
    const raw = values[key];
    const isEmpty = Array.isArray(raw) ? raw.length === 0 : !raw.trim();

    if (isEmpty) {
      nextErrors[key] = REQUIRED_MESSAGES[key];
    }
  });

  return nextErrors;
};

const EditCommitteeMember: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const member = id ? MOCK_MEMBERS[id] : undefined;

  const [form, setForm] = useState<FormState>(() => member ?? emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [avatarPreview, setAvatarPreview] = useState<string>(
    () => member?.avatar ?? "",
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string>("");

  /* Giải phóng object URL khi rời trang để không rò rỉ bộ nhớ */
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = "";
      }
    };
  }, []);

  /* Xóa lỗi của trường vừa sửa để form không nhảy bố cục liên tục */
  const updateField = (key: keyof FormState, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    setErrors((prev) => {
      if (!prev[key]) return prev;

      const nextErrors = { ...prev };
      delete nextErrors[key];

      return nextErrors;
    });
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    /* Giải phóng URL cũ trước khi tạo preview mới */
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextUrl = URL.createObjectURL(file);

    previewUrlRef.current = nextUrl;
    setAvatarPreview(nextUrl);
  };

  const handleAvatarRemove = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }

    setAvatarPreview("");

    /* Reset input để người dùng chọn lại được chính file vừa xóa */
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const detailPath = `/customers/committee-members/${id}`;

  /* Hủy chỉnh sửa thì quay lại trang Member, không về trang chi tiết */
  const handleCancel = () => {
    navigate("/customers");
  };

  const handleSave = () => {
    const nextErrors = validate(form);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const memberIndex = memberRecords.findIndex((record) => record.id === id);

    if (memberIndex >= 0) {
      memberRecords[memberIndex] = {
        ...memberRecords[memberIndex],
        code: form.loginCode,
        name: form.fullName,
        email: form.email,
        organisation: form.organisationName,
        position: form.position,
        status: form.activityStatus === "inactive" ? "inactive" : "active",
      };
    }

    MOCK_MEMBERS[id!] = {
      ...form,
      terms: [...form.terms],
      avatar: avatarPreview,
    };

    navigate(detailPath);
  };

  if (!member) {
    return (
      <div className="ecm">
        <div className="ecm-card ecm-card--empty">
          <h1 className="ecm-title">Chỉnh sửa ban chấp hành</h1>

          <p className="ecm-empty">
            Không tìm thấy hội viên với mã <strong>"{id}"</strong>.
          </p>

          <div className="ecm-actions">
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
    <div className="ecm">
      <div className="ecm-card">
        <h1 className="ecm-title">Chỉnh sửa ban chấp hành</h1>

        <div className="ecm-columns">
          <Section
            title="1. Thông tin cá nhân"
            modifier="ecm-section--personal"
          >
            <Input
              label="Mã đăng nhập"
              value={form.loginCode}
              onChange={(value) => updateField("loginCode", value)}
              placeholder="Nhập mã Khách hàng"
              required
              readOnly
              error={errors.loginCode}
              className="ecm-field--locked"
              position="left"
            />

            <Input
              label="Mã thẻ"
              value={form.cardCode}
              onChange={(value) => updateField("cardCode", value)}
              placeholder="Nhập mã thẻ"
              readOnly
              className="ecm-field--locked"
              position="left"
            />

            <Input
              label="Họ và tên"
              value={form.fullName}
              onChange={(value) => updateField("fullName", value)}
              placeholder="Nhập họ và tên"
              required
              error={errors.fullName}
              position="left"
            />

            <Input
              label="Ngày sinh"
              value={form.dateOfBirth}
              onChange={(value) => updateField("dateOfBirth", value)}
              placeholder="Nhập ngày sinh"
              position="left"
            />

            <Radio
              label="Giới tính"
              name="gender"
              options={genderOptions}
              value={form.gender}
              onChange={(value) => updateField("gender", value)}
            />

            <Input
              label="Số điện thoại"
              value={form.phone}
              onChange={(value) => updateField("phone", value)}
              placeholder="Nhập số điện thoại"
              position="left"
            />

            <Input
              label="Email"
              value={form.email}
              onChange={(value) => updateField("email", value)}
              placeholder="Nhập/chọn địa chỉ email"
              required
              readOnly
              error={errors.email}
              className="ecm-field--locked"
              position="left"
            />

            <div className="ecm-row ecm-row--avatar">
              <span className="ecm-label">Ảnh đại diện</span>

              <div className="ecm-uploader">
                <input
                  ref={fileInputRef}
                  id="ecm-avatar-input"
                  className="ecm-uploader__input"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />

                <label
                  className="ecm-uploader__frame"
                  htmlFor="ecm-avatar-input"
                >
                  {avatarPreview ? (
                    <>
                      <img
                        className="ecm-uploader__preview"
                        src={avatarPreview}
                        alt="Ảnh đại diện hội viên"
                      />

                      <span
                        className="ecm-uploader__overlay"
                        aria-hidden="true"
                      >
                        <img
                          className="ecm-uploader__overlay-icon"
                          src={cameraWhite}
                          alt=""
                        />
                      </span>
                    </>
                  ) : (
                    <img
                      className="ecm-uploader__icon"
                      src={cameraPlus}
                      alt=""
                    />
                  )}
                </label>

                {avatarPreview && (
                  <button
                    type="button"
                    className="ecm-uploader__remove"
                    onClick={handleAvatarRemove}
                    aria-label="Xóa ảnh đại diện"
                  >
                    <img
                      className="ecm-uploader__remove-icon"
                      src={deleteIcon}
                      alt=""
                    />
                  </button>
                )}
              </div>
            </div>
          </Section>

          <div className="ecm-column ecm-column--right">
            <Section title="2. Thông tin đơn vị">
              <Input
                label="Tên đơn vị"
                value={form.organisationName}
                onChange={(value) => updateField("organisationName", value)}
                placeholder="Nhập tên đơn vị"
                position="left"
              />

              <Input
                label="Chức vụ"
                value={form.organisationRole}
                onChange={(value) => updateField("organisationRole", value)}
                placeholder="Nhập chức vụ"
                position="left"
              />
            </Section>

            <Section title="3. Chức vụ hội" modifier="ecm-section--term">
              <Input
                label="Chức vụ"
                value={form.position}
                onChange={(value) => updateField("position", value)}
                placeholder="Nhập chức vụ"
                required
                error={errors.position}
                position="left"
              />

              {/* Select chưa hỗ trợ prop error nên bọc riêng để hiện lỗi dưới control */}
              <div className="ecm-select-wrap">
                <Select
                  label="Nhiệm kỳ"
                  options={termOptions}
                  value={form.terms}
                  onChange={(value) =>
                    updateField("terms", value as string | string[])
                  }
                  placeholder="Chọn nhiệm kỳ (được phép chọn nhiều)"
                  required
                  multiple
                />

                {errors.terms && (
                  <span className="ecm-error">{errors.terms}</span>
                )}
              </div>

              <Radio
                label="Quyền điểm danh"
                name="attendanceRight"
                options={attendanceOptions}
                value={form.attendanceRight}
                onChange={(value) => updateField("attendanceRight", value)}
              />
            </Section>

            <Section title="4. Thông tin tài khoản">
              <Input
                label="Thông tin đăng nhập"
                value={form.loginInfo}
                onChange={(value) => updateField("loginInfo", value)}
                placeholder="Nhập thông tin đăng nhập"
                readOnly
                className="ecm-field--readonly"
                position="left"
              />

              <Radio
                label="Tình trạng hoạt động"
                name="activityStatus"
                options={activityOptions}
                value={form.activityStatus}
                onChange={(value) => updateField("activityStatus", value)}
              />
            </Section>
          </div>
        </div>

        <div className="ecm-actions">
          <Button text="Huỷ" primary={false} hover onClick={handleCancel} />

          <Button text="Lưu" hover onClick={handleSave} />
        </div>
      </div>
    </div>
  );
};

export default EditCommitteeMember;
