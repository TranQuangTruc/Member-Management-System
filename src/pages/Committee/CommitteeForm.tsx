import React from "react";
import Input from "../../components/Input/Input";
import Radio from "../../components/Radio/Radio";
import Select from "../../components/Select/Select";
import cameraPlus from "../../assets/icons/u_camera-plus.svg";
import cameraWhite from "../../assets/icons/camera-white.svg";
import deleteIcon from "../../assets/icons/material-symbols_delete-outline.svg";
import {
  committeeMemberActivityOptions as activityOptions,
  committeeMemberAttendanceOptions as attendanceOptions,
  committeeMemberGenderOptions as genderOptions,
  committeeMemberTermOptions as termOptions,
  type CommitteeMemberFormState,
} from "../../data/committee.mock";

export type FormErrors = Partial<
  Record<keyof CommitteeMemberFormState, string>
> & {
  avatar?: string;
};

type FormProps = {
  mode: "create" | "edit";
  form: CommitteeMemberFormState;
  errors: FormErrors;
  avatarPreview: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (
    key: keyof CommitteeMemberFormState,
    value: string | string[],
  ) => void;
  onAvatarChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAvatarRemove: () => void;
};

type SectionProps = {
  prefix: string;
  title: string;
  modifier?: string;
  children: React.ReactNode;
};

const Section = ({
  prefix,
  title,
  modifier = "",
  children,
}: SectionProps) => (
  <section className={`${prefix}-section ${modifier}`.trim()}>
    <h2 className={`${prefix}-section-title`}>{title}</h2>
    <div className={`${prefix}-section-card`}>
      <div className={`${prefix}-section-body`}>{children}</div>
    </div>
  </section>
);

