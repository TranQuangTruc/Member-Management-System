import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Committee.css";
import Button from "../../components/Button/Button";
import CommitteeForm, { type FormErrors } from "./CommitteeForm";
import {
  emptyCommitteeMemberForm as initialForm,
  addCommitteeMember,
  type CommitteeMemberFormState,
} from "../../data/committee.mock";

type FormState = CommitteeMemberFormState;

type FieldErrors = FormErrors;

const requiredFields: Array<keyof FormState> = [
  "loginCode",
  "fullName",
  "email",
  "position",
  "terms",
];

const requiredMessages: Record<string, string> = {
  loginCode: "Vui lòng nhập mã đăng nhập",
  fullName: "Vui lòng nhập họ và tên",
  email: "Vui lòng nhập địa chỉ email",
  position: "Vui lòng nhập chức danh",
  terms: "Vui lòng chọn nhiệm kỳ",
};

/* Kiểm tra các trường bắt buộc trước khi tạo hội viên. */
const validate = (values: FormState): FieldErrors => {
  const nextErrors: FieldErrors = {};

  requiredFields.forEach((key) => {
    const raw = values[key];
    const isEmpty = Array.isArray(raw) ? raw.length === 0 : !raw.trim();

    if (isEmpty) {
      nextErrors[key] = requiredMessages[key];
    }
  });

  return nextErrors;
};

/* Quản lý dữ liệu form thêm mới và điều hướng sau khi lưu. */
const CommitteeCreate: React.FC = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [avatarPreview, setAvatarPreview] = useState<string>("");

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

  /* Tạo ảnh xem trước từ file người dùng chọn. */
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      setErrors((prev) => ({ ...prev, avatar: "Chỉ chấp nhận tệp hình ảnh." }));
      return;
    }

    setErrors((prev) => {
      if (!prev.avatar) return prev;
      const nextErrors = { ...prev };
      delete nextErrors.avatar;
      return nextErrors;
    });

    /* Giải phóng URL cũ trước khi tạo preview mới */
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextUrl = URL.createObjectURL(file);

    previewUrlRef.current = nextUrl;
    setAvatarPreview(nextUrl);
  };

  /* Xóa ảnh xem trước và reset ô chọn file. */
  const handleAvatarRemove = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }

    setAvatarPreview("");
    setErrors((prev) => {
      if (!prev.avatar) return prev;
      const nextErrors = { ...prev };
      delete nextErrors.avatar;
      return nextErrors;
    });

    /* Reset input ảnh để người dùng chọn lại được chính file vừa xóa */
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /* Tạo hội viên mẫu sau khi form hợp lệ. */
  const handleSubmit = () => {
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    addCommitteeMember({ ...form, avatar: avatarPreview });

    navigate("/customers");
  };

  return (
    <div className="ccm">
      <div className="ccm-card">
        <h1 className="ccm-title">Thêm ban chấp hành</h1>

        <CommitteeForm
          mode="create"
          form={form}
          errors={errors}
          avatarPreview={avatarPreview}
          fileInputRef={fileInputRef}
          onChange={updateField}
          onAvatarChange={handleAvatarChange}
          onAvatarRemove={handleAvatarRemove}
        />

        <div className="ccm-actions">
          <Button
            text="Huỷ"
            primary={false}
            hover
            onClick={() => navigate("/customers")}
          />

          <Button text="Thêm" hover onClick={handleSubmit} />
        </div>
      </div>
    </div>
  );
};

export default CommitteeCreate;