const CommitteeForm = ({
  mode,
  form,
  errors,
  avatarPreview,
  fileInputRef,
  onChange,
  onAvatarChange,
  onAvatarRemove,
}: FormProps) => {
  const editing = mode === "edit";
  const prefix = editing ? "ecm" : "ccm";
  const avatarId = `${prefix}-avatar-input`;

  return (
    <div className={`${prefix}-columns`}>
      <Section
        prefix={prefix}
        title="1. Thông tin cá nhân"
        modifier={`${prefix}-section-personal`}
      >
        <Input
          name="loginCode"
          label="Mã đăng nhập"
          value={form.loginCode}
          onChange={(value) => onChange("loginCode", value)}
          placeholder="Nhập mã Khách hàng"
          required
          error={errors.loginCode}
          position="left"
          className="ecm-input-gray"
        />

        <Input
          name="cardCode"
          label="Mã thẻ"
          value={form.cardCode}
          onChange={(value) => onChange("cardCode", value)}
          placeholder="Nhập mã thẻ"
          position="left"
          className="ecm-input-gray"
        />

        <Input
          name="fullName"
          label="Họ và tên"
          value={form.fullName}
          onChange={(value) => onChange("fullName", value)}
          placeholder="Nhập họ và tên"
          required
          error={errors.fullName}
          position="left"
        />

        <Input
          name="dateOfBirth"
          label="Ngày sinh"
          value={form.dateOfBirth}
          onChange={(value) => onChange("dateOfBirth", value)}
          placeholder="Nhập ngày sinh"
          position="left"
        />

        <Radio
          label="Giới tính"
          name="gender"
          options={genderOptions}
          value={form.gender}
          onChange={(value) => onChange("gender", value)}
        />

        <Input
          name="phone"
          label="Số điện thoại"
          value={form.phone}
          onChange={(value) => onChange("phone", value)}
          placeholder="Nhập số điện thoại"
          position="left"
        />

        <Input
          name="email"
          label="Email"
          value={form.email}
          onChange={(value) => onChange("email", value)}
          placeholder="Nhập/chọn địa chỉ email"
          required
          error={errors.email}
          position="left"
          className="ecm-input-gray"
        />

        <div className={`${prefix}-row ${prefix}-row-avatar`}>
          <span className={`${prefix}-label`}>Ảnh đại diện</span>

          <div className={`${prefix}-uploader-field`}>
            <div className={`${prefix}-uploader`}>
              <input
                ref={fileInputRef}
                id={avatarId}
                className={`${prefix}-uploader-input`}
                type="file"
                accept="image/*"
                onChange={onAvatarChange}
              />

              <label
                className={`${prefix}-uploader-frame`}
                htmlFor={avatarId}
              >
                {avatarPreview ? (
                  <>
                    <img
                      className={`${prefix}-uploader-preview`}
                      src={avatarPreview}
                      alt={
                        editing
                          ? "Ảnh đại diện hội viên"
                          : "Ảnh đại diện đã chọn"
                      }
                    />

                    {editing && (
                      <span
                        className={`${prefix}-uploader-overlay`}
                        aria-hidden="true"
                      >
                        <img
                          className={`${prefix}-uploader-overlay-icon`}
                          src={cameraWhite}
                          alt=""
                        />
                      </span>
                    )}
                  </>
                ) : (
                  <img
                    className={`${prefix}-uploader-icon`}
                    src={cameraPlus}
                    alt=""
                  />
                )}
              </label>

              {avatarPreview && (
                <button
                  type="button"
                  className={`${prefix}-uploader-remove`}
                  onClick={onAvatarRemove}
                  aria-label="Xóa ảnh đại diện"
                >
                  <img
                    className={`${prefix}-uploader-remove-icon`}
                    src={deleteIcon}
                    alt=""
                  />
                </button>
              )}
            </div>

            {errors.avatar && (
              <span className={`${prefix}-error`} role="alert">
                {errors.avatar}
              </span>
            )}
          </div>
        </div>
      </Section>

      <div className={`${prefix}-column ${prefix}-column-right`}>
        <Section
          prefix={prefix}
          title="2. Thông tin đơn vị"
          modifier={editing ? "" : `${prefix}-section-org`}
        >
          <Input
            name="organisationName"
            label="Tên đơn vị"
            value={form.organisationName}
            onChange={(value) => onChange("organisationName", value)}
            placeholder="Nhập tên đơn vị"
            position="left"
          />

          <Input
            name="organisationRole"
            label="Chức vụ"
            value={form.organisationRole}
            onChange={(value) => onChange("organisationRole", value)}
            placeholder="Nhập chức vụ"
            position="left"
          />
        </Section>

        <Section
          prefix={prefix}
          title="3. Chức vụ hội"
          modifier={`${prefix}-section-term`}
        >
          <Input
            name="position"
            label={editing ? "Chức vụ" : "Chức danh"}
            value={form.position}
            onChange={(value) => onChange("position", value)}
            placeholder={editing ? "Nhập chức vụ" : "Nhập chức danh"}
            required
            error={errors.position}
            position="left"
          />

          <div className={`${prefix}-select-wrap`}>
            <Select
              name="terms"
              label="Nhiệm kỳ"
              options={termOptions}
              value={form.terms}
              onChange={(value) =>
                onChange("terms", value as string | string[])
              }
              placeholder="Chọn nhiệm kỳ (được phép chọn nhiều)"
              required
              multiple
            />

            {errors.terms && (
              <span className={`${prefix}-error`}>{errors.terms}</span>
            )}
          </div>

          <Radio
            label="Quyền điểm danh"
            name="attendanceRight"
            options={attendanceOptions}
            value={form.attendanceRight}
            onChange={(value) => onChange("attendanceRight", value)}
          />
        </Section>

        {editing && (
          <Section prefix={prefix} title="4. Thông tin tài khoản">
            <Input
              name="loginInfo"
              label="Thông tin đăng nhập"
              value={form.loginInfo}
              onChange={(value) => onChange("loginInfo", value)}
              placeholder="Nhập thông tin đăng nhập"
              position="left"
              className="ecm-input-gray"
            />

            <Radio
              label="Tình trạng hoạt động"
              name="activityStatus"
              options={activityOptions}
              value={form.activityStatus}
              onChange={(value) => onChange("activityStatus", value)}
            />
          </Section>
        )}
      </div>
    </div>
  );
};

export default CommitteeForm;
